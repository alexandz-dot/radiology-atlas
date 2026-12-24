"""Shared by build.py, build_neck.py and build_pelvis.py: the body mask, resampling, the 3D meshes and the files that eco.js reads."""
import gzip, hashlib, json
import numpy as np
from scipy import ndimage as ndi
from skimage import measure
# as in sono.js
CLASSES = ['out','fat','muscle','liver','spleen','kidney','fluid','blood','gut','gas','bone','pancreas','prostate','heart','lung','sinus','hepaticVessel','thyroid','gland','cartilage','skin','subfat','wall','uterus','endometrium','ovary','soft']
C = {n: i for i, n in enumerate(CLASSES)}
def biggest(m):
    l, _ = ndi.label(m); return l == np.bincount(l.ravel())[1:].argmax() + 1
def body(hu, k=1):
    """Body without the table; holes (lungs, airway, bowel gas) filled slice by slice. k: size of the filters in 1.5 mm voxels."""
    n = lambda i: max(1, round(i*k)); p = n(6) + 2
    m = biggest(ndi.binary_opening(hu > -300, iterations=n(2)))
    for z in range(len(m)): m[z] = ndi.binary_fill_holes(ndi.binary_closing(np.pad(m[z], p), iterations=n(6))[p:-p, p:-p])
    return biggest(ndi.binary_opening(m, iterations=n(3)))
def resample(hu0, lb, axes, zoom, soft):
    """CT and labels on a new grid. axes: sample positions (z, y, x) in source voxels; zoom: new voxel size in source voxels.
    A voxel gets the label with the largest share after light smoothing (soft), so that thick slices leave no steps."""
    def take(a, at, lo=(0, 0, 0)):
        return ndi.affine_transform(a, zoom, [p[0] - o for p, o in zip(at, lo)], [len(p) for p in at], order=1, mode='nearest', output='f4')
    hu = take(hu0, axes); best = take(ndi.gaussian_filter((lb == 0).astype('f4'), soft), axes); ids = np.zeros(hu.shape, 'u1')
    for i, b in enumerate(ndi.find_objects(lb), 1):
        if b is None: continue
        lo = [max(0, q.start - 3) for q in b]; hi = [min(n, q.stop + 3) for q, n in zip(b, lb.shape)]; box = tuple(slice(p, q) for p, q in zip(lo, hi))
        to = tuple(slice(*np.searchsorted(p, [l, h - 1])) for p, l, h in zip(axes, lo, hi)); at = [p[k] for p, k in zip(axes, to)]
        if any(len(p) == 0 for p in at): continue
        a = take(ndi.gaussian_filter((lb[box] == i).astype('f4'), soft), at, lo); w = a > np.maximum(best[to], .2); ids[to][w] = i; best[to][w] = a[w]
    return hu, ids
class Meshes:
    """uint16 positions (1/64 voxel), 16- or 32-bit indices"""
    def __init__(self): self.blob = bytearray(); self.list = []
    def add(self, i, colour, group, a, at, sigma, step):
        a = ndi.gaussian_filter(np.pad(a.astype('f4'), 3), sigma)
        if a.max() < .55: return
        p, f, *_ = measure.marching_cubes(a, .5, step_size=step); q = np.clip(np.round((p[:, ::-1] - 3)*64), 0, 65535).astype('<u2'); f = f[:, ::-1]; b = self.blob
        e = dict(id=i, c=colour, g=group, at=at, v=len(q), f=len(f), o=len(b)); b.extend(q.tobytes()); b.extend(b'\0'*(-len(b) % 4))
        e['i'] = len(b); b.extend(f.astype('<u2' if len(q) < 65536 else '<u4').tobytes()); b.extend(b'\0'*(-len(b) % 4)); self.list.append(e)
    def label(self, i, colour, group, a, sigma, step):
        box = [slice(max(0, b.start - 2), b.stop + 2) for b in ndi.find_objects(a.astype('u1'))[0]]
        self.add(i, colour, group, a[tuple(box)], [int(b.start) for b in box][::-1], sigma, step)
def write(out, region, mm, t, ids, ct, meshes, names, quiet, **more):
    hashes = {}
    for n, a in (('tissue', t), ('ids', ids), ('ct', ct), ('mesh', bytes(meshes.blob))):
        raw = a if isinstance(a, bytes) else a.tobytes(); z = gzip.compress(raw, 9, mtime=0); (out/f'{region}-{n}.bin').write_bytes(z); hashes[n] = hashlib.sha256(raw).hexdigest(); print(n, round(len(z)/1e6, 2), 'MB')
    present = {int(i) for i in np.unique(ids)}
    info = dict(size=list(t.shape[::-1]), mm=mm, **more, hash=hashes, names=[n for n in names if n[0] in present], quiet=[i for i in present if i in quiet], meshes=meshes.list, windows={})
    old = out/f'{region}.json'
    if old.exists(): info['windows'] = json.loads(old.read_text()).get('windows', {})
    old.write_text(json.dumps(info, ensure_ascii=False, separators=(',', ':'))+'\n')
    print(len(meshes.list), 'meshes', sum(e['f'] for e in meshes.list), 'triangles', t.shape)
