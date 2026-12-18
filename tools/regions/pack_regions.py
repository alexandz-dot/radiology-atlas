"""Crop the region label volumes to their boxes, gzip them and print the JS manifest."""
import gzip, hashlib, json, numpy as np, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
info = json.load(open('nodes/codes.json'))
out = {}
os.makedirs(os.path.join(ROOT, 'regions'), exist_ok=True)
for name in ('neck', 'chest', 'abdomen', 'pelvis'):
    v = np.load(f'nodes/regions_{name}.npy').astype(np.uint8)
    z, y, x = np.nonzero(v)
    z0, y0, x0 = z.min(), y.min(), x.min()
    c = np.ascontiguousarray(v[z0:z.max() + 1, y0:y.max() + 1, x0:x.max() + 1])
    raw = c.tobytes()
    open(os.path.join(ROOT, f'regions/s1380-{name}.bin'), 'wb').write(gzip.compress(raw, 9, mtime=0))
    ext = {}
    for k, code in enumerate(info[name], 1):
        zz = np.nonzero((v == k).any((1, 2)))[0]
        if zz.size: ext[code] = [int(zz.min()), int(zz.max())]
    out[name] = dict(box=[int(x0), int(y0), int(z0), c.shape[2], c.shape[1], c.shape[0]], hash=hashlib.sha256(raw).hexdigest(), codes=info[name], extent=ext)
    print(name, out[name]['box'], len(gzip.compress(raw, 9)) // 1024, 'KB')
open(os.path.join(ROOT, 'regions.js'), 'w').write(
    "'use strict'\n// Estimated nodal territories on s1380, built by rules from open segmentation masks (tools/regions).\n"
    "// Labels inside each box are 1-based indexes into codes; extent gives the axial range of each territory.\n"
    "const nodeRegions=" + json.dumps(out, separators=(',', ':')) + "\n")
