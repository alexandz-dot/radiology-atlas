"""Builds eco/abdomen-*.bin and eco/abdomen.json (without probe positions; see windows.mjs) from one labelled CT.

python -I tools/eco/build.py WORK eco
WORK holds ct.npy (HU, 1.5 mm; axes z to the feet, y to the back, x to the patient's left), seg.nii.gz (TotalSegmentator
"total" on the same grid) and names.json ([id, ro, en, colour] taken from data.js).
"""
import gzip, hashlib, json, sys
from pathlib import Path
import nibabel as nib, numpy as np
from scipy import ndimage as ndi
from skimage import measure
work, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(exist_ok=True)
hu = np.load(work/'ct.npy').astype('f4'); lb = np.asarray(nib.load(work/'seg.nii.gz').dataobj).transpose(2, 1, 0).astype('u1')
assert hu.shape == lb.shape
MM = 1.5; ml = MM**3/1000; names = json.loads((work/'names.json').read_text())
CLASSES = ['out','fat','muscle','liver','spleen','kidney','fluid','blood','gut','gas','bone','pancreas','prostate','heart','lung','sinus','hepaticVessel']  # as in sono.js
C = {n: i for i, n in enumerate(CLASSES)}
isin = lambda ids: np.isin(lb, ids)
def biggest(m):
    l, _ = ndi.label(m); return l == np.bincount(l.ravel())[1:].argmax() + 1
# Body without the table; holes (lungs, bowel gas) filled slice by slice
m = biggest(ndi.binary_opening(hu > -300, iterations=2))
for z in range(len(m)): m[z] = ndi.binary_fill_holes(ndi.binary_closing(np.pad(m[z], 8), iterations=6)[8:-8, 8:-8])
m = biggest(ndi.binary_opening(m, iterations=3)); lb = lb*m
BOWEL = [6, 15, 18, 19, 20]; VESSEL = list(range(52, 69)); BONE = [*range(25, 51), *range(69, 79), *range(91, 118)]
s = ndi.gaussian_filter(hu, .8)
t = np.where(s < -25, C['fat'], C['muscle']).astype('u1'); t[hu < -300] = C['gas']
bowel = isin(BOWEL); near_bowel = ndi.binary_dilation(bowel, iterations=3); bone = isin(BONE)
t[(lb == 0) & (hu > 230)] = C['bone']; t[(lb == 0) & (hu > 160) & near_bowel] = C['gut']      # oral contrast just outside the bowel label
# Contrast-filled vessels without a label of their own: connected to a labelled vessel, not next to bone, bowel or kidney
free = (lb == 0) & ~ndi.binary_dilation(bone, iterations=3) & ~ndi.binary_dilation(bowel, iterations=1) & ~ndi.binary_dilation(isin([2, 3]), iterations=2)
seed = isin(VESSEL); l, _ = ndi.label((free & (s > 135)) | seed, np.ones((3, 3, 3))); keep = np.unique(l[seed]); extra = np.isin(l, keep[keep > 0]) & ~seed
lb[extra] = 118; print('unlabelled vessels', round(extra.sum()*ml, 1), 'ml')
for ids, c in (([5], 'liver'), ([1], 'spleen'), ([2, 3], 'kidney'), ([4, 21], 'fluid'), ([7, 8, 9], 'pancreas'), ([22], 'prostate'), ([51, 61], 'heart'), ([10, 11, 12, 13, 14], 'lung'), (BOWEL, 'gut'), (VESSEL + [118], 'blood'), (BONE, 'bone')): t[isin(ids)] = C[c]
t[(lb == 117) & (hu < 200)] = C['muscle']                                                       # cartilage lets sound through
gas = ndi.binary_dilation(bowel & (hu < -250)) & bowel; t[gas] = C['gas']
kid = isin([2, 3]); hull = ndi.binary_closing(kid, iterations=5); low = float(np.median(hu[kid]))*.5  # sinus fat and pelvis against the enhancing kidney
t[hull & (lb == 0) & (s < low)] = C['sinus']; t[ndi.binary_erosion(hull, iterations=3) & kid & (s < low)] = C['sinus']
# Hepatic and portal veins inside the liver: clearly brighter than the parenchyma around them
liver = lb == 5; core = ndi.binary_erosion(liver, iterations=2); mean = np.median(hu[core]); sd = np.std(ndi.gaussian_filter(hu, 1)[core])
v = core & (ndi.gaussian_filter(hu, .7) > mean + 26); l, _ = ndi.label(v); n = np.bincount(l.ravel()); n[0] = 0; v = (n > 40)[l]; t[v] = C['hepaticVessel']; print('liver', round(mean), 'HU; vessels', round(v.sum()*ml, 1), 'ml')
t[~m] = 0
ct = (np.clip((ndi.gaussian_filter(hu, .35) + 140)/420, 0, 1)*63).round().astype('u1')*4; ct[~m] = 0
names.append([118, 'Vase abdominale', 'Abdominal vessels', '#d9787d']); names.append([119, 'Vase hepatice', 'Hepatic vessels', '#8fb8f0'])
ids = lb.copy(); ids[v] = 119
# Meshes: uint16 positions (1/64 voxel), 16- or 32-bit indices
blob = bytearray(); meshes = []
def mesh(i, colour, group, a, at, sigma, step):
    a = ndi.gaussian_filter(np.pad(a.astype('f4'), 3), sigma)
    if a.max() < .55: return
    p, f, *_ = measure.marching_cubes(a, .5, step_size=step); q = np.clip(np.round((p[:, ::-1] - 3)*64), 0, 65535).astype('<u2'); f = f[:, ::-1]
    e = dict(id=i, c=colour, g=group, at=at, v=len(q), f=len(f), o=len(blob)); blob.extend(q.tobytes()); blob.extend(b'\0'*(-len(blob) % 4))
    e['i'] = len(blob); blob.extend(f.astype('<u2' if len(q) < 65536 else '<u4').tobytes()); blob.extend(b'\0'*(-len(blob) % 4)); meshes.append(e)
mesh(0, '#d9a892', 'skin', m, [0, 0, 0], 1.6, 3)
for i, _, _, c in names:
    a = ids == i
    if i == 5: a = liver
    if a.sum() < 60: continue
    box = [slice(max(0, b.start - 2), b.stop + 2) for b in ndi.find_objects(a.astype('u1'))[0]]
    group = 'bone' if i in BONE else 'vessel' if i in VESSEL or i > 117 else 'muscle' if 80 <= i <= 89 else 'organ'
    mesh(i, '#e9e0cd' if group == 'bone' else c, group, a[tuple(box)], [int(b.start) for b in box][::-1], .7, 2 if a.sum() > 9000 else 1)
hashes = {}
for n, a in (('tissue', t), ('ids', ids), ('ct', ct), ('mesh', bytes(blob))):
    raw = a if isinstance(a, bytes) else a.tobytes(); z = gzip.compress(raw, 9, mtime=0); (out/f'abdomen-{n}.bin').write_bytes(z); hashes[n] = hashlib.sha256(raw).hexdigest(); print(n, round(len(z)/1e6, 2), 'MB')
present = {int(i) for i in np.unique(ids)}
info = dict(size=list(t.shape[::-1]), mm=MM, hash=hashes, names=[n for n in names if n[0] in present], quiet=[i for i in present if i >= 92 and i < 118], meshes=meshes, windows={})
old = out/'abdomen.json'
if old.exists(): info['windows'] = json.loads(old.read_text()).get('windows', {})
old.write_text(json.dumps(info, ensure_ascii=False, separators=(',', ':'))+'\n')
print(len(meshes), 'meshes', sum(e['f'] for e in meshes), 'triangles', t.shape)
for i, ro, *_ in names:
    k = ids == i
    if k.any(): z = np.where(k.any((1, 2)))[0]; print(i, ro, round(k.sum()*ml, 1), 'ml', round(float(hu[k].mean())), 'HU', z[0], z[-1], end=' | ')
