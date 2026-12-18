"""Estimated nodal level and station regions for s1380, built by rules from segmentation landmarks.

Neck: Grégoire et al. 2014 consensus levels (simplified). Chest: IASLC 2009 stations (simplified).
Regions hold fat and soft tissue only (HU -200..120) outside every segmented organ, vessel, muscle and bone.
They are teaching approximations, not validated contours.
Output: nodes/regions_neck.npy, nodes/regions_chest.npy (uint8 label volumes, z-y-x) and codes.json.
"""
import json, numpy as np
from scipy import ndimage as ndi
from skimage.morphology import convex_hull_image
from lm import load_all

L, hu, S = load_all()
D, H, W = L.shape
MM = 1.5                                   # isotropic voxel size
def mm(v): return v / MM
def get(name): return S.get(name, np.zeros(L.shape, bool))
def lab(*ids): return np.isin(L, ids)

# ---- tissue where nodes can sit -------------------------------------------------------------
occupied = L > 0
for n, a in S.items():
    if n in ('mediastinum', 'thoracic_cavity', 'abdominal_cavity', 'pericardium', 'body', 'head'):
        continue
    occupied |= a

air = hu < -400
outside = np.zeros_like(air)
for z in range(D):                                  # outside air = air connected to the slice border
    lbl, n = ndi.label(air[z])
    border = np.unique(np.concatenate([lbl[0], lbl[-1], lbl[:, 0], lbl[:, -1]]))
    outside[z] = np.isin(lbl, border[border > 0])
tissue = (hu >= -200) & (hu <= 120) & ~occupied & ~outside
# Chest territories: looser, they may include small lung-vessel branches and the bronchial walls at the hilum.
tissue_c = (hu >= -250) & (hu <= 250) & (L == 0) & ~outside & ~get('lung_airways')

# ---- levels in z (display grid: z grows towards the feet) ----------------------------------
def zr(a):
    z = np.nonzero(a.any((1, 2)))[0]; return int(z.min()), int(z.max())
hyoid = get('hyoid'); cricoid = get('cricoid_cartilage'); thyroid_c = get('thyroid_cartilage')
manubrium_top = zr(lab(116))[0]
cricoid_low = zr(cricoid)[1]
thyroid_c_low = zr(thyroid_c)[1]
c1_low = zr(lab(50))[1]
trachea = lab(16)
aorta = lab(52)
eso = lab(15)

def frame(z):
    """Per-slice axes: origin at the vertebral body, 'ant' towards the airway, 'lat' towards patient left."""
    vert = np.isin(L[z], list(range(25, 51)))
    air = trachea[z] | get('larynx_air')[z] | thyroid_c[z] | cricoid[z] | hyoid[z]
    if not vert.any():
        return None
    vy, vx = np.argwhere(vert).mean(0)
    if air.any():
        ay, ax = np.argwhere(air).mean(0)
    else:
        ay, ax = vy - 30, vx
    a = np.array([ay - vy, ax - vx]); a /= np.linalg.norm(a)          # (dy, dx) towards the airway
    yy, xx = np.mgrid[0:H, 0:W]
    dy, dx = yy - vy, xx - vx
    ant = dy * a[0] + dx * a[1]
    lat = dy * a[1] - dx * a[0]
    if lat[int(vy), min(W - 1, int(vx) + 10)] < 0:                      # make lat positive to the patient's left (+x)
        lat = -lat
    return ant, lat

def ext(mask, coord, fn):
    v = coord[mask]; return fn(v) if v.size else None

# ---- neck levels -----------------------------------------------------------------------------
neck_codes = ['Ia', 'Ib', 'IIa', 'IIb', 'III', 'IVa', 'IVb', 'Va', 'Vb', 'Vc', 'VIa', 'VIb']
neck = np.zeros(L.shape, np.uint8)
def put(code, z, m):
    k = neck_codes.index(code) + 1
    neck[z][m & tissue[z] & (neck[z] == 0)] = k

# Supraclavicular fossa: fat lying on top of the clavicle (clavicle within 3 cm below, 1 cm sideways).
clav = ndi.binary_dilation(lab(73, 74), structure=np.ones((1, 3, 3), bool), iterations=int(mm(10)))
above_clav = np.zeros_like(clav)
for k in range(1, int(mm(30)) + 1):
    above_clav[:-k] |= clav[k:]
raw_clav = lab(73, 74)
above_clav &= ndi.distance_transform_edt(~raw_clav, sampling=(1, 1, 1)) > mm(8)   # not the fat wrapped around the bone
skin_deep = np.stack([ndi.distance_transform_edt(~outside[z]) > mm(12) for z in range(D)])
above_clav &= skin_deep                                                            # not subcutaneous fat
hy_body = hyoid & False
fr = {}
for z in range(zr(hyoid)[0], zr(hyoid)[1] + 1):
    f = frame(z)
    if f: hy_body[z] = hyoid[z] & (np.abs(f[1]) < mm(10))
hyoid_body_top, hyoid_body_low = zr(hy_body) if hy_body.any() else zr(hyoid)
vb_low = manubrium_top - int(round(mm(20)))             # transverse cervical vessels, ~2 cm above the sternoclavicular joint
gland_top = min(zr(get('submandibular_gland_left'))[0], zr(get('submandibular_gland_right'))[0])

for z in range(min(c1_low, gland_top), manubrium_top + 1):
    f = frame(z)
    if not f: continue
    ant, lat = f
    for side, s in (('left', 1), ('right', -1)):
        on = (lat * s) > 0
        alat = np.abs(lat)
        scm = get('sternocleidomastoid_' + side)[z]
        ijv = get('internal_jugular_vein_' + side)[z]
        car = get('internal_carotid_artery_' + side)[z] | (L[z] == (58 if side == 'left' else 57))
        trap = get('trapezius_' + side)[z]
        deep = get('levator_scapulae_' + side)[z] | get('anterior_scalene_' + side)[z] | get('middle_scalene_' + side)[z] | get('posterior_scalene_' + side)[z] | get('prevertebral_' + side)[z]
        straps = get('sterno_thyroid_' + side)[z] | get('thyrohyoid_' + side)[z]
        gland = get('submandibular_gland_' + side)[z]
        vessels = ijv | car
        if not scm.any():
            continue
        scm_post = ext(scm, ant, np.min); scm_front = ext(scm, ant, np.max)
        scm_lat = ext(scm, alat, np.max); scm_med = ext(scm, alat, np.min)
        # Jugular chain (II-IV): around the internal jugular vein and carotid, deep to and under the SCM.
        if vessels.any():
            car_med = ext(car, alat, np.min) if car.any() else ext(ijv, alat, np.min)
            v_front = ext(vessels, ant, np.max)
            near = ndi.distance_transform_edt(~vessels) <= mm(14)
            back_lim = min(scm_post, ext(vessels, ant, np.min)) - mm(4)
            jug = on & near & (ant >= back_lim) & (ant <= v_front + mm(8)) & (alat >= car_med - mm(3)) & (alat <= scm_lat)
            if z < c1_low:
                pass
            elif z <= hyoid_body_low:
                ijv_post = ext(ijv, ant, np.min) if ijv.any() else ext(vessels, ant, np.min)
                put('IIa', z, jug & (ant >= ijv_post)); put('IIb', z, jug & (ant < ijv_post))
            elif z <= cricoid_low:
                put('III', z, jug)
            elif z <= vb_low:
                put('IVa', z, jug)
            else:
                put('IVb', z, jug)
        # Posterior triangle (V): behind the SCM, in front of the trapezius, lateral to scalenes and levator.
        if trap.any() and z >= hyoid_body_top:
            frame_m = (scm | trap | deep) & on
            hull = convex_hull_image(frame_m) & on
            deep_lat = ext(deep, alat, np.median) if deep.any() else scm_med
            near_m = ndi.distance_transform_edt(~(scm | trap | deep)) <= mm(12)
            lev = get('levator_scapulae_' + side)[z]
            back = ext(lev, ant, np.min) if lev.any() else ext(deep, ant, np.min) if deep.any() else -mm(20)
            post = hull & near_m & (ant < scm_post + mm(6)) & (ant > back - mm(3)) & (alat >= deep_lat)
            post &= ant > -mm(12)                # in front of the scapula and the deep back muscles
            post &= alat <= max(scm_lat, ext(deep, alat, np.max) or 0) + mm(10)
            if z > cricoid_low:                  # supraclavicular fossa above the clavicle, lateral to the scalenes
                fossa = on & above_clav[z] & (alat >= (car_med if vessels.any() else deep_lat) + mm(8)) & (ant > -mm(8))
                post = fossa
            put('Va' if z <= cricoid_low else 'Vb' if z <= vb_low else 'Vc', z, post)
        # Level I: submandibular (Ib) around the gland; submental (Ia) in the midline, down to the hyoid body.
        if gland.any() and z <= hyoid_body_low:
            g_post = ext(gland, ant, np.min)
            near = ndi.distance_transform_edt(~gland) <= mm(9)
            put('Ib', z, on & near & (ant >= g_post - mm(3)) & (alat >= mm(12)))
        if z <= hyoid_body_top + 2 and hyoid[z].any() | gland.any():
            front = ext(hyoid[z] | gland, ant, np.max)
            put('Ia', z, on & (alat < mm(12)) & (ant >= front - mm(4)))
        # Level VI: anterior jugular (VIa) superficial to the strap muscles; deep central (VIb) between the carotids.
        if z >= hyoid_body_low:
            strap_front = ext(straps, ant, np.max) if straps.any() else None
            if strap_front is not None:
                put('VIa', z, on & (ant > strap_front) & (alat <= (scm_med if scm_med is not None else mm(25)) + mm(3)))
            if z >= thyroid_c_low and car.any():
                car_med = ext(car, alat, np.min)
                pre = get('prevertebral_' + side)[z]
                core = trachea[z] | eso[z]
                back = ext(pre, ant, np.max) if pre.any() else (ext(core, ant, np.min) - mm(3) if core.any() else mm(10))
                put('VIb', z, on & (alat < car_med) & (ant > back) & ((ant <= strap_front) if strap_front is not None else True))

# ---- chest stations (IASLC 2009) ---------------------------------------------------------
chest_codes = ['1R', '1L', '2R', '2L', '3A', '3P', '4R', '4L', '5', '6', '7', '8', '10R', '10L']
chest = np.zeros(L.shape, np.uint8)
def putc(code, z, m):
    k = chest_codes.index(code) + 1
    chest[z][m & tissue_c[z] & (chest[z] == 0)] = k

med = get('mediastinum')
airways = get('lung_airways') | trachea
arteries = get('lung_arteries')
great = lab(52, 54, 59, 60, 62, 57, 58, 55, 56)
eso = lab(15)

# Carina: first slice where the tracheal airway splits into two parts.
carina = None
for z in range(zr(trachea)[0], zr(trachea)[1] + 1):
    if ndi.label(trachea[z])[1] >= 2 and trachea[z].sum() > 20:
        carina = z; break
arch_top = zr(aorta)[0]
arch_low = next(z for z in range(arch_top, D) if ndi.label(aorta[z])[1] >= 2)
bcv_low = zr(lab(59) & (np.abs(np.arange(W)[None, None, :] - ext(trachea[arch_top], np.mgrid[0:H, 0:W][1], np.mean)) < mm(15)))[1]
# Upper rim of the left pulmonary artery: highest artery voxel left of the trachea inside the mediastinum.
lpa = arteries & med
tx_all = np.mgrid[0:H, 0:W][1]
lpa_top = None
for z in range(arch_low, carina + 30):
    c = ext(trachea[z] | airways[z], tx_all, np.mean)
    if c is not None and (lpa[z] & (tx_all > c + mm(15))).sum() > 30:
        lpa_top = z; break
lpa_top = lpa_top or carina
st7_low = carina + int(round(mm(30)))
dia = zr(lab(5))[0]                                     # liver dome stands in for the diaphragm
apex = min(zr(lab(10))[0], zr(lab(12))[0])

yy, xx = np.mgrid[0:H, 0:W]
for z in range(cricoid_low + 1, dia + 1):
    tr = trachea[z]
    tx = ext(tr, xx, np.mean); tleft = ext(tr, xx, np.max)   # left lateral tracheal wall separates R and L
    tfront = ext(tr, yy, np.min); tback = ext(tr, yy, np.max)
    m = med[z] if z >= manubrium_top else np.ones((H, W), bool)
    near_tr = ndi.distance_transform_edt(~tr) <= mm(22) if tr.any() else np.zeros((H, W), bool)
    if z <= manubrium_top and tr.any():                           # 1: low cervical, supraclavicular, sternal notch
        zone = (np.abs(xx - tx) < mm(45)) & (yy <= tback + mm(5))
        putc('1R', z, zone & (xx < tx)); putc('1L', z, zone & (xx >= tx))
        continue
    if not tr.any() and z < carina:
        continue
    gv = great[z]
    vessels_front = ext(gv & (yy < (tback if tback else H)), yy, np.min)
    if z < carina:
        if vessels_front is not None:                             # 3A prevascular: in front of the great vessels
            putc('3A', z, m & (yy < vessels_front + mm(4)) & (yy < tfront))
        putc('3P', z, m & (yy > tback) & (np.abs(xx - tx) < mm(18)))  # 3P retrotracheal
        para = m & near_tr & (yy >= tfront - mm(10)) & (yy <= tback + mm(2))
        if z < bcv_low:
            putc('2R', z, para & (xx < tleft))
        else:
            putc('4R', z, para & (xx < tleft))
        if z < arch_top:
            putc('2L', z, para & (xx >= tleft))
        elif z <= max(lpa_top, carina - 1):                       # 4L: left of the trachea, medial to the arch
            putc('4L', z, para & (xx >= tleft) & (xx < tleft + mm(20)))
    ao = aorta[z]
    if arch_top <= z <= arch_low + 4 and ao.any():                 # 6 para-aortic: anterior and left of the arch
        near_ao = ndi.distance_transform_edt(~ao) <= mm(12)
        putc('6', z, m & near_ao & (xx > ext(ao, xx, np.mean)) & (yy < ext(ao, yy, np.mean) + mm(6)))
    if arch_low <= z <= lpa_top + 2 and tr.any():                 # 5 subaortic, aortopulmonary window
        desc = ao & (yy > tback - mm(5))
        putc('5', z, m & (xx > tleft + mm(4)) & (yy > tfront - mm(4)) & ((yy < ext(desc, yy, np.min)) if desc.any() else True) & ~ndi.binary_dilation(ao, iterations=1))
    aw = airways[z]
    if carina <= z <= st7_low:
        lbl, n = ndi.label(aw & (np.abs(xx - (tx if tx is not None else W / 2)) < mm(40)))
        if n >= 2:                                                # 7 subcarinal: between the main bronchi
            sizes = ndi.sum(aw, lbl, range(1, n + 1)); a, b = np.argsort(sizes)[-2:] + 1
            ra, rb = lbl == a, lbl == b
            if ext(ra, xx, np.mean) > ext(rb, xx, np.mean): ra, rb = rb, ra
            x0, x1 = ext(ra, xx, np.max), ext(rb, xx, np.min)
            y0 = min(ext(ra, yy, np.min), ext(rb, yy, np.min))
            e = eso[z]; y1 = ext(e, yy, np.max) if e.any() else y0 + mm(30)
            putc('7', z, m & (xx > x0 - mm(2)) & (xx < x1 + mm(2)) & (yy > y0) & (yy <= y1))
            for code, bron in (('10R', ra), ('10L', rb)):         # 10 hilar: around the main bronchi
                near_b = ndi.distance_transform_edt(~bron) <= mm(10)
                lateral = (xx < x0) if code == '10R' else (xx > x1)
                putc(code, z, near_b & lateral)
    if z > st7_low and eso[z].any():                              # 8 paraesophageal
        near_e = ndi.distance_transform_edt(~eso[z]) <= mm(12)
        putc('8', z, m & near_e)

# Grow the stations a little into the free mediastinal and hilar tissue next to them (nearest station wins).
free = tissue_c & (ndi.binary_dilation(med, iterations=int(mm(6))) | (ndi.distance_transform_edt(~get('lung_airways')) <= mm(8)))
free[:manubrium_top] = False; free[dia + 1:] = False
dist, idx = ndi.distance_transform_edt(chest == 0, return_indices=True)
grow = free & (chest == 0) & (dist <= mm(10))
chest[grow] = chest[tuple(i[grow] for i in idx)]

# Station 7 stays behind the anterior wall of the carina and main bronchi (growth must not wrap round the pulmonary artery).
k7 = chest_codes.index('7') + 1
front = ext(trachea[carina - 1], yy, np.min)                 # anterior tracheal wall just above the carina
for z in range(carina, st7_low + 1):
    chest[z][(chest[z] == k7) & (yy < front + mm(4))] = 0

# ---- clean up: smooth each region a little, keep sizeable pieces ---------------------------------
def tidy(vol, codes, allowed, min_mm3=400):
    out = np.zeros_like(vol)
    for k in range(1, len(codes) + 1):
        r = vol == k
        r = ndi.binary_closing(r, structure=np.ones((3, 3, 3)), iterations=1) & allowed
        lbl, n = ndi.label(r)
        if n:
            sizes = ndi.sum(r, lbl, range(1, n + 1))
            keep = np.isin(lbl, 1 + np.nonzero(sizes * MM ** 3 >= min_mm3)[0])
            out[keep & (out == 0)] = k
    return out
neck = tidy(neck, neck_codes, tissue); chest = tidy(chest, chest_codes, tissue_c)
np.save('nodes/regions_neck.npy', neck); np.save('nodes/regions_chest.npy', chest)
info = {'neck': neck_codes, 'chest': chest_codes, 'levels': dict(c1_low=c1_low, hyoid_body=[hyoid_body_top, hyoid_body_low], thyroid_cartilage_low=thyroid_c_low,
        cricoid_low=cricoid_low, vb_low=vb_low, manubrium_top=manubrium_top, arch=[arch_top, arch_low], bcv_low=bcv_low, carina=carina, lpa_top=lpa_top, st7_low=st7_low, diaphragm=dia)}
json.dump(info, open('nodes/codes.json', 'w'), indent=1)
print(json.dumps(info['levels']))
for name, vol, codes in (('neck', neck, neck_codes), ('chest', chest, chest_codes)):
    for k, c in enumerate(codes, 1):
        r = vol == k
        print(name, c.ljust(4), int(r.sum() * MM ** 3 / 1000), 'mL', 'z', zr(r) if r.any() else '-')
