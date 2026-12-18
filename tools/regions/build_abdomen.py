"""Estimated abdominal and pelvic nodal territories for s1380, by rules from the segmentation masks.

Groups follow the atlas codes (nodes.js): abdomen RC CE PG HP PP HS ME PRE AC PA PC; pelvis IC IE IInt OB PR MR IN.
Same tissue rule as the neck: fat and soft tissue (HU -200..120) outside every segmented structure and outside air.
Teaching approximations, not validated contours.
Output: nodes/regions_abdomen.npy, nodes/regions_pelvis.npy and the codes added to nodes/codes.json.
"""
import json, numpy as np
from scipy import ndimage as ndi
from lm import load_all

L, hu, S = load_all()
D, H, W = L.shape
MM = 1.5
def mm(v): return v / MM
def lab(*ids): return np.isin(L, ids)
def zr(a):
    z = np.nonzero(a.any((1, 2)))[0]; return int(z.min()), int(z.max())
def zc(a): return int(round(np.nonzero(a)[0].mean()))          # centre slice of a structure
def ext(mask, coord, fn):
    v = coord[mask]; return fn(v) if v.size else None
occupied = L > 0
for n, a in S.items():
    if n not in ('mediastinum', 'thoracic_cavity', 'abdominal_cavity', 'pericardium'):
        occupied |= a
air = hu < -400
outside = np.zeros_like(air)
for z in range(D):
    lbl, n = ndi.label(air[z]); border = np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))
    outside[z] = np.isin(lbl, border[border > 0])
tissue = (hu >= -200) & (hu <= 120) & ~occupied & ~outside
yy, xx = np.mgrid[0:H, 0:W]
def near(mask2d, r): return ndi.distance_transform_edt(~mask2d) <= mm(r) if mask2d.any() else np.zeros((H, W), bool)

aorta, ivc, portal = lab(52), lab(63), lab(64)
art = {'left': lab(65), 'right': lab(66)}; vein = {'left': lab(67), 'right': lab(68)}
pancreas, stomach, spleen, bowel = lab(7), lab(6), lab(1), lab(18)
hip = {'left': lab(77), 'right': lab(78)}; femur = {'left': lab(75), 'right': lab(76)}
sacrum = lab(25) | lab(26)
t11, t12, l1, l2, l5, s1 = (zc(lab(i)) for i in (33, 32, 31, 30, 27, 26))
bif = zr(aorta)[1]                                            # aortic bifurcation (last aortic slice)
ci_end = s1                                                    # common iliac division, about the sacroiliac joints
fem_top = min(zr(femur['left'])[0], zr(femur['right'])[0])     # femoral heads: inguinal ligament level, roughly
sac_low = zr(sacrum)[1]
mid = ext(aorta[bif - 5], xx, np.mean)
print(dict(t11=t11, t12=t12, l1=l1, l2=l2, l5=l5, s1=s1, bif=bif, fem_top=fem_top, sac_low=sac_low))

# ---- abdomen ---------------------------------------------------------------------------------
ab_codes = ['RC', 'CE', 'PG', 'HP', 'PP', 'HS', 'ME', 'PRE', 'AC', 'PA', 'PC']
ab = np.zeros(L.shape, np.uint8)
def put(vol, codes, code, z, m):
    k = codes.index(code) + 1
    vol[z][m & tissue[z] & (vol[z] == 0)] = k
for z in range(t11, bif + 1):
    ao, cava = aorta[z], ivc[z]
    if not ao.any(): continue
    ax, ay = ext(ao, xx, np.mean), ext(ao, yy, np.mean)
    a_front, a_back, a_left, a_right = ext(ao, yy, np.min), ext(ao, yy, np.max), ext(ao, xx, np.max), ext(ao, xx, np.min)
    # Specific groups first: they take precedence over the generic para-aortic ones.
    if z <= t12:                                               # retrocrural: beside and behind the aorta above the crura
        put(ab, ab_codes, 'RC', z, near(ao, 15) & (yy > ay - mm(3)) & (np.abs(xx - ax) < mm(28)))
        continue
    if portal[z].any():
        pv = portal[z] & (xx < ax)                             # portal vein right of the aorta; splenic vein runs left
        if pv.any(): put(ab, ab_codes, 'HP', z, near(pv, 12))
        sv = portal[z] & (xx > ax + mm(40))
        if sv.any() and spleen[z].any(): put(ab, ab_codes, 'HS', z, near(sv, 15) & near(spleen[z], 25))
    if z <= l1:                                                # celiac: in front of the aorta, T12-L1
        put(ab, ab_codes, 'CE', z, near(ao, 22) & (yy < a_front + mm(2)) & (np.abs(xx - ax) < mm(25)))
    if pancreas[z].any(): put(ab, ab_codes, 'PP', z, near(pancreas[z], 8))
    if stomach[z].any(): put(ab, ab_codes, 'PG', z, near(stomach[z], 8) & ~near(pancreas[z], 4))
    if z > l1:
        if cava.any():
            cx, c_right = ext(cava, xx, np.mean), ext(cava, xx, np.min)
            put(ab, ab_codes, 'AC', z, (xx > cx) & (xx < ax) & (yy > min(a_front, ext(cava, yy, np.min)) - mm(4)) & (yy < max(a_back, ext(cava, yy, np.max)) + mm(2)))
            put(ab, ab_codes, 'PC', z, near(cava, 14) & (xx < c_right + mm(4)) & (yy > ext(cava, yy, np.min) - mm(6)))
        put(ab, ab_codes, 'PRE', z, near(ao, 14) & (yy < a_front + mm(3)) & (xx > a_right - mm(3)) & (xx < a_left + mm(3)))
        put(ab, ab_codes, 'PA', z, near(ao, 20) & (xx > a_left - mm(3)) & (yy > a_front - mm(4)))
        if bowel[z].any():                                     # mesenteric root: fat in front of the great vessels among the bowel
            put(ab, ab_codes, 'ME', z, near(bowel[z], 12) & (yy < a_front - mm(12)) & (np.abs(xx - ax) < mm(55)))

# ---- pelvis ----------------------------------------------------------------------------------
pv_codes = ['IC', 'IE', 'IInt', 'OB', 'PR', 'MR', 'IN']
pv = np.zeros(L.shape, np.uint8)
colon = lab(20)
# Rectum: the colon near the midline and close to the sacrum and coccyx (the sigmoid loops lie further forward).
rectum = colon & (np.abs(xx - mid) < mm(35))[None] & (ndi.distance_transform_edt(~sacrum, sampling=MM) <= 32)
for z in range(bif, D):
    if z > fem_top + int(mm(70)): break
    for side, s in (('left', 1), ('right', -1)):
        on = (xx - mid) * s > 0
        v = (art[side][z] | vein[side][z]) & on
        h = hip[side][z] & on
        if v.any():
            vx, vy = ext(v, xx, np.mean), ext(v, yy, np.mean)
            if z <= ci_end:
                put(pv, pv_codes, 'IC', z, on & near(v, 12))
            elif z <= fem_top:
                put(pv, pv_codes, 'IE', z, on & near(v, 12) & (yy < vy + mm(8)))
                if h.any():                                    # internal iliac: behind the external vessels, towards the sciatic notch
                    wall = h | sacrum[z]
                    front = np.where(wall.any(0), np.argmax(wall, 0), 0)[None, :]   # first bone voxel from the front, per column
                    put(pv, pv_codes, 'IInt', z, on & near(wall, 13) & (yy < front) & ~near(rectum[z], 12) & (np.abs(xx - mid) > mm(25)) & (yy > vy + mm(8)))
        if fem_top - int(mm(10)) <= z <= fem_top + int(mm(30)) and h.any():   # obturator: along the inner pelvic sidewall
            inner = ext(h, xx, np.min if s > 0 else np.max)
            put(pv, pv_codes, 'OB', z, on & near(h, 12) & ((xx - mid) * s < (inner - mid) * s + mm(2)) & (yy > ext(h, yy, np.min) + mm(10)))
        if fem_top - int(mm(5)) <= z <= fem_top + int(mm(45)):                # inguinal: femoral triangle, in front of the hip joint
            low = (art[side] | vein[side])[:fem_top + 1]
            zz = np.nonzero(low.any((1, 2)))[0]
            if zz.size:
                last = low[zz.max()]; fx, fy = ext(last, xx, np.mean), ext(last, yy, np.mean)
                put(pv, pv_codes, 'IN', z, on & (np.hypot(xx - fx, yy - fy) < mm(20)))
    sc = sacrum[z]
    if sc.any() and z >= s1:                                   # presacral: in front of the sacrum, behind the rectum
        put(pv, pv_codes, 'PR', z, near(sc, 12) & (yy < ext(sc, yy, np.min) + mm(4)) & (np.abs(xx - mid) < mm(35)))
    if rectum[z].any() and z >= zc(sacrum) + int(mm(15)):                    # mesorectum around the rectum
        put(pv, pv_codes, 'MR', z, near(rectum[z], 10) & (np.abs(xx - mid) < mm(40)))

def tidy(vol, codes, min_mm3=400):
    out = np.zeros_like(vol)
    for k in range(1, len(codes) + 1):
        r = ndi.binary_closing(vol == k, structure=np.ones((3, 3, 3))) & tissue
        lbl, n = ndi.label(r)
        if n:
            sizes = ndi.sum(r, lbl, range(1, n + 1))
            out[np.isin(lbl, 1 + np.nonzero(sizes * MM ** 3 >= min_mm3)[0]) & (out == 0)] = k
    return out
ab, pv = tidy(ab, ab_codes), tidy(pv, pv_codes)
np.save('nodes/regions_abdomen.npy', ab); np.save('nodes/regions_pelvis.npy', pv)
info = json.load(open('nodes/codes.json')); info['abdomen'] = ab_codes; info['pelvis'] = pv_codes
info['levels'].update(t12=t12, l1=l1, aortic_bifurcation=bif, common_iliac_end=ci_end, femoral_heads=fem_top)
json.dump(info, open('nodes/codes.json', 'w'), indent=1)
for name, vol, codes in (('abdomen', ab, ab_codes), ('pelvis', pv, pv_codes)):
    for k, c in enumerate(codes, 1):
        r = vol == k
        print(name, c.ljust(4), int(r.sum() * MM ** 3 / 1000), 'mL', 'z', zr(r) if r.any() else '-')
