"""Package nodes/lung_segments.npy for Atlas CT: lungseg/s1380.bin (gzip uint8 0-18 in the lung box, z-y-x),
lungseg/s1380.mesh (ids 128-145) and the manifest printed as JSON."""
import gzip, hashlib, json, os, struct, sys
import numpy as np
from scipy import ndimage as ndi
import vtk
from vtk.util import numpy_support as ns
from lm import load_all

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BASE = 127
L, _, _ = load_all()
seg = np.load('nodes/lung_segments.npy')
lung = np.isin(L, (10, 11, 12, 13, 14))
assert not (seg[lung] == 0).any() and not seg[~lung].any()
sp = (1.5, 1.5, 1.5)
zz, yy, xx = np.nonzero(lung)
lo = np.array([zz.min(), yy.min(), xx.min()]) - 1; hi = np.array([zz.max(), yy.max(), xx.max()]) + 2
box = tuple(slice(a, b) for a, b in zip(lo, hi))
S = np.ascontiguousarray(seg[box]); Lg = lung[box]
raw = S.tobytes()
os.makedirs(os.path.join(ROOT, 'lungseg'), exist_ok=True)
open(os.path.join(ROOT, 'lungseg/s1380.bin'), 'wb').write(gzip.compress(raw, 9, mtime=0))
n_seg = int(S.max())
items = []
for k in range(1, n_seg + 1):
    m = S == k; area = m.sum((1, 2)); z = int(area.argmax())
    d = ndi.distance_transform_edt(m[z]); y, x = np.unravel_index(d.argmax(), d.shape)
    zs = np.nonzero(area)[0]
    items.append([int(x + lo[2]), int(y + lo[1]), int(z + lo[0]), int(zs.min() + lo[0]), int(zs.max() + lo[0])])

outer = ndi.distance_transform_edt(np.pad(Lg, 1))[1:-1, 1:-1, 1:-1] * 1.5
def mesh(k, target=1400):
    m = np.pad(S == k, 2).astype(np.float32)
    m = ndi.gaussian_filter(m, 1.2 / 1.5)
    image = vtk.vtkImageData(); image.SetDimensions(m.shape[2], m.shape[1], m.shape[0]); image.SetSpacing(*sp)
    image.SetOrigin(*[(lo[2 - j] - 2) * sp[j] for j in range(3)])
    image.GetPointData().SetScalars(ns.numpy_to_vtk(m.ravel(), deep=True))
    surf = vtk.vtkFlyingEdges3D(); surf.SetInputData(image); surf.SetValue(0, 0.5)
    sinc = vtk.vtkWindowedSincPolyDataFilter(); sinc.SetInputConnection(surf.GetOutputPort())
    sinc.SetNumberOfIterations(20); sinc.SetPassBand(0.05); sinc.NormalizeCoordinatesOn(); sinc.Update()
    n0 = sinc.GetOutput().GetNumberOfPoints()
    dec = vtk.vtkQuadricDecimation(); dec.SetInputConnection(sinc.GetOutputPort())
    dec.SetTargetReduction(max(0.0, 1 - target / max(n0, 1))); dec.VolumePreservationOn()
    norm = vtk.vtkPolyDataNormals(); norm.SetInputConnection(dec.GetOutputPort())
    norm.SplittingOff(); norm.ConsistencyOn(); norm.AutoOrientNormalsOn(); norm.ComputePointNormalsOn(); norm.Update()
    poly = norm.GetOutput()
    pts = ns.vtk_to_numpy(poly.GetPoints().GetData()).astype(np.float64)
    nrm = ns.vtk_to_numpy(poly.GetPointData().GetNormals())
    tri = ns.vtk_to_numpy(poly.GetPolys().GetData()).reshape(-1, 4)[:, 1:]
    n, t = len(pts), len(tri)
    vi = np.clip(np.rint(pts[:, ::-1] / 1.5 - lo).astype(int), 0, np.array(Lg.shape) - 1)
    shade = np.clip(45 + outer[vi[:, 0], vi[:, 1], vi[:, 2]] * 6, 0, 123).astype(np.int8)   # cut faces darker
    q = np.rint(pts * 64).astype(np.int64)
    delta = np.diff(q, axis=0, prepend=0) & 65535
    enc_pos = np.concatenate([delta[:, j] for j in range(3)]).astype('<u2')
    enc_nrm = np.concatenate([np.rint(nrm[:, j] * 126).astype(np.int8) for j in range(3)] + [shade]).astype(np.int8)
    enc_tri = (np.diff(tri.ravel().astype(np.int64), prepend=0) & 65535).astype('<u2')
    return struct.pack('<3I', BASE + k, n, t) + enc_pos.tobytes() + enc_nrm.tobytes() + enc_tri.tobytes() + b'\0\0' * (n % 2)
open(os.path.join(ROOT, 'lungseg/s1380.mesh'), 'wb').write(gzip.compress(b''.join(mesh(k) for k in range(1, n_seg + 1)), 9, mtime=0))
print(json.dumps({'box': [int(lo[2]), int(lo[1]), int(lo[0]), int(hi[2] - lo[2]), int(hi[1] - lo[1]), int(hi[0] - lo[0])], 'hash': hashlib.sha256(raw).hexdigest(), 'items': items}))
