"""Builds eco/pelvism-*.bin, eco/pelvisf-*.bin and their .json (without probe positions; see windows.mjs) from two pelvic CTs.

python -I tools/eco/build_pelvis.py pelvism|pelvisf WORK eco
WORK holds raw.nii.gz (HU, original voxels; axes x to the patient's left, y to the back, z to the feet), s_total.nii.gz
(TotalSegmentator "total" on the same grid) and names.json ([id, ro, en, colour] taken from data.js). What "total" does not
know (uterus, vagina, ovary, seminal vesicles, femoral veins) was outlined by hand on the slices in pelvis-contours.json.
"""
import json, sys; sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import nibabel as nib, numpy as np
from scipy import ndimage as ndi
from skimage.draw import polygon
from common import C, Meshes, biggest, body, resample, write
region, work, out = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
MM = 1.2; male = region == 'pelvism'
# Levels in source slices: first and last kept; start of the rectum; inguinal ligament; division of the common iliac artery and
# vein (right, left)
CUT = dict(pelvism=dict(z=(56, 268), rectum=188, groin=200, artery=(100, 98), vein=(126, 126)),
           pelvisf=dict(z=(48, 250), rectum=150, groin=180, artery=(77, 89), vein=(112, 112)))[region]
raw = nib.load(work/'raw.nii.gz'); px, py, pz = map(float, raw.header.get_zooms())
hu0 = np.asarray(raw.dataobj).transpose(2, 1, 0).astype('f4'); total = np.asarray(nib.load(work/'s_total.nii.gz').dataobj).transpose(2, 1, 0).astype('u1')
z0, z1 = CUT['z']; ml0 = px*py*pz/1000; Z = np.arange(len(hu0))[:, None, None]
def solid(spec):
    """Polygons or ellipses on some slices, joined between slices."""
    m = np.zeros(hu0.shape, bool)
    if 'tube' in spec:                                         # slice: centre x, y, half width, half height (source voxels)
        k = sorted(map(int, spec['tube'])); v = np.array([spec['tube'][str(i)] for i in k], float); y, x = np.mgrid[:hu0.shape[1], :hu0.shape[2]]
        for z in range(k[0], k[-1] + 1): a, b, w, h = (np.interp(z, k, v[:, j]) for j in range(4)); m[z] = ((x - a)/w)**2 + ((y - b)/h)**2 <= 1
        return m
    side = spec['axis'] == 'x'; k = sorted(map(int, spec['slices'])); d = []; m = m.transpose(2, 0, 1) if side else m
    for i in k:
        a = np.zeros(m.shape[1:], bool); p = np.array(spec['slices'][str(i)], float); a[polygon(p[:, 1], p[:, 0], a.shape)] = True
        d.append(ndi.distance_transform_edt(a) - ndi.distance_transform_edt(~a))
    for i, j, a, b in zip(k, k[1:], d, d[1:]):
        for z in range(i, j + 1): m[z] = a*(j - z) + b*(z - i) > 0
    return ndi.gaussian_filter((m.transpose(1, 2, 0) if side else m).astype('f4'), [1, 1.3, 1.3]) > .5
hand = {k: solid(v) for k, v in json.loads((Path(__file__).parent/'pelvis-contours.json').read_text())[region].items()}
s = ndi.gaussian_filter(hu0, [.6, .8, .8]); isin = lambda a, k: np.isin(a, list(k))
BONE = [*range(25, 51), *range(69, 79), *range(92, 117)]; ONE = np.ones((3, 3, 3))
lb = np.where(isin(total, [22] if not male else []), 0, total).astype('u1')          # in the woman "prostate" is part of the cervix
for k in (18, 20):                                              # crumbs of bowel in the middle of other organs
    l, n = ndi.label(lb == k); v = np.bincount(l.ravel())*ml0; v[0] = 9; lb[(v < 4)[l]] = 0
lb[biggest((lb == 20) & (Z >= CUT['rectum']) & (np.arange(hu0.shape[1])[None, :, None] > 260))] = 161   # behind the bladder and the uterus
# Organs outlined by hand: soft tissue only, without the fat and gas at the edge
soft = ndi.binary_closing(s > 5, np.ones((1, 3, 3)))
ORGANS = [('rightvesicle', 160), ('leftvesicle', 166)] if male else [('uterus', 162), ('vagina', 163), ('rightovary', 164), ('endometrium', 167)]
for k, i in ORGANS:
    m = hand[k]
    if k == 'vagina': m = m & ~isin(lb, [162])
    elif k != 'endometrium': m = m & soft & ~isin(lb, [21, 22])
    lb[biggest(m)] = i
if male:                                                       # the model's prostate is a little narrow: up to 3 voxels sideways into soft tissue, above the pelvic floor
    p = lb == 22; w = ndi.binary_dilation(p, np.ones((1, 3, 3)), iterations=3) & (s > 30) & (lb == 0) & (Z >= 214) & (Z <= 228); lb[ndi.binary_opening(w | p, np.ones((1, 3, 3)), iterations=2) & (lb == 0)] = 22
else:                                                   # the follicle: fluid inside the ovary
    f = hand['rightovary'] & (ndi.gaussian_filter(hu0, 1.6) < 48); f = ndi.binary_opening(biggest(ndi.binary_erosion(f)), iterations=2); lb[ndi.binary_dilation(f, iterations=2) & hand['rightovary']] = 165
# The model labels each iliac artery and vein as one piece, as far as the groin. The vessel is followed from the groin upwards to
# the division of the common one (external), and downwards on the contrast (femoral).
bone = isin(total, BONE); bright = (s > 165) & ~ndi.binary_dilation(bone, iterations=2) & ~ndi.binary_dilation(isin(total, [18, 20]), iterations=2)
def follow(m, start, z, step, stop):
    """From slice to slice: the parts that touch the part on the slice before."""
    o = np.zeros_like(m); o[z] = last = start
    for z in range(z + step, stop, step):
        l, _ = ndi.label(m[z]); hit = np.unique(l[last]); hit = hit[hit > 0]
        if not len(hit): break
        o[z] = last = np.isin(l, hit)
    return o
free = isin(lb, [0, 65, 66, *range(80, 90)]); g = CUT['groin']
for side, (a, v, tube) in enumerate(((66, 68, 'rightvein'), (65, 67, 'leftvein'))):
    old = lb == a; cut = CUT['artery'][side]; m = (old | (bright & free)) & (s > 110)
    l, _ = ndi.label(m[g]); start = l == np.bincount(l[old[g] & m[g]])[1:].argmax() + 1
    down = follow(m, start, g, 1, z1 + 4); lb[old & (Z > cut)] = 170 + side; lb[old & (Z >= g)] = 0; lb[down & (Z >= g)] = 174 + side
    h = hand[tube] & (s > 20) & ~ndi.binary_dilation(isin(lb, [174 + side]), iterations=1) & ~bone; top = np.where(hand[tube].any((1, 2)))[0][0]
    old = lb == v; lb[old & (Z > CUT['vein'][side])] = 172 + side; lb[old & (Z >= top)] = 0; lb[h] = 176 + side; lb[h & (Z < g)] = 172 + side
# Internal iliac arteries and other branches: contrast without a label that touches an artery
artery = isin(lb, [65, 66, 170, 171, 174, 175]); branch = bright & (lb == 0) & (Z < g + 40); l, n = ndi.label(branch, ONE); touch = ndi.binary_dilation(artery, ONE)
for k, b in enumerate(ndi.find_objects(l), 1):
    w = l[b] == k
    if w.sum()*ml0 < .08 or not (w & touch[b]).any(): continue
    side = next((q for q in (0, 1) if (w & touch[b] & isin(ndi.grey_dilation(lb[b], 3), [170 + q, 66 - q]) & (abs(Z[b[0]] - CUT['artery'][q]) < 12)).any()), None)
    lb[b][w] = 118 if side is None else 178 + side
for i in range(174, 178): lb[(lb == i) & ~biggest(lb == i)] = 0      # crumbs of contrast beside the femoral vessels
if len(sys.argv) > 4: np.save(sys.argv[4], lb); sys.exit()     # stop here to check the labels on the source slices
names = json.loads((work/'names.json').read_text())
RED, BLUE = '#ff6f74', '#83a3ff'; colour = {18: '#d8a49c', 20: '#d2ab86', 21: '#f4c565', 22: '#8fe0b8', 65: RED, 66: RED, 67: BLUE, 68: BLUE, 52: RED, 63: BLUE, 88: '#74cfc0', 89: '#74cfc0'}
for n in names:
    n[3] = colour.get(n[0], n[3])
    if n[0] in (65, 66, 67, 68): n[1:3] = [['Arteră', 'artery'], ['Venă', 'vein']][n[0] > 66][0] + ' iliacă comună ' + ['stângă', 'dreaptă'][n[0] in (66, 68)], ['Left', 'Right'][n[0] in (66, 68)] + ' common iliac ' + ['artery', 'vein'][n[0] > 66]
names += [[160, 'Veziculă seminală dreaptă', 'Right seminal vesicle', '#c9a7f5'], [166, 'Veziculă seminală stângă', 'Left seminal vesicle', '#c9a7f5'], [161, 'Rect', 'Rectum', '#d9a37a'],
 [162, 'Uter', 'Uterus', '#f0a0b4'], [163, 'Vagin', 'Vagina', '#d9a6d9'], [164, 'Ovar drept', 'Right ovary', '#a5e0a0'], [165, 'Folicul', 'Follicle', '#7fe0d0'], [167, 'Endometru', 'Endometrium', '#fff0c8'],
 [118, 'Vase pelvine', 'Pelvic vessels', '#e59a9d']]
for i, ro, en, c in ((170, 'Arteră iliacă externă', 'external iliac artery', RED), (172, 'Venă iliacă externă', 'external iliac vein', BLUE), (174, 'Arteră femurală', 'femoral artery', '#ff8f7d'),
 (176, 'Venă femurală', 'femoral vein', '#9db8ff'), (178, 'Arteră iliacă internă', 'internal iliac artery', '#e8808a'), (180, 'Venă iliacă internă', 'internal iliac vein', '#7d8fe0')):
    names += [[i, ro + ' dreaptă', 'Right ' + en, c], [i + 1, ro + ' stângă', 'Left ' + en, c]]
# External genitals of the man: the probe is never placed there, so they are left out of the body
if male:
    y, x = np.mgrid[:hu0.shape[1], :hu0.shape[2]]
    for z in range(230, len(hu0)):
        q = min(1, (z - 230)/38); hu0[z][(x > 165) & (x < 350) & (y < 97 + 55*q*q*(3 - 2*q))] = -1000
axes = (np.arange(z0, z1, MM/pz), np.arange(0, hu0.shape[1] - 1, MM/py), np.arange(0, hu0.shape[2] - 1, MM/px))
hu, ids = resample(hu0, lb, axes, [MM/pz, MM/py, MM/px], [.5, .7, .7])
m = body(hu, 1.5/MM)
box = tuple(slice(max(0, b.start - 4), b.stop + 4) for b in ndi.find_objects(m.astype('u1'))[0]); box = (slice(None), *box[1:]); hu, ids, m = hu[box], ids[box], m[box]; ids = (ids*m).copy()
print('resampled', hu.shape, flush=True)
ml = MM**3/1000; pick = lambda *k: isin(ids, k); s = ndi.gaussian_filter(hu, .8)
ARTERY = [52, 65, 66, 118, 170, 171, 174, 175, 178, 179]; VEIN = [63, 67, 68, 172, 173, 176, 177, 180, 181]; MUSCLE = [*range(80, 90)]
t = np.where(s < -25, C['fat'], C['muscle']).astype('u1'); t[(ids == 0) & (hu > 260)] = C['bone']
near = ndi.distance_transform_edt(~pick(21, 22, 160, 166, 162, 163, 164))*MM; t[(ids == 0) & (t == C['muscle']) & (near < (6 if male else 14))] = C['soft']
for k, c in ((BONE, 'bone'), (MUSCLE, 'muscle'), ([18, 20, 161], 'gut'), ([21, 165], 'fluid'), ([22], 'prostate'), ([160, 166, 163], 'soft'), ([162], 'uterus'), ([167], 'endometrium'), ([164], 'ovary'), (ARTERY + VEIN, 'blood')): t[isin(ids, k)] = C[c]
gas = ndi.binary_dilation(pick(18, 20, 161) & (hu < -150)) & pick(18, 20, 161); t[gas | (m & (hu < -180) & ndi.binary_erosion(m, iterations=6))] = C['gas']
t[isin(ids, BONE) & (hu < 60)] = C['muscle']
ring = lambda a, into: ndi.binary_dilation(a) & ~a & isin(t, [C[k] for k in into])
t[ring(pick(21), ['fat', 'muscle', 'soft'])] = C['wall']; t[ring(isin(ids, [65, 66, 170, 171, 174, 175]), ['fat', 'muscle'])] = C['wall']; t[ndi.binary_dilation(isin(ids, ARTERY)) & isin(ids, VEIN)] = C['wall']   # a wall between an artery and its vein
# Skin, then subcutaneous fat (darker than the fat inside): from the front to the first muscle, elsewhere to a depth of 14 mm
depth = ndi.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1, 1:-1]*MM
firm = ndi.binary_opening(isin(t, [C['muscle'], C['bone']]) & (depth > 4), iterations=2); front = ~np.logical_or.accumulate(firm, 1)
t[(t == C['fat']) & (front | (depth < 14))] = C['subfat']; t[m & (depth <= 2) & (t != C['bone'])] = C['skin']; t[~m] = 0
ct = (np.clip((ndi.gaussian_filter(hu, .5) + 110)/390, 0, 1)*63).round().astype('u1')*4; ct[~m] = 0
M = Meshes(); M.add(0, '#d9a892', 'skin', m, [0, 0, 0], 2, 3)
for i, _, _, c in names:
    a = ids == i
    if a.sum() < 80: continue
    group = 'bone' if i in BONE else 'vessel' if i in ARTERY + VEIN else 'muscle' if i in MUSCLE else 'bowel' if i in (18, 20) else 'organ'
    M.label(i, '#e9e0cd' if i in BONE else c, group, a, .8, 3 if a.sum() > 90000 else 2 if a.sum() > 9000 else 1)
write(out, region, MM, t, ids, ct, M, names, {*BONE, *MUSCLE} - {88, 89}, settle=.9)
for i, ro, *_ in names:
    k = ids == i
    if k.any(): z = np.where(k.any((1, 2)))[0]; print(i, ro, round(k.sum()*ml, 1), 'ml', round(float(hu[k].mean())), 'HU', z[0], z[-1], end=' | ')
