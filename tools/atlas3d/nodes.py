"""Nodal territories of the 3D atlas: the same rules as on the CT s1380 (tools/regions), applied to the landmarks of the model.

python nodes.py <atlas3d dir> <body voxels from voxels.cjs, 1.5 mm: -210 210 -250 50 640 1510> <neck.npz.labels.npy> <work dir> <out .npz> neck|abdomen|join
The model is turned into the label volume, density volume and masks that build_nodes.py and build_abdomen.py expect; for the neck, abdomen and pelvis the
rules run unchanged. The chest follows the IASLC definitions with parts that the CT segmentation does not name (azygos arch, aortic arch, main
bronchi), and the axilla the borders of pectoralis minor. Run neck and abdomen first (side by side), then join.
"""
import json, os, re, runpy, sys, types, numpy as np
from pathlib import Path
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
from skimage.morphology import convex_hull_image
atlas, vox, thy, work, out = (Path(a).resolve() for a in sys.argv[1:6]); MM = 1.5; X0, Y0, Z1 = -210, -250, 1510
en = [p[1] for p in json.loads((atlas/'body.json').read_text())['parts']]; syst = [p[2] for p in json.loads((atlas/'body.json').read_text())['parts']]
M = np.fromfile(vox, '<u2').reshape(580, 200, 280); D, H, W = M.shape
def ids(rx, s=None): return [i+1 for i, n in enumerate(en) if re.search(rx, n) and (s is None or syst[i] in s)]
def part(rx, s=None):
    k = ids(rx, s); assert k, rx; return np.isin(M, k)
L = np.zeros(M.shape, np.uint8)
RX = {1: '^Spleen$', 2: '^Right kidney$', 3: '^Left kidney$', 5: '^Liver segment|^Caudate lobe', 6: '^Stomach$', 7: '^Pancreas$', 10: '^Upper lobe of left lung', 11: '^Lower lobe of left lung', 12: '^Upper lobe of right lung', 13: '^Middle lobe of right lung', 14: '^Lower lobe of right lung',
      15: '^Esophagus$', 16: '^Trachea$|main bronchus$', 18: 'jejunum$|ileum$', 19: '^Duodenum$', 20: 'colon$|^Cecum$|^Rectum$', 21: '^Urinary bladder$', 22: '^Prostate$', 25: '^Sacrum$', 51: '^Ventricular myocardium|atrium|ventricle$', 52: 'aorta$|^Arch of aorta$', 54: '^Brachiocephalic artery$',
      55: '^Right subclavian artery', 56: '^Left subclavian artery', 57: '^Right common carotid', 58: '^Left common carotid', 59: '^Left brachiocephalic vein', 60: '^Right brachiocephalic vein', 62: '^Superior vena cava', 63: '^Inferior vena cava', 64: '^(Trunk of p|P)ortal vein$|^Splenic vein$',
      65: '^Left (common|external) iliac artery', 66: '^Right (common|external) iliac artery', 67: '^Left (common|external) iliac vein', 68: '^Right (common|external) iliac vein', 73: '^Left clavicle', 74: '^Right clavicle', 75: '^Left femur', 76: '^Right femur', 77: '^Left hip bone', 78: '^Right hip bone', 116: 'sternum$'}
for i in range(5): RX[27+i] = f'^Vertebra L{5-i}$'
for i in range(12): RX[32+i] = f'^Vertebra T{12-i}$'
for i in range(5): RX[44+i] = f'^Vertebra C{7-i}$'
RX[49] = '^Axis'; RX[50] = '^Atlas'
for k, rx in RX.items():
    q = ids(rx, None if k not in (25, 16, 15, 1) else None)
    if not q: print('no part for', k, rx); continue
    L[np.isin(M, q)] = k
sac = np.where((L == 25).any((1, 2)))[0].min(); L[sac:sac+20][L[sac:sac+20] == 25] = 26 # S1: the upper 3 cm of the sacrum
g = np.load(thy); k, j, i = np.nonzero(g); label = g[k, j, i]; a = np.floor([(1510-(1480-(k+.5)*.8))/MM, (-190+(j+.5)*.8-Y0)/MM, (-90+(i+.5)*.8-X0)/MM]).astype(int); add = np.zeros(M.shape, np.uint8); add[tuple(a)] = label
L[add > 0] = np.where(add[add > 0] < 100, add[add > 0], 0)
# the rules read the aortic arch and the carina from the number of pieces in a slice: close the gaps between the source's parts
for lab, r in ((52, 3), (16, 2)):
    m = L == lab; z = np.where(m.any((1, 2)))[0]
    for q in range(z.min(), z.max()+1): L[q][ndi.binary_closing(m[q], iterations=r) & np.isin(L[q], (0, lab))] = lab
fat = np.isin(M, ids('^Fat and connective')); lungs = np.isin(L, range(10, 15))
hu = np.where(M == 0, -1000, np.where(fat, -80, np.where(lungs, -800, 60))).astype(np.int16); hu[L == 16] = -900
xx = np.arange(W)[None, None, :]; mid = int(-X0/MM); left = np.broadcast_to(xx >= mid, M.shape)
S = {'hyoid': part('^Hyoid bone'), 'cricoid_cartilage': part('^Cricoid cartilage'), 'thyroid_cartilage': part('^Thyroid cartilage'), 'lung_airways': part('bronch', ['lung']) | (L == 16), 'lung_arteries': part('^(Right|Left) pulmonary artery|^Pulmonary trunk|lobar.*pulmonary|pulmonary artery')}
for side, E in (('left', 'Left'), ('right', 'Right')):
    on = left if side == 'left' else ~left
    for name, rx in dict(submandibular_gland=f'^{E} submandibular', sternocleidomastoid=f'^{E} sternocleidomastoid', internal_jugular_vein=f'^{E} internal jugular vein', internal_carotid_artery=f'^{E} internal carotid', trapezius=f'{E.lower()} trapezius', levator_scapulae=f'^{E} levator scapulae',
                         anterior_scalene=f'^{E} scalenus anterior', middle_scalene=f'^{E} scalenus medius', posterior_scalene=f'^{E} scalenus posterior', sterno_thyroid=f'^{E} sternothyroid', thyrohyoid=f'^{E} thyrohyoid$').items(): S[f'{name}_{side}'] = part(rx)
    S['internal_jugular_vein_'+side] |= add == (128 if side == 'left' else 127)
    S['prevertebral_'+side] = (part('longus colli$') & on) | part(f'^{E} longus capitis')
# every other structure of the model is occupied space; in the chest small vessels may lie inside a territory, as on the CT
S['other'] = (M > 0) & ~fat & (L == 0) & (add == 0)
# mediastinum: between the two lungs, from the sternum to the front of the spine
med = np.zeros(M.shape, bool); R, Lf = np.isin(L, (12, 13, 14)), np.isin(L, (10, 11)); spine = np.isin(L, range(27, 51))
for z in range(D):
    if not R[z].any() or not Lf[z].any(): continue
    r = np.where(R[z] & (xx[0] < mid+25), np.arange(W), -1).max(1); l = np.where(Lf[z] & (xx[0] > mid-25), np.arange(W), W).min(1)
    y = np.where((r >= 0) & (l < W))[0]
    if not len(y): continue
    yy = np.arange(H); rr, ll = np.interp(yy, y, r[y]), np.interp(yy, y, l[y]); m = (np.arange(W)[None] > rr[:, None]) & (np.arange(W)[None] < ll[:, None])
    front = y.min()-int(12/MM); st = np.where((L[z] == 116).any(1))[0]
    if len(st): front = max(front, st.max()+1)
    back = np.where(spine[z][:, mid-6:mid+6].any(1))[0].min()+int(6/MM) if spine[z][:, mid-6:mid+6].any() else y.max()
    m[:front] = False; m[back:] = False; med[z] = m
S['mediastinum'] = med
stage = sys.argv[6]; work.mkdir(exist_ok=True); os.chdir(work)
if stage in ('neck', 'abdomen'): # the CT rules; two processes side by side
    f, z0, z1 = {'neck': ('build_nodes.py', 0, 345), 'abdomen': ('build_abdomen.py', 150, 545)}[stage]; os.makedirs(stage+'/nodes', exist_ok=True); os.chdir(stage)
    box = np.s_[z0:z1, :, 25:255]; lm = types.ModuleType('lm'); lm.load_all = lambda: (L[box].copy(), hu[box], {k: v[box] for k, v in S.items()}); sys.modules['lm'] = lm
    if stage == 'abdomen': Path('nodes/codes.json').write_text('{"levels": {}}')
    runpy.run_path(str(Path(__file__).resolve().parent.parent/'regions'/f)); sys.exit()

# ---- join: neck, abdomen and pelvis from the rules; chest and axilla from the parts that a CT segmentation does not name
def grid(name, z0):
    a = np.load(name); v = np.zeros(M.shape, np.uint8); v[z0:z0+a.shape[0], :, 25:255] = a; return v
def crop(m, pad):
    return tuple(slice(max(0, w.min()-pad), w.max()+pad+1) for w in (np.where(m.any(a))[0] for a in ((1, 2), (0, 2), (0, 1))))
def near(m, r):
    q = np.zeros(m.shape, bool)
    if m.any(): b = crop(m, int(r/MM)+2); q[b] = ndi.distance_transform_edt(~m[b], sampling=MM) <= r
    return q
e = M > 0 # depth under the skin, in steps, up to 10 mm
inside = sum((ndi.binary_erosion(e, iterations=k, border_value=1) for k in range(1, 8)), np.zeros(M.shape, np.float32))*MM
small = np.isin(M, [i+1 for i, k in enumerate(syst) if k in ('artery', 'vein')]) # small vessels may lie in a territory, the large ones are taken out below
big = np.isin(L, (52, 54, 55, 56, 57, 58, 59, 60, 62, 63, 64, 65, 66, 67, 68)) | part('pulmonary (artery|trunk|vein)$|^Azygos|axillary (artery|vein)$|subclavian (artery|vein)$|internal thoracic') | (add > 0)
free = (fat | small) & ~big & (inside > 6)
yy, xc = np.mgrid[0:H, 0:W]; row = lambda z: int((Z1-z)/MM); zz = np.arange(D)[:, None, None]
first = lambda m: np.where(m.any((1, 2)))[0].min(); last = lambda m: np.where(m.any((1, 2)))[0].max()
tr = part('^Trachea$'); cx = np.full(D, np.nan); lft, fr, bk = cx.copy(), cx.copy(), cx.copy()
for z in np.where(tr.any((1, 2)))[0]: y, x = np.where(tr[z]); cx[z], lft[z], fr[z], bk[z] = x.mean(), x.max(), y.min(), y.max()
ok = ~np.isnan(cx); cx, lft, fr, bk = (np.interp(np.arange(D), np.where(ok)[0], q[ok])[:, None, None] for q in (cx, lft, fr, bk))
arch, lpa, azy = part('^Arch of aorta$'), part('^Left pulmonary artery$'), part('^Azygos vein$'); lbcv = part('^Left brachiocephalic vein$')
mb = {'R': part('^Right main bronchus$'), 'L': part('^Left main bronchus$')}
top, archtop, lpatop = first(part('^Manubrium')), first(arch), first(lpa)
cross = last(lbcv & (np.abs(xx-cx) < 3)); azlow = last(azy[:, :int((-92-Y0)/MM)][:row(1270)]); carina = last(tr); sub = carina+int(22/MM); dome = first(part('^Liver segment'))
print('mm:', {k: Z1-v*MM for k, v in dict(manubrium=top, arch=archtop, vein_crosses_trachea=cross, azygos_low=azlow, left_pulmonary_artery=lpatop, carina=carina, end_of_7=sub, liver_dome=dome).items()})
between = lambda a, b: (zz >= a) & (zz < b)
gv = np.isin(L, (52, 54, 57, 58, 59, 60, 62)); infront = np.cumsum(gv, 1) == 0 # in front of every great vessel of the column
para = (yy >= fr-10/MM) & (yy <= bk+2) & near(tr, 20); m_ = free & med
near_ao, asc = near(arch | part('^Ascending aorta$'), 10), part('^Ascending aorta$')
chest = {}
# the arch of the model touches the pulmonary artery, so its aortopulmonary window is the fat between arch, artery and left main bronchus
chest['5'] = m_ & near(arch | part('^Descending thoracic'), 14) & near(lpa, 13) & (xx > lft+3) & between(lpatop-int(8/MM), lpatop+int(14/MM)) & (yy >= fr-8/MM) & (yy <= bk)
chest['6'] = m_ & near_ao & between(archtop, last(arch)) & (xx > cx) & (yy < fr-8/MM) & (infront | (xx > np.where(arch, xx, 0).max((1, 2))[:, None, None]-4)) & ~chest['5']; chest['6'] = ndi.binary_opening(chest['6'], iterations=1)
chest['3A'] = m_ & between(top, carina) & infront & (yy < fr-8/MM) & ~chest['6'] & ~part('lobe of thymus')
chest['3P'] = m_ & between(top, carina) & (yy > bk) & (np.abs(xx-cx) < 16/MM)
chest['2R'] = m_ & para & between(top, cross) & (xx < lft); chest['4R'] = m_ & para & between(cross, azlow+1) & (xx < lft)
chest['2L'] = m_ & para & between(top, archtop) & (xx >= lft); chest['4L'] = m_ & para & between(archtop, lpatop+2) & (xx >= lft) & ~chest['5']
eso = L == 15; e_back = np.array([np.where(eso[z].any(1))[0].max() if eso[z].any() else H for z in range(D)])[:, None, None]
b_in = {k: np.array([(np.where(m[z].any(0))[0].max() if k == 'R' else np.where(m[z].any(0))[0].min()) if m[z].any() else np.nan for z in range(D)]) for k, m in mb.items()}
b_in = {k: np.interp(np.arange(D), np.where(~np.isnan(q))[0], q[~np.isnan(q)])[:, None, None] for k, q in b_in.items()}
c7 = between(carina-int(6/MM), sub) & (xx > b_in['R']-3) & (xx < b_in['L']+3)
chest['7'] = m_ & c7 & (yy >= fr[carina]-1) & (yy <= e_back) & ~tr
chest['8'] = m_ & between(sub, dome+int(15/MM)) & near(eso, 11)
hil = {k: near(mb[k] & between(carina-int(8/MM), sub+int(14/MM)), 10) & (np.abs(xx-mid) < 58/MM) for k in 'RL'}
hilum = free | (np.isin(L, range(10, 15)) & near(med, 9)) # the model leaves no fat between hilar structures and lung
chest['10R'] = hilum & hil['R'] & between(azlow, sub+int(8/MM)) & (xx < b_in['R']-4) & ~big & ~S['lung_airways']; chest['10L'] = hilum & hil['L'] & between(lpatop, sub+int(8/MM)) & (xx > b_in['L']+6) & ~big & ~S['lung_airways'] & ~chest['5'] & ~chest['4L']
low1 = between(last(part('^Cricoid'))+1, top) & (np.abs(xx-cx) < 45/MM) & (yy <= bk+5/MM) & free & near(np.isin(L, (54, 57, 58)) | part('internal jugular vein$|^Trachea$') | (add > 100) | np.isin(add, (57, 58)), 14)
low1 = ndi.binary_erosion(low1) # it shares space with levels IV and VI: kept just inside them, so that the surfaces do not coincide
chest['1R'], chest['1L'] = low1 & (xx < cx), low1 & (xx >= cx)
wall = near(lungs, 9) # chest wall and pleura
# axilla: around the axillary vessels and the lateral thoracic vessels, by the borders of pectoralis minor
for side, s in (('Right', -1), ('Left', 1)):
    pm = part(f'^{side} pectoralis minor'); lat = (xx-mid)*s; ax = part(f'^{side} axillary (artery|vein)$'); lt = part(f'^{side} lateral thoracic')
    z = np.where(pm.any((1, 2)))[0]; edge = lambda fn: np.interp(np.arange(D), z, [fn(lat[0][0][np.where(pm[k].any(0))[0]]) for k in z])[:, None, None]
    outer, inner = edge(np.max), edge(np.min); y_pm = np.interp(np.arange(D), z, [np.where(pm[k].any(1))[0].mean() for k in z])[:, None, None]
    zone = free & (inside > 9) & ~wall & between(row(1335), row(1222)) & (lat < 150/MM); v = near(ax, 20); deep = yy > y_pm-2
    chest['AxI'+side[0]] = zone & (lat > outer) & (v | near(lt, 20)) & deep
    chest['AxII'+side[0]] = zone & (lat <= outer) & (lat >= inner) & deep & (near(ax, 17) | near(pm, 12) & v)
    chest['AxIII'+side[0]] = zone & (lat < inner) & (lat > 45/MM) & near(ax | part(f'^{side} subclavian vein') & (lat > 45/MM), 14) & between(row(1335), row(1262))
    rib = part('^(Body|Manubrium) of sternum|costal cartilage')
    chest['IM'+side[0]] = free & near(part(f'^{side} internal thoracic'), 7) & between(row(1320), row(1195)) & (lat > 0) & ~rib
    chest['3A'] &= ~chest['IM'+side[0]]
neck, ab, pv = grid('neck/nodes/regions_neck.npy', 0), grid('abdomen/nodes/regions_abdomen.npy', 150), grid('abdomen/nodes/regions_pelvis.npy', 150)
NECK = ['Ia', 'Ib', 'IIa', 'IIb', 'III', 'IVa', 'IVb', 'Va', 'Vb', 'Vc', 'VIa', 'VIb']; codes = json.loads(Path('abdomen/nodes/codes.json').read_text()); res = {}
neck[np.isin(neck, [NECK.index(c)+1 for c in ('Ia', 'Ib', 'IIa', 'IIb', 'III', 'Va', 'Vb')])] = 0; own = {}
c1, hy, cri = first(part('^Atlas'))+int(8/MM), last(part('^Hyoid')), last(part('^Cricoid')); low5 = row(1345)
# Ia: under the floor of the mouth, between the anterior bellies of the digastric muscles
floor = part('mylohyoid|geniohyoid'); u = np.where(floor.any(0), D-1-np.argmax(floor[::-1], 0), D)
own['Ia'] = free & ~near(part('submandibular gland'), 9) & (zz > u) & (zz <= u+int(11/MM)) & (np.abs(xx-mid) < 14/MM) & (yy < (-126-Y0)/MM)
tone = part('hyoglossus|genioglossus|tongue|mylohyoid|sublingual')
for side, s in (('Right', -1), ('Left', 1)):
    on = left if s > 0 else ~left; lat = (xx-mid)*s; sheath = part(f'^{side} internal (carotid artery|jugular vein)$|^{side} common carotid') | np.isin(add, (57, 58, 127, 128)) & on
    vein = (part(f'^{side} internal jugular vein') | (add > 100)) & on; scm = part(f'^{side} sternocleidomastoid')
    def edge(m, fn, ax): # one value for each slice, carried over empty slices
        z = np.where(m.any((1, 2)))[0]; return np.interp(np.arange(D), z, [fn(np.where(m[q].any(ax))[0]) for q in z])[:, None, None]
    vb, sb, ci = edge(vein, np.max, 1), edge(scm, np.max, 1), edge(sheath, np.min if s > 0 else np.max, 0)
    so = np.array([(lat[0, 0][np.where(scm[q].any(0))[0]].max() if scm[q].any() else np.nan) for q in range(D)]); g = ~np.isnan(so); so = np.interp(np.arange(D), np.where(g)[0], so[g])[:, None, None]
    vo = edge(vein, np.max if s > 0 else np.min, 0); scb = sb; sb = np.maximum(sb, vb+3) # in the model the vessels lie at the posterior border of the muscle
    deep = free & on & (lat <= np.minimum(so, (vo-mid)*s+7/MM)) & ((xx-ci)*s >= -2) & ((yy <= scb) | (lat <= (vo-mid)*s+1) | (zz <= hy))
    own['IIa'+side[0]] = deep & near(sheath, 13) & between(c1, hy+1) & (yy <= vb); own['IIb'+side[0]] = deep & near(vein, 16) & between(c1, hy+1) & (yy > vb) & (yy <= sb)
    own['III'+side[0]] = deep & near(sheath, 12) & between(hy+1, cri+1) & (yy <= sb)
    gl = part(f'^{side} submandibular gland'); own['Ib'+side[0]] = free & on & near(gl, 9) & ~near(tone, 2) & ~deep & (zz >= first(gl)) & (yy < (-112-Y0)/MM)
    trap = part(f'{side.lower()} trapezius'); hull = np.zeros(M.shape, bool) # posterior triangle: between the two muscles, on the scalenes and levator scapulae
    for q in range(hy-int(12/MM), row(1330)):
        a = np.argwhere(scm[q]); b = np.argwhere(trap[q])
        if len(a) and len(b): hull[q] = convex_hull_image(scm[q] | trap[q] & (yy < b[:, 0].min()+int(18/MM)))
    v = free & hull & on & ((yy > scb) | (lat > (vo-mid)*s+7/MM) & (yy > vb-6)) & ~own['III'+side[0]] & ~own['IIa'+side[0]] & ~near(part('^Vertebra C'), 6) & (inside > 6); core = near(scm | part(f'^{side} (scalenus|levator scap)'), 14)
    own['Va'+side[0]] = v & core & between(hy-int(12/MM), cri+1) & ~own['IIb'+side[0]]; own['Vb'+side[0]] = v & core & between(cri+1, low5) & ~wall & (neck != NECK.index('IVa')+1)
fem = part('^(Right|Left) femoral (artery|vein)$'); iv = {k: part(f'^{k} internal iliac') for k in ('Right', 'Left')}
IN = free & near(fem & between(row(812), row(745)), 13) & between(row(818), row(755)) & (yy <= np.array([np.where(fem[q].any(1))[0].max() if fem[q].any() else 0 for q in range(D)])[:, None, None]) & ~near(part('hip bone$'), 5)
i = codes['pelvis'].index('IInt')+1; pv[(pv == i) & ~near(iv['Right'] | iv['Left'], 13)] = 0; pv[pv == codes['pelvis'].index('IN')+1] = 0
i = codes['abdomen'].index('HP')+1; ab[(ab == i) & (yy > np.array([np.where(L[q] == 63)[0].mean() if (L[q] == 63).any() else H for q in range(D)])[:, None, None])] = 0
def keep(name, m, small=.35):
    """rounded, without slivers and crumbs; the volume in mL"""
    m = m & (inside > 5)
    if not m.any(): print('empty', name); return
    b = crop(m, 4); m = m[b]; f = ndi.gaussian_filter(m.astype(np.float32), .8); q = f > .42; lab, n = ndi.label(q)
    if not n: print('empty', name); return
    size = ndi.sum(q, lab, range(1, n+1))*MM**3/1000; good = [i+1 for i in np.argsort(-size)[:4] if size[i] >= max(small, .08*size.max())]
    if not good: print('too small', name, size.max()); return
    q = np.isin(lab, good); z = np.where(q.any((1, 2)))[0]; pad = ndi.gaussian_filter(np.pad(np.where(ndi.binary_dilation(q), f, 0), 1), .5); v, fa, _, _ = marching_cubes(pad, .42); v -= 1
    p = np.c_[X0+(v[:, 2]+.5)*MM, Y0+(v[:, 1]+.5)*MM, Z1-(v[:, 0]+.5)*MM]; p = (p+np.array([b[2].start, b[1].start, -b[0].start])*MM).astype('f4')
    if np.einsum('ij,ij->i', p[fa[:, 0]].astype('f8'), np.cross(p[fa[:, 1]], p[fa[:, 2]])).sum() < 0: fa = fa[:, ::-1]
    res[name+'/v'], res[name+'/f'] = p, fa; vb = vol[b]; vb[q & (vb == 0)] = len(res)//2; z = z+b[0].start; print(name.ljust(8), f'{size[np.array(good)-1].sum():5.1f} mL', 'z', round(Z1-z.min()*MM), round(Z1-z.max()*MM), 'pieces', len(good))
vol = np.zeros(M.shape, np.uint8); lr = lambda m: (('R', m & ~left), ('L', m & left))
for i, c in enumerate(NECK, 1):
    if c in own or c+'R' in own:
        for k in ('', 'R', 'L'):
            if c+k in own: keep(f'0|{c}|{k}', own[c+k])
    elif c in ('VIa', 'VIb'): keep('0|'+c+'|', (neck == i) & (~own['Ia'] & near(part('^(Thyroid|Cricoid) cartilage|^Trachea$'), 18) if c == 'VIa' else True))
    else:
        for s, m in lr(neck == i): keep('0|'+c+'|'+s, m)
for c, m in chest.items():
    pair = re.match(r'(Ax\w+?|IM)([RL])$', c); keep(f'1|{pair[1]}|{pair[2]}' if pair else f'1|{c}|', m)
for v, group, both in ((ab, 'abdomen', ()), (pv, 'pelvis', ('IC', 'IE', 'IInt', 'OB', 'IN'))):
    for i, c in enumerate(codes[group], 1):
        for s, m in (lr(IN) if c == 'IN' else lr(v == i) if c in both else (('', v == i),)): keep(f"{2 if group == 'abdomen' else 3}|{c}|{s}", m)
np.savez_compressed(out, **res); np.save('vol.npy', vol); Path('vol.json').write_text(json.dumps([k[:-2] for k in res if k.endswith('/v')]))
