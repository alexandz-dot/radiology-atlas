"""Package TotalSegmentator liver_segments output for Atlas CT.

python pack.py CASE LIVER_ID SEG.nii.gz OUT_DIR
Writes OUT_DIR/CASE.bin (gzip, uint8 labels 0-8 inside the liver box, z-y-x order),
OUT_DIR/CASE.mesh (gzip, Atlas CT mesh format, ids 120-127) and prints the JS manifest.
"""
import gzip, hashlib, json, struct, sys
from pathlib import Path
import nibabel as nib, numpy as np
from scipy import ndimage as ndi
import vtk
from vtk.util import numpy_support as ns

case, liver_id, seg_path, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], Path(sys.argv[4])
out.mkdir(parents=True, exist_ok=True)
vol = Path(__file__).parent / 'vol'
img = nib.load(vol / f'{case}_labels.nii.gz')
sp = [float(abs(v)) for v in np.diag(img.affine)[:3]]
labels = np.asarray(img.dataobj).transpose(2, 1, 0)            # z, y, x
seg = np.asarray(nib.load(seg_path).dataobj).astype(np.uint8).transpose(2, 1, 0)
assert seg.shape == labels.shape, (seg.shape, labels.shape)
liver = labels == liver_id

# Box around the app's own liver mask, one voxel margin.
zz, yy, xx = np.nonzero(liver)
lo = np.array([zz.min(), yy.min(), xx.min()]) - 1
hi = np.array([zz.max(), yy.max(), xx.max()]) + 2
lo = np.maximum(lo, 0); hi = np.minimum(hi, labels.shape)
box = tuple(slice(a, b) for a, b in zip(lo, hi))
L, S = liver[box], seg[box]

# Segments follow the app's liver outline: every liver voxel takes the nearest TotalSegmentator segment.
inside = np.where(L, S, 0)
agree = (inside > 0).sum() / L.sum()
_, idx = ndi.distance_transform_edt(inside == 0, sampling=sp[::-1], return_indices=True)
filled = inside[tuple(idx)]
filled[~L] = 0
# Light majority filter so a few stray voxels do not make speckles; keep the liver outline exact.
votes = np.stack([ndi.uniform_filter((filled == k).astype(np.float32), 3) for k in range(9)])
smooth = votes.argmax(0).astype(np.uint8)
smooth[~L] = 0
smooth[L & (smooth == 0)] = filled[L & (smooth == 0)]

raw = np.ascontiguousarray(smooth).tobytes()
(out / f'{case}.bin').write_bytes(gzip.compress(raw, 9))
sha = hashlib.sha256(raw).hexdigest()

# Navigation point per segment: on the axial slice with the largest area, the voxel farthest from the edge.
items = []
counts = {}
for k in range(1, 9):
    m = smooth == k
    counts[k] = int(m.sum())
    if not m.any():
        items.append(None); continue
    area = m.sum((1, 2)); z = int(area.argmax())
    d = ndi.distance_transform_edt(m[z])
    y, x = np.unravel_index(d.argmax(), d.shape)
    zs = np.nonzero(area)[0]
    items.append([int(x + lo[2]), int(y + lo[1]), int(z + lo[0]), int(zs.min() + lo[0]), int(zs.max() + lo[0])])

# Surfaces: one mesh per segment in the app's mesh format, coordinates in mm along display axes.
outer = ndi.distance_transform_edt(np.pad(L, 1), sampling=sp[::-1])[1:-1, 1:-1, 1:-1]
def mesh(k, target):
    m = np.pad(smooth == k, 2).astype(np.float32)
    m = ndi.gaussian_filter(m, [1.1 / v for v in sp[::-1]])   # about 1.1 mm on every axis
    image = vtk.vtkImageData()
    image.SetDimensions(m.shape[2], m.shape[1], m.shape[0])
    image.SetSpacing(*sp)
    image.SetOrigin(*[(lo[2 - j] - 2) * sp[j] for j in range(3)])
    image.GetPointData().SetScalars(ns.numpy_to_vtk(m.ravel(), deep=True))
    surf = vtk.vtkFlyingEdges3D(); surf.SetInputData(image); surf.SetValue(0, 0.5)
    sinc = vtk.vtkWindowedSincPolyDataFilter(); sinc.SetInputConnection(surf.GetOutputPort())
    sinc.SetNumberOfIterations(20); sinc.SetPassBand(0.05); sinc.NormalizeCoordinatesOn()
    sinc.Update()
    n0 = sinc.GetOutput().GetNumberOfPoints()
    dec = vtk.vtkQuadricDecimation(); dec.SetInputConnection(sinc.GetOutputPort())
    dec.SetTargetReduction(max(0.0, 1 - target / max(n0, 1))); dec.VolumePreservationOn()
    norm = vtk.vtkPolyDataNormals(); norm.SetInputConnection(dec.GetOutputPort())
    norm.SplittingOff(); norm.ConsistencyOn(); norm.AutoOrientNormalsOn(); norm.ComputePointNormalsOn()
    norm.Update()
    poly = norm.GetOutput()
    pts = ns.vtk_to_numpy(poly.GetPoints().GetData()).astype(np.float64)
    nrm = ns.vtk_to_numpy(poly.GetPointData().GetNormals())
    tri = ns.vtk_to_numpy(poly.GetPolys().GetData()).reshape(-1, 4)[:, 1:]
    n, t = len(pts), len(tri)
    assert n < 65000
    # Shade: vertices deep inside the liver (cut faces between segments) are darker, as in the other meshes.
    vi = np.clip(np.rint(pts[:, ::-1] / sp[::-1] - lo).astype(int), 0, np.array(L.shape) - 1)
    depth = outer[vi[:, 0], vi[:, 1], vi[:, 2]]
    shade = np.clip(45 + depth * 6, 0, 123).astype(np.int8)
    q = np.rint(pts * 64).astype(np.int64)                       # mm * 64
    delta = np.diff(q, axis=0, prepend=0) & 65535
    enc_pos = np.concatenate([delta[:, j] for j in range(3)]).astype('<u2')
    enc_nrm = np.concatenate([np.rint(nrm[:, j] * 126).astype(np.int8) for j in range(3)] + [shade]).astype(np.int8)
    flat = tri.ravel().astype(np.int64)
    enc_tri = (np.diff(flat, prepend=0) & 65535).astype('<u2')
    blob = struct.pack('<3I', 119 + k, n, t) + enc_pos.tobytes() + enc_nrm.tobytes() + enc_tri.tobytes() + b'\0\0' * (n % 2)
    return blob, n, t

target = 1800 if max(sp) > 1.3 else 3200
blobs = []
for k in range(1, 9):
    if counts[k]:
        b, n, t = mesh(k, target); blobs.append(b); print(f'segment {k}: {counts[k]} voxels, mesh {n} vertices {t} triangles', file=sys.stderr)
(out / f'{case}.mesh').write_bytes(gzip.compress(b''.join(blobs), 9))

print(f'agreement inside liver: {agree:.3f}', file=sys.stderr)
print(json.dumps({'box': [int(lo[2]), int(lo[1]), int(lo[0]), int(hi[2] - lo[2]), int(hi[1] - lo[1]), int(hi[0] - lo[0])],
                  'hash': sha, 'items': items}))
