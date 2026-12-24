"""Thyroid gland and the missing neck vessels of the 3D atlas. BodyParts3D has no thyroid, but leaves its place free beside the trachea; its
common carotids stop 6 cm below the internal carotids and its internal jugular veins are only 4 cm long.

python -I neck.py <atlas3d dir> <eco dir> <neck voxels from voxels.cjs, 0.8 mm: -90 90 -190 10 1300 1480> <out .npz>
Lobes: from the neck CT of the ultrasound page (VAREPOP-APOLLO, CC BY 4.0), segmented by TotalSegmentator. They are placed slice by slice
beside the model's airway, with the lower edge of the cricoid as the level, and trimmed against the structures of the model.
Vessels: tubes along the course of the same CT, bent to meet the ends that the model has and moved out of the way of its muscles.
Isthmus: that CT shows none, so it is drawn by rule in front of tracheal rings 2-4.
"""
import gzip, json, sys, numpy as np
from pathlib import Path
from scipy import ndimage as ndi
from skimage.measure import marching_cubes
atlas, eco, vox, out = map(Path, sys.argv[1:5]); MM = .8
g = json.loads((eco/'neck.json').read_text()); X, Y, Z = g['size']; ids = np.frombuffer(gzip.decompress((eco/'neck-ids.bin').read_bytes()), np.uint8)[:X*Y*Z].reshape(Z, Y, X)
parts = json.loads((atlas/'body.json').read_text())['parts']; en = [p[1] for p in parts]; sys_ = np.array(['']+[p[2] for p in parts])
M = np.fromfile(vox, '<u2').reshape(225, 250, 225); D, H, W = M.shape
part = lambda *n: np.isin(M, [en.index(x)+1 for x in n])
low = lambda m: np.where(m.any((1, 2)))[0].max()
def axis(m, ref):
    """centre of the airway per slice, a straight line continued above the cricoid; and the half width of the trachea"""
    z = [k for k in range(ref+4, ref+int(34/MM)) if m[k].any()]; c = np.array([ndi.center_of_mass(m[k]) for k in z]); f = [np.polyfit(z, c[:, i], 1) for i in (0, 1)]
    return lambda k: (np.polyval(f[0], k), np.polyval(f[1], k)), np.mean([np.ptp(np.where(m[k].any(0))[0])+1 for k in z])/2
c0, c1 = low(ids == 124), low(part('Cricoid cartilage')); a0, r0 = axis(ids == 16, c0); a1, r1 = axis(part('Trachea'), c1)
SZ = .86 # this larynx is shorter than the patient's
# ---- vessels
yy, xx = np.mgrid[0:H, 0:W]; res = {}
hard = np.isin(M, 1+np.where(np.isin(sys_[1:], ['bone', 'muscle', 'lung', 'digest']))[0]); room = ndi.distance_transform_edt(~hard & (M > 0), sampling=(9, 1, 1))*MM
def centre(m, k): return np.array(ndi.center_of_mass(m[k]))
def radius(m, k): return np.sqrt(m[k].sum()/np.pi)*MM
def tube(z, c, r, n=20):
    """closed tube; z, c in voxels, r in mm; triangles face outwards"""
    p = np.c_[-90+(c[:, 1]+.5)*MM, -190+(c[:, 0]+.5)*MM, 1480-(z+.5)*MM]; t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]
    u = np.cross(t, [0, 1, 0]); u /= np.linalg.norm(u, axis=1)[:, None]; w = np.cross(t, u); a = np.arange(n)*2*np.pi/n
    v = (p[:, None]+r[:, None, None]*(np.cos(a)[None, :, None]*u[:, None]+np.sin(a)[None, :, None]*w[:, None])).reshape(-1, 3); m = len(p); f = []
    for i in range(m-1):
        for j in range(n): q = (j+1) % n; f += [[i*n+j, i*n+q, (i+1)*n+j], [i*n+q, (i+1)*n+q, (i+1)*n+j]]
    v = np.r_[v, p[:1], p[-1:]]; f += [[m*n, (j+1) % n, j] for j in range(n)]+[[m*n+1, (m-1)*n+j, (m-1)*n+(j+1) % n] for j in range(n)]; f = np.array(f)
    if np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() < 0: f = f[:, ::-1]
    return v.astype('f4'), f
vessel = np.zeros(M.shape, bool); tag = np.zeros(M.shape, np.uint8) # 57 58 common carotids, 127 128 jugular veins, right and left
def course(src, k):
    """centre in the CT at the level that matches slice k: how far behind and beside the airway of the model; None outside the CT label"""
    q = int(round(c0+(k-c1)/SZ))
    if not 0 <= q < Z or not src[q].any(): return None
    lab, n = ndi.label(src[q]); m = lab == 1+np.argmax(ndi.sum(src[q], lab, range(1, n+1))); c = np.array(ndi.center_of_mass(m)); y0, x0 = a0(q); y1, x1 = a1(k); return np.array([c[0]-y0, abs(c[1]-x0)+r1-r0])
for side, s in (('right', -1), ('left', 1)):
    S = side.title(); C, I, J = part(f'{S} common carotid artery'), part(f'{S} internal carotid artery'), part(f'{S} internal jugular vein')
    top = lambda m: np.where(m.any((1, 2)))[0].min()
    for name, srcr, srcl, k0, p0, k1, p1, rr in (
            (f'{side} common carotid artery', np.isin(ids, (57, 125)), np.isin(ids, (58, 126)), top(C)+2, centre(C, top(C)+2), low(I)-5, centre(I, low(I)-5), lambda t: 3.3+1.1*np.exp(-((t-.72)/.13)**2)-1*np.clip((t-.8)/.2, 0, 1)),
            (f'{side} internal jugular vein', ids == 127, ids == 128, top(J)+2, centre(J, top(J)+2), 2, None, lambda t: 4.3-.9*t)):
        ks = np.arange(k0, k1-1, -1); c = 0
        for src in (srcr, srcl): # the mean of both sides of the patient, as the model is nearly symmetric
            raw = [course(src, k) for k in ks]; ok = [i for i, q in enumerate(raw) if q is not None]
            c = c+.5*np.array([np.interp(np.arange(len(ks)), ok, [raw[i][a] for i in ok]) for a in (0, 1)]).T
        c = np.array([a1(k) for k in ks])+c*[1, s]
        if p1 is None: p1 = centre(I, 2)+np.array([7, s*9])/MM # the vein leaves the skull behind and lateral to the internal carotid
        t = np.linspace(0, 1, len(ks)); w = lambda x: (.5+.5*np.cos(np.pi*np.clip(x/.6, 0, 1)))[:, None] # both ends are fixed by the model
        c = c+w(t)*(p0-c[0])+w(1-t)*(p1-c[-1]); r = rr(t)
        blocked = vessel.copy()
        for _ in range(3): # to the nearest place with room for the vessel, then smooth again
            for i, k in enumerate(ks):
                if t[i] < .04 or t[i] > .96: continue
                d = np.minimum(room[k], ndi.distance_transform_edt(~blocked[k])*MM if blocked[k].any() else 99); good = d >= r[i]+.3
                if good.any(): e = np.where(good, (yy-c[i, 0])**2+(xx-c[i, 1])**2, 1e9); c[i] = np.unravel_index(np.argmin(e), e.shape)
            pad = np.r_[2*c[:1]-c[1:25][::-1], c, 2*c[-1:]-c[-25:-1][::-1]]; c = ndi.gaussian_filter1d(pad, 8, axis=0)[24:-24]
        hit = 0
        for i, k in enumerate(ks): m = (yy-c[i, 0])**2+(xx-c[i, 1])**2 <= (r[i]/MM)**2; vessel[k] |= m; tag[k][m & (tag[k] == 0)] = (57 if 'carotid' in name else 127)+(s > 0); hit += (m & hard[k]).sum()/m.sum()
        # no step at the joint: leave the end of the model straight and with its own radius, and change over the next 14 mm
        u = np.clip((ks[0]-ks)*MM/14, 0, 1); u = u*u*(3-2*u); c = c[0]+u[:, None]*(c-c[0]); r = radius(C if 'carotid' in name else J, k0+3)*1.02*(1-u)+r*u
        if 'carotid' in name: # the same at the internal carotid
            u = np.clip((ks-ks[-1])*MM/16, 0, 1); u = u*u*(3-2*u); c = c[-1]+u[:, None]*(c-c[-1]); r = radius(I, k1-3)*1.02*(1-u)+r*u
        v, f = tube(ks[::2].astype(float), c[::2], r[::2]); res[name+'/v'], res[name+'/f'] = v, f
        print(name, 'z', round(1480-k0*MM), 'to', round(1480-k1*MM), 'mm; inside muscle or bone', f'{100*hit/len(ks):.0f}%', 'ends', np.round((c[0]-p0)*MM, 1), np.round((c[-1]-p1)*MM, 1))

# ---- thyroid
lobes = np.zeros((2, D, H, W), np.float32)
src = [ndi.gaussian_filter((ids == i).astype(np.float32), 2) for i in (17, 120)]
for k in range(c1-int(30/MM), c1+int(36/MM)):
    q = c0+(k-c1)/SZ; (y0, x0), (y1, x1) = a0(q), a1(k)
    for i, s in ((0, -1), (1, 1)):
        lat = s*(xx-x1)-(r1-r0); y = y0+(yy-y1) # the lobe keeps its distance from the tracheal wall
        for j, m in ((0, -1), (1, 1)): lobes[i, k] += .5*ndi.map_coordinates(src[j], [np.full(H*W, q), y.ravel(), (x0+m*lat).ravel()], order=1).reshape(H, W)*(lat > 0) # the mean of both lobes
tr = part('Trachea'); solid = np.isin(M, 1+np.where(np.isin(sys_[1:], ['bone', 'muscle', 'lung', 'digest']))[0]) | part('Right common carotid artery', 'Left common carotid artery', 'Right internal jugular vein', 'Left internal jugular vein') | vessel
free = ~ndi.binary_dilation(solid, iterations=1) & (M > 0)
# deep to the strap muscles and sternocleidomastoid, not behind the oesophagus
strap = np.isin(M, [i+1 for i, n in enumerate(en) if n.split(' ', 1)[-1] in ('sternothyroid', 'sternohyoid', 'omohyoid', 'sternocleidomastoid')])
strap = ndi.binary_dilation(strap, structure=np.ones((3, 1, 5), bool))
deep = ~(np.cumsum(strap[:, ::-1], 1)[:, ::-1] > 0)
for k in range(D):
    if tr[k].any(): deep[k] &= yy < np.where(tr[k].any(1))[0].max()+8/MM
    elif k < c1: deep[k] &= yy < a1(k)[0]+r1+8/MM
free &= deep
ball = ndi.generate_binary_structure(3, 1)
gland = [ndi.binary_opening((l > .12) & free, ball, iterations=2) for l in lobes]
for k in range(c1+int(21/MM), D): gland[0][k] = gland[1][k] = False
for k in range(c1+int(12/MM), D): # the lower poles taper
    for q in gland: q[k] &= np.abs(xx-a1(k)[1]) < r1+10/MM
ist = np.zeros((D, H, W), bool); d = ndi.distance_transform_edt(~tr, sampling=MM); ring = lambda n: c1+int((3+4.2*(n-1))/MM) # rings follow each other every 4 mm or so
for k in range(ring(1.7), ring(4.4)):
    y1, x1 = a1(k); t = (k-ring(1.7))/(ring(4.4)-ring(1.7)); thick = 5.2*np.sqrt(max(0, 1-(2*t-1)**2))+1
    ist[k] = (d[k] > .8) & (d[k] < thick) & (yy < y1-r1*.15) & (np.abs(xx-x1) < r1+3)
ist &= free
# one smooth gland, then divided at the borders of the isthmus
f = ndi.gaussian_filter((gland[0] | gland[1] | ndi.binary_closing(ist | gland[0] | gland[1], iterations=3) & free).astype(np.float32), 1.1); whole = ndi.binary_opening((f > .45) & ~tr, ball, iterations=2) | (f > .45) & ist
lab, n = ndi.label(whole); whole = lab == 1+np.argmax(ndi.sum(whole, lab, range(1, n+1)))
cx = np.array([a1(k)[1] for k in range(D)])[:, None, None]; lat = xx[None]-cx
masks = {'right lobe of thyroid gland': whole & (lat < -r1*.62), 'isthmus of thyroid gland': whole & (np.abs(lat) <= r1*.62), 'left lobe of thyroid gland': whole & (lat > r1*.62)}
for name, m in masks.items():
    v, fa, _, _ = marching_cubes(ndi.gaussian_filter(np.pad(m, 1).astype(np.float32), .7), .5); v -= 1
    res[name+'/v'] = np.c_[-90+(v[:, 2]+.5)*MM, -190+(v[:, 1]+.5)*MM, 1480-(v[:, 0]+.5)*MM].astype('f4'); res[name+'/f'] = fa[:, ::-1] if np.linalg.det([[0, 0, -1], [0, 1, 0], [1, 0, 0]]) > 0 else fa
    z = np.where(m.any((1, 2)))[0]; print(name, round(m.sum()*MM**3/1000, 1), 'mL, height', round(len(z)*MM), 'mm, from the cricoid', round((z.min()-c1)*MM), round((z.max()-c1)*MM))
np.savez_compressed(out, **res); tag[whole & (tag == 0)] = 17; np.save(str(out)+'.labels.npy', tag)
