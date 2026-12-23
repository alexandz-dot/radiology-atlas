"""Builds eco/neck-*.bin and eco/neck.json (without probe positions; see windows.mjs) from one labelled neck CT.

python -I tools/eco/build_neck.py WORK eco
WORK holds raw.nii.gz (HU, original voxels; axes x to the patient's left, y to the back, z to the feet), names.json
([id, ro, en, colour] taken from data.js) and s_<task>.nii.gz from the TotalSegmentator tasks total, headneck_bones_vessels,
head_glands_cavities and headneck_muscles, all on the grid of raw.nii.gz.
"""
import json, sys; sys.dont_write_bytecode = True
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import nibabel as nib, numpy as np
from scipy import ndimage as ndi
from common import C, Meshes, body, write
work, out = Path(sys.argv[1]), Path(sys.argv[2])
MM = .8; TOP, SIDE = 20, 112                                  # start 20 mm below the first slice; keep 112 mm on each side of the trachea
raw = nib.load(work/'raw.nii.gz'); px, py, pz = raw.header.get_zooms()
arr = lambda n: np.asarray(nib.load(work/n).dataobj).transpose(2, 1, 0)
hu0 = arr('raw.nii.gz').astype('f4'); total = arr('s_total.nii.gz'); bones = arr('s_headneck_bones_vessels.nii.gz'); glands = arr('s_head_glands_cavities.nii.gz'); muscles = arr('s_headneck_muscles.nii.gz')
# New labels, after the 117 of "total": id, source label, ro, en, colour
T, B, G, U = total, bones, glands, muscles
NEW = [(122, B, 2, 'Cartilaj tiroid', 'Thyroid cartilage', '#b9c4e6'), (123, B, 3, 'Os hioid', 'Hyoid bone', '#e1d3b6'), (124, B, 4, 'Cartilaj cricoid', 'Cricoid cartilage', '#9fb3dc'),
 (125, B, 9, 'Carotidă internă dreaptă', 'Right internal carotid artery', '#ff8f7d'), (126, B, 10, 'Carotidă internă stângă', 'Left internal carotid artery', '#ff8f7d'),
 (127, B, 11, 'Venă jugulară internă dreaptă', 'Right internal jugular vein', '#83a3ff'), (128, B, 12, 'Venă jugulară internă stângă', 'Left internal jugular vein', '#83a3ff'),
 (129, G, 9, 'Glandă submandibulară dreaptă', 'Right submandibular gland', '#f4c565'), (130, G, 10, 'Glandă submandibulară stângă', 'Left submandibular gland', '#f4c565'),
 (131, G, 8, 'Glandă parotidă dreaptă', 'Right parotid gland', '#efb0d6'), (132, G, 7, 'Glandă parotidă stângă', 'Left parotid gland', '#efb0d6'),
 (133, U, 1, 'Sternocleidomastoidian drept', 'Right sternocleidomastoid', '#d98a7a'), (134, U, 2, 'Sternocleidomastoidian stâng', 'Left sternocleidomastoid', '#d98a7a'),
 (135, U, 6, 'Trapez drept', 'Right trapezius', '#c98478'), (136, U, 7, 'Trapez stâng', 'Left trapezius', '#c98478'),
 (137, U, 10, 'Ridicător al scapulei drept', 'Right levator scapulae', '#c07a86'), (138, U, 11, 'Ridicător al scapulei stâng', 'Left levator scapulae', '#c07a86'),
 (139, U, 12, 'Scalen anterior drept', 'Right anterior scalene', '#d59a6f'), (140, U, 13, 'Scalen anterior stâng', 'Left anterior scalene', '#d59a6f'),
 (141, U, 14, 'Scalen mijlociu drept', 'Right middle scalene', '#c78d78'), (142, U, 15, 'Scalen mijlociu stâng', 'Left middle scalene', '#c78d78'),
 (143, U, 16, 'Scalen posterior drept', 'Right posterior scalene', '#b98079'), (144, U, 17, 'Scalen posterior stâng', 'Left posterior scalene', '#b98079'),
 (145, U, 18, 'Sternotiroidian drept', 'Right sternothyroid', '#e0a58f'), (146, U, 19, 'Sternotiroidian stâng', 'Left sternothyroid', '#e0a58f'),
 (147, U, 20, 'Tirohioidian drept', 'Right thyrohyoid', '#e0a58f'), (148, U, 21, 'Tirohioidian stâng', 'Left thyrohyoid', '#e0a58f'),
 (149, U, 22, 'Prevertebrali drepți', 'Right prevertebral muscles', '#b87f8f'), (150, U, 23, 'Prevertebrali stângi', 'Left prevertebral muscles', '#b87f8f')]
lb = np.zeros(hu0.shape, 'u1')
for i, src, k, *_ in [n for n in NEW if n[1] is U]: lb[src == k] = i           # muscles first: glands, vessels and "total" win over them
lb[total > 0] = total[total > 0]
for i, src, k, *_ in [n for n in NEW if n[1] is not U]: lb[(src == k) & ~np.isin(total, [17, 57, 58])] = i
# Thyroid: right lobe 17, left lobe 120, divided at the middle of the trachea. This patient has no visible isthmus.
gland = lb == 17; mid = np.where((total == 16).any((0, 1)))[0].mean()
for z in range(len(lb)):
    a = np.where((total[z] == 16).any(0))[0]
    if len(a): mid = (a[0] + a[-1])/2
    y, x = np.where(gland[z]); lb[z][y, x] = np.where(x < mid, 17, 120)
NEW += [(120, None, 0, 'Lob tiroidian stâng', 'Left thyroid lobe', '#a5e0a0')]
names = [n for n in json.loads((work/'names.json').read_text())]
for n in names:
    if n[0] == 17: n[1:] = ['Lob tiroidian drept', 'Right thyroid lobe', '#5fd8cb']
    if n[0] == 91: n[1:3] = ['Mandibulă', 'Mandible']                # the only part of the skull below the cut
    if n[0] in (52, 54, 55, 56, 57, 58): n[3] = '#ff6f74'
    if 10 <= n[0] <= 14: n[3] = '#8b93a8'
    if n[0] in (53, 59, 60, 62): n[3] = '#83a3ff'
names += [[i, ro, en, c] for i, _, _, ro, en, c in NEW] + [[151, 'Alte vase', 'Other vessels', '#a9b2e8']]
# Resample to 0.8 mm. Labels: the one with the largest share after light smoothing, so that 2 mm slices leave no steps.
tx = np.where((total == 16).any((0, 1)))[0].mean()*px
xs = np.arange(max(0, tx - SIDE), min(hu0.shape[2]*px, tx + SIDE), MM); zs = np.arange(TOP, (len(hu0) - 1)*pz, MM)
ys0 = np.where((hu0[int(TOP/pz):, :, int(tx/px)-20:int(tx/px)+20] > -300).any((0, 2)))[0]; ys = np.arange(max(0, ys0[0]*py - 5), hu0.shape[1]*py - 1, MM)
axes = (zs/pz, ys/py, xs/px)                                  # sample positions in source voxels
def take(a, at, lo=(0, 0, 0)):
    return ndi.affine_transform(a, [MM/pz, MM/py, MM/px], [p[0] - o for p, o in zip(at, lo)], [len(p) for p in at], order=1, mode='nearest', output='f4')
SOFT = [.45, .6, .6]
hu = take(hu0, axes); best = take(ndi.gaussian_filter((lb == 0).astype('f4'), SOFT), axes); ids = np.zeros(hu.shape, 'u1')
for i, b in enumerate(ndi.find_objects(lb), 1):
    if b is None: continue
    lo = [max(0, q.start - 3) for q in b]; hi = [min(n, q.stop + 3) for q, n in zip(b, lb.shape)]; box = tuple(slice(p, q) for p, q in zip(lo, hi))
    to = tuple(slice(*np.searchsorted(p, [l, h - 1])) for p, l, h in zip(axes, lo, hi)); at = [p[k] for p, k in zip(axes, to)]
    if any(len(p) == 0 for p in at): continue
    a = take(ndi.gaussian_filter((lb[box] == i).astype('f4'), SOFT), at, lo); w = a > np.maximum(best[to], .2); ids[to][w] = i; best[to][w] = a[w]
m = body(hu, 1.5/MM*.7); ys_keep = np.where(m.any((0, 2)))[0]; cut = slice(max(0, ys_keep[0] - 4), ys_keep[-1] + 5); hu, ids, m = hu[:, cut], ids[:, cut], m[:, cut]; ids = ids*m
ml = MM**3/1000; isin = lambda k: np.isin(ids, list(k)); s = ndi.gaussian_filter(hu, .8); print('resampled', hu.shape, flush=True)
ARTERY = [52, 54, 55, 56, 57, 58, 125, 126]; VEIN = [53, 59, 60, 62, 127, 128]; BONE = [*range(25, 51), *range(69, 79), 91, *range(92, 118), 123]; CARTILAGE = [122, 124]
MUSCLE = [86, 87, *range(133, 151)]; THYROID = [17, 120]
# Hyoid bone: the label covers only a part; add the bone that touches it
l, _ = ndi.label((hu > 200) & (ids == 0)); hit = np.unique(l[ndi.binary_dilation(ids == 123, iterations=2)]); hit = [k for k in hit if k and (l == k).sum()*ml < 6]
h = ndi.binary_closing((ids == 123) | np.isin(l, hit), iterations=4) & np.isin(ids, [0, 123]) & (hu > -200); ids[h] = 123; print('hyoid', round(h.sum()*ml, 1), 'ml')
t = np.where(s < -25, C['fat'], C['muscle']).astype('u1'); t[(ids == 0) & (hu > 260)] = C['bone']
# Contrast-filled vessels without a label of their own: connected to a labelled vessel, away from bone, thyroid and glands
free = (ids == 0) & ~ndi.binary_dilation(hu > 300, iterations=2) & ~ndi.binary_dilation(isin(BONE + CARTILAGE), iterations=3) & ~ndi.binary_dilation(isin(THYROID), iterations=2) & ~ndi.binary_dilation(isin(range(129, 133)), iterations=2)
seed = isin(ARTERY + VEIN); l, _ = ndi.label((free & (s > 105)) | seed, np.ones((3, 3, 3))); keep = np.unique(l[seed]); extra = np.isin(l, keep[keep > 0]) & ~seed
l, _ = ndi.label((free & (s > 115)) & ~extra); n = np.bincount(l.ravel()); n[0] = 0; extra |= (n*ml > .15)[l]
# A thin rim belongs to the vessel it surrounds
near, at = ndi.distance_transform_edt(~seed, return_indices=True); rim = extra & ~ndi.binary_opening(extra, iterations=2) & (near < 3); ids[rim] = ids[tuple(a[rim] for a in at)]; extra &= ~rim
l, _ = ndi.label(extra); n = np.bincount(l.ravel()); n[0] = 0; extra = (n*ml > .1)[l]
ids[extra] = 151; print('unlabelled vessels', round(extra.sum()*ml, 1), 'ml')
for k, c in ((THYROID, 'thyroid'), (range(129, 133), 'gland'), (MUSCLE, 'muscle'), ([15], 'gut'), (ARTERY + VEIN + [151], 'blood'), (range(10, 15), 'lung'), (BONE, 'bone'), (CARTILAGE, 'cartilage')): t[isin(k)] = C[c]
t[isin(CARTILAGE) & (hu > 260)] = C['bone']                   # ossified laryngeal cartilage
t[isin([79])] = C['muscle']; t[isin(BONE) & (hu < 90)] = C['muscle']
t[(hu < -300)] = C['gas']; t[isin([16]) & (hu < -150)] = C['gas']; t[isin(range(10, 15))] = C['lung']
t[ndi.binary_erosion(isin([15]), iterations=5) & (t == C['gut'])] = C['sinus']                    # bright mucosa in the middle of the oesophagus
# Bright walls of the arteries: a ring of one voxel in the soft tissue around them
artery = isin(ARTERY); ring = ndi.binary_dilation(artery) & ~artery & np.isin(t, [C['fat'], C['muscle']]); t[ring] = C['wall']
# Skin 1.6 mm, then subcutaneous fat, which is darker than the fat between the deep structures
depth = ndi.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1, 1:-1]*MM
t[(t == C['fat']) & (depth < 14)] = C['subfat']; t[m & (depth <= 1.7) & (t != C['bone'])] = C['skin']; t[~m] = 0
ct = (np.clip((ndi.gaussian_filter(hu, .35) + 110)/390, 0, 1)*63).round().astype('u1')*4; ct[~m] = 0
M = Meshes(); M.add(0, '#d9a892', 'skin', m, [0, 0, 0], 2, 4)
for i, _, _, c in names:
    a = ids == i
    if a.sum() < 150: continue
    group = 'bone' if i in BONE + CARTILAGE else 'vessel' if i in ARTERY + VEIN + [151] else 'muscle' if i in MUSCLE else 'organ'
    M.label(i, '#e9e0cd' if i in BONE else c, group, a, .9, 3 if a.sum() > 60000 else 2 if a.sum() > 9000 else 1)
write(out, 'neck', MM, t, ids, ct, M, names, {*range(25, 51), *range(69, 80), *range(91, 118)}, probe='linear')
for i, ro, *_ in names:
    k = ids == i
    if k.any(): z = np.where(k.any((1, 2)))[0]; print(i, ro, round(k.sum()*ml, 1), 'ml', round(float(hu[k].mean())), 'HU', z[0], z[-1], end=' | ')
