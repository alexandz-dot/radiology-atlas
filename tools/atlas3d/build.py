"""Builds the 3D body atlas (atlas3d/*) from BodyParts3D. See README.md.
usage: python -I build.py <dir with the BodyParts3D files> <output dir>"""
import sys; sys.dont_write_bytecode = True
import collections, gzip, hashlib, json, pickle, re, zipfile
from multiprocessing import Pool
from pathlib import Path
import numpy as np, fast_simplification as fs
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
src, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(exist_ok=True); here = Path(__file__).parent
GRID = 10 # steps per mm

# ---------- the source
def objs(name, cache):
    c = src/cache
    if c.exists(): return pickle.loads(c.read_bytes())
    r = {}; z = zipfile.ZipFile(src/name)
    for n in z.namelist():
        if not n.endswith('.obj'): continue
        v, f = [], []
        for l in z.read(n).decode('latin1').split('\n'):
            if l.startswith('v '): v.append(l[2:].split()[:3])
            elif l.startswith('f '): f.append([a.split('/')[0] for a in l[2:].split()[:3]])
        r[n.split('/')[-1][:-4]] = np.array(v, 'f4'), np.array(f, 'i4') - 1
    c.write_bytes(pickle.dumps(r)); return r
def table(f): return [r for r in (l.rstrip('\n').split('\t') for l in open(src/f, encoding='utf8').readlines()[1:]) if len(r) > 1]
M = objs('isa_BP3D_4.0_obj_99.zip', 'v4.pkl'); M3 = objs('v3.zip', 'v3.pkl')
C, N, K = collections.defaultdict(set), {}, collections.defaultdict(set)
for t in ('isa', 'partof'):
    for i, n, e in table(t+'_element_parts.txt'): C[i].add(e.strip()); N[i] = n
    for r in table(t+'_inclusion_relation_list.txt'): K[r[0]].add(r[2])
byname = collections.defaultdict(set)
for i, v in C.items(): byname[N[i]] |= v
SIDED = collections.defaultdict(list)
for n in list(byname):
    if re.search(r'\b(left|right) ', n): SIDED[re.sub(r'\b(left|right) ', '', n)].append(n)
def below(i, seen):
    for c in K[i] - seen: seen.add(c); below(c, seen)
    return seen
# every mesh takes the name of the smallest concept that holds it; among equals, the lowest one in the tree
# The source models some structures twice, under two names. The copy is dropped here; copies under one name are found below.
# Right liver: FJ2816-FJ2824 are the eight segments in order, but FJ2823 (VII) is filed under VIII together with FJ2824. FJ1858 ("IX") and
# FJ2409 ("VII") are second models of FJ2823 and FJ2822 (over 98% of the volume in common).
COPIES = {'FJ1858', 'FJ2409', 'FJ3421', 'FJ3082', 'FJ3534', 'FJ3094', 'FJ3437', 'FJ3615'}
RENAME = {'FJ2823': 'hepatovenous segment vii'}
def concept(e): return RENAME.get(e) or lowest(e)
def lowest(e):
    own = [i for i in C if e in C[i]]; m = min(len(C[i]) for i in own); own = [i for i in own if len(C[i]) == m]
    if any(N[i] == 'cecum' for i in own): return 'cecum'
    n = N[sorted([i for i in own if not any(j != i and j in own for j in below(i, set()))] or own)[0]]
    return next((k for k in SIDED.get(n, ()) if e in byname[k]), n) # the side is often known only to a larger concept

# ---------- names
RO = {}
for l in open(here/'names-ro.txt', encoding='utf8'):
    if l.strip() and l[0] != '#':
        p = l.rstrip('\n').split('|'); RO[p[0]] = (p[1], p[2], p[3] if len(p) > 3 else None)
ORD = 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(); ROM = 'I II III IV V VI VII VIII IX X XI XII'.split()
FING = {'thumb': 'policelui', 'index finger': 'indexului', 'middle finger': 'degetului mijlociu', 'ring finger': 'inelarului', 'little finger': 'degetului mic', 'big toe': 'halucelui', 'second toe': 'degetului II de la picior', 'third toe': 'degetului III de la picior', 'fourth toe': 'degetului IV de la picior', 'little toe': 'degetului V de la picior'}
LET = {'cervical': ('C', 7, 'T1'), 'thoracic': ('T', 12, 'L1'), 'lumbar': ('L', 5, 'S1')}
def family(b):
    if m := re.fullmatch(r'(proximal|middle|distal) phalanx of (.*)', b): return 'm', f"falangă {dict(proximal='proximală', middle='mijlocie', distal='distală')[m[1]]} a {FING[m[2]]}", b
    if m := re.fullmatch(r'intervertebral disk of (?:(axis)|(\w+) (\w+) vertebra)', b):
        k, n = ('cervical', 2) if m[1] else (m[3], ORD.index(m[2]) + 1); s, top, nxt = LET[k]; x = f'{s}{n}–' + (nxt if n == top else f'{s}{n+1}'); return '-', 'disc intervertebral '+x, 'intervertebral disc '+x
    if b == 'intervertebral symphysis': return '-', 'disc intervertebral T12–L1', 'intervertebral disc T12–L1' # the only disc without a name of its own
    m = re.fullmatch(rf"({'|'.join(ORD)}) (.*)", b)
    if not m: return
    n, r, x = ORD.index(m[1]) + 1, ROM[ORD.index(m[1])], m[2]
    if v := re.fullmatch(r'(\w+) vertebra', x): s = f'{LET[v[1]][0]}{n}'; return '-', 'vertebra '+s, f'vertebra {s}'
    g = {'rib': ('f', 'coasta '+r, f'rib {r}'), 'costal cartilage': ('m', 'cartilaj costal '+r, f'costal cartilage {r}'), 'metacarpal bone': ('m', 'metacarpian '+r, f'metacarpal {r}'), 'metatarsal bone': ('m', 'metatarsian '+r, f'metatarsal {r}'),
         'lumbrical of foot': ('m', f'mușchi lombrical {r} al piciorului', f'lumbrical {r} of foot'), 'plantar interosseous of foot': ('m', f'mușchi interosos plantar {r}', f'plantar interosseous {r}')}
    return g.get(x)
SIDE = dict(m=('drept', 'stâng'), f=('dreaptă', 'stângă'), g=('drepte', 'stângi'), p=('drepți', 'stângi'), q=('drepte', 'stângi'))
def names(n):
    whole = n if n in RO else None; b = whole or re.sub(r'\b(left|right) ', '', n); s = None if whole else 'right' if 'right ' in n else 'left' if 'left ' in n else None
    g, ro, en = RO.get(b) or family(b)
    if s and g != '-':
        w = SIDE[g][s == 'left']; ro = ro if '~' in ro else re.sub(r'( \([^()]*\))?$', lambda m: ' ~'+(m[1] or ''), ro, count=1); ro = ro.replace('~', w)
    if g == '-': en = en or b
    elif en is None: en = n
    elif s: en = en.replace('~', s) if '~' in en else s+' '+en
    en = re.sub(r'~ ', '', en)
    up = lambda x: x[0].upper()+x[1:]
    return up(ro.replace(' ~', '')), up(en), s
# ---------- systems: the first rule that fits wins
isin = lambda *a: set().union(*(byname.get(x, ()) for x in a))
# renders, dropped: hair, second copies of a structure, helper volumes
DROP = {'hair of head', 'hair of trunk', 'pubic hair', 'cardinal segment of brain', 'pancreas', 'descending aorta', 'duct of caudate lobe of liver'}
RULES = [('skin', isin('skin', 'eyebrow', 'external ear')), ('eye', isin('eyeball', 'eye', 'lacrimal apparatus', 'eyelid', 'optic part of retina') - isin('muscle organ') | {e for n in byname if re.search(r'cornea|sclera|choroid$|iris$|corona ciliaris|retina\b|lens$|vitreous|chamber of|eyelid|lacrimal (gland|sac|lake|canal)|nasolacrimal', n) and 'bone' not in n and len(byname[n]) < 13 for e in byname[n]}),
 ('bone', isin('bone organ', 'tooth', 'cartilage organ', 'cartilage organ component') | {e for n in byname if re.search(r'costal cartilage$|intervertebral (disk|symphysis)|sternum|manubrium|xiphoid|nasal cartilage|(thyroid|cricoid|arytenoid|corniculate|cuneiform|alar) cartilage$|epiglottis', n) and len(byname[n]) < 40 for e in byname[n]}),
 ('heart', {e for n in byname if re.search(r'(wall|cavity) of .*(atrium|ventricle)|papillary muscle|(aortic|pulmonary|mitral|tricuspid) valve', n) and 'third' not in n and 'fourth' not in n and len(byname[n]) < 30 for e in byname[n]}),
 ('artery', isin('artery', 'segment of arterial tree organ', 'arterial arch') | {e for n in byname if re.search(r'arter(y|ies|ia)\b|arterial arch|aorta|celiac trunk', n) and len(byname[n]) < 700 for e in byname[n]}),
 ('vein', isin('vein', 'segment of venous tree organ') | {e for n in byname if re.search(r'veins?$|venous (arch|network)', n) for e in byname[n]}),
 ('nerve', isin('nervous system', 'nerve', 'brain', 'neuraxis', 'ganglion') | {e for n in byname if re.search(r'nerve|optic (chiasm|tract)|ganglion|dura mater|tentorium|geniculate|colliculus|fornix|stria |callosum|commissure|thalamus|putamen|caudate nucleus|pallidus|amygdala|gyrus|mammillary|midbrain|telencephalon|choroid plexus|lamina terminalis|pineal|cinereum|cerebral hemisphere', n) and 'artery' not in n and len(byname[n]) < 80 for e in byname[n]}),
 ('gland', isin('spleen', 'thymus', 'adrenal gland', 'pituitary gland') | {e for n in byname if re.search(r'lobe of thymus|adrenal gland', n) for e in byname[n]}),
 ('lung', {e for n in byname if re.search(r'bronch(us|ial tree)|trachea$', n) and 'artery' not in n for e in byname[n]}),
 ('uro', isin('urinary system', 'genital system', 'male genital system') | {e for n in byname if re.search(r'kidney$|ureter$|urethra|urinary bladder|prostate|seminal|deferent|epididymis|testis|penis$', n) for e in byname[n]}),
 ('digest', isin('alimentary system', 'sublingual gland') - isin('muscle organ')), ('muscle', set(M))]
COLOUR = dict(skin='#d8a78f', bone='#e6dac0', muscle='#b0524a', artery='#d8342f', vein='#4a68c8', nerve='#e8c65a', heart='#b8433f', lung='#d99a9a', digest='#cf8f63', uro='#b5694c', gland='#9a6fb0', eye='#cfd8e2', node='#8fd18a')
SHADES = ['#8fd18a', '#e3b34f', '#5fb8c9', '#d98bb4', '#a8b83e', '#8f9be8', '#e08a5b'] # neighbouring territories differ
TINT = [(r'^Grăsime', '#cda75c'), (r'^Segment hepatic|Lob caudat', '#8e3f33'), (r'^Lob .*plămân', '#e0a3a8'), (r'[Cc]olecist|biliar|[Dd]uct(e)? (cistic|hepatic)|Duct al lobului caudat', '#5f9e4f'), (r'^Pancreas|pancreatic', '#e3b765'), (r'Splin', '#7a3b63'), (r'suprarenal', '#e0b04a'), (r'Vezic', '#e0c070'), (r'Rinichi', '#a4503c'), (r'[Cc]artilaj|^Disc |[Ee]piglot|Cornet', '#a9c6d3'), (r'[Ll]igament|[Tt]endon|[Mm]embran|[Rr]etinacul|[Tt]ract iliotibial|[Ff]ascia|[Aa]ponevroz|[Ll]inia alb|Rafeu|Con elastic|Arc tendinos', '#d9cdb8'), (r'Incisiv|Canin|Premolar|Molar', '#f7f3e6'), (r'[Tt]rahee|[Bb]ronhie', '#9fc4cf'), (r'[Vv]entriculul (III|IV)|Ventricul lateral|[Aa]peduct|[Cc]anal central|[Oo]rificiu interv', '#6fb7e0'),
 (r'[Gg]ir(us|i) |[Ll]ob occ|[Ll]obul par|Insul', '#e3b9a6'), (r'Cerebel|Punte|Bulb|Peduncul|Coli|Măduva', '#dba98c'), (r'[Ss]ubstanță alb|Corp calos|Capsul', '#efe4d2'), (r'Dura|Cortul', '#c9b8a6'), (r'Splin', '#7a3b63')]
OXY = lambda s, n: ('vein' if re.search(r'pulmonar|[Ll]ob(ar|ul)', n) and s == 'artery' else 'artery' if s == 'vein' else s) # pulmonary arteries blue, pulmonary veins red
lungs = {e for n in byname if re.search(r'pulmonary (artery|vein|arterial|trunk)', n) for e in byname[n]}

P = {} # display name -> part
def add(n, sysm, v, f, pulm=False, by='4.0'):
    ro, en, s = names(n); p = P.setdefault((ro, sysm), dict(ro=ro, en=en, s=s, sys=sysm, v=[], f=[], by=by, pulm=pulm)); p['f'].append(f + sum(map(len, p['v']))); p['v'].append(v)
def same(a, b):
    """two models of one structure: the same box and one surface lying on the other"""
    if np.abs(a.min(0)-b.min(0)).max() > 4 or np.abs(a.max(0)-b.max(0)).max() > 4: return False
    return np.quantile(cKDTree(b).query(a[::max(1, len(a)//400)])[0], .9) < 1.5
done, seen = [], collections.defaultdict(list)
for e in sorted(M):
    n = concept(e); v, f = M[e]
    if re.sub(r'\b(left|right) ', '', n) in DROP: continue
    c = (n, len(f), v.mean(0)) # an identical second copy
    if any(a == n and abs(b - len(f)) < .02*b and np.abs(d - c[2]).max() < .15 for a, b, d in done): continue
    if e in COPIES or any(same(v, u) for u in seen[n]): continue
    seen[n].append(v)
    done.append(c)
    if n == 'skin': # two closed surfaces: the outer one is the skin, the inside of the inner one is drawn as fat in the sections
        _, l = connected_components(coo_matrix((np.ones(2*len(f)), (np.r_[f[:, 0], f[:, 1]], np.r_[f[:, 1], f[:, 2]])), shape=(len(v),)*2), False); a, b = np.argsort(-np.bincount(l))[:2]
        a, b = sorted((a, b), key=lambda i: -np.ptp(v[l == i], 0).sum()); add('skin', 'skin', v, f[l[f[:, 0]] == a]); add('subcutaneous fat', 'skin', v, f[l[f[:, 0]] == b][:, ::-1]); continue
    add(n, next(s for s, x in RULES if e in x), v, f, e in lungs)

# ---------- parts that only release 3.0 has: the same body in a slightly different posture, warped onto 4.0 by the shared bones
nm3 = {r[0].strip('"'): r[1] for r in table('pl_20110915.txt')}; three = {nm3.get(k, k): v for k, v in M3.items()}
four = {n: np.concatenate([M[e][0] for e in sorted(byname[n])]) for n in three if n in byname}
def affine(a, b):
    """best affine from a to b by closest points, started from the bounding boxes"""
    s = np.ptp(b, 0)/np.ptp(a, 0); s = np.clip(s, .8, 1.25); A = np.c_[np.diag(s), (b.min(0)+b.max(0))/2 - s*(a.min(0)+a.max(0))/2]; T = cKDTree(b); H = np.c_[a, np.ones(len(a))]
    for _ in range(25):
        d, j = T.query(H@A.T); k = d <= np.quantile(d, .85); A = np.linalg.lstsq(np.r_[H[k], 3*np.eye(4)], np.r_[b[j[k]], 3*A.T], rcond=None)[0].T
    return A, float(np.median(T.query(H@A.T)[0]))
rng = np.random.default_rng(0); a0, a1 = [], []
for n in sorted(four):
    e = byname[n]
    if not e <= RULES[2][1] or len(four[n]) < 60: continue
    a = three[n][0]; a = a[rng.choice(len(a), min(700, len(a)), False)]; A, err = affine(a.astype('f8'), four[n].astype('f8'))
    if err > 1.2: continue
    k = a[rng.choice(len(a), min(90, len(a)), False)]; a0.append(k); a1.append(np.c_[k, np.ones(len(k))]@A.T - k)
a0, a1 = np.concatenate(a0), np.concatenate(a1); AT = cKDTree(a0); print('bones used for the warp:', len(a0)//90)
def warp(v):
    d, j = AT.query(v, k=160); w = 1/(d**2 + 15**2)**1.5; return (v + (a1[j]*w[..., None]).sum(1)/w.sum(1)[:, None]).astype('f4')
SKIP = re.compile(r'digastric|flexor digitorum superficialis|longus colli|taenia|eyebrows|hairs|interspinales|lumborum$(?<!quadratus lumborum)|lumbar intertr|nasal cartilages|wall of heart|internal capsule|choroid plexus|colon$|^ear$|eyeball|labial|gyrus|papillary|posterolateral|septum|cardiac veins|interventricular|posterior veins|stem of|terminalis|white matter|intermediate tendon|twelfth thoracic|dorsal interossei of (left|right) hand')
old = {n for n in byname}; extra = [n for n in three if n not in old and not SKIP.search(n)] + [n for n in three if re.search(r'lobe of (left |right )?lung', n)]
for n in sorted(set(extra)):
    try: names(n)
    except TypeError: print('no Romanian name, left out:', n); continue
    v, f = three[n]; add(n, 'lung' if 'lung' in n else 'muscle', warp(v), f, by='3.0')

# ---------- the spinal cord is missing from the source
# Only a stub of the central canal is there. The path is the middle of the vertebral canal, found slice by slice in the vertebrae.
def cord():
    from scipy import ndimage as ndi
    vt = [e for n in byname if re.search(r' (cervical|thoracic|lumbar) vertebra$|^atlas$|^axis$', n) and 'disk' not in n and len(byname[n]) == 1 for e in byname[n]]
    top, low = M[next(iter(byname['atlas']))][0][:, 2].max(), M[next(iter(byname['second lumbar vertebra']))][0][:, 2]; low = low.max() - 5; path = []
    for z in np.arange(low, top, 1.5):
        g = np.zeros((240, 320), 'u1') # half millimetres, y from -120, x from -80
        for e in vt:
            v, f = M[e]; t = v[f]; b = t[:, :, 2] > z; m = b.any(1) & ~b.all(1)
            for a, k in zip(t[m], b[m]): # the triangle edge that the slice cuts
                q = [a[i] + (z - a[i][2])/(a[j][2] - a[i][2])*(a[j] - a[i]) for i, j in ((0, 1), (1, 2), (2, 0)) if k[i] != k[j]]
                for u in np.linspace(0, 1, 6):
                    x, y, _ = q[0]*(1-u) + q[1]*u; i, j = int((y+120)*2), int((x+80)*2)
                    if 0 <= i < 240 and 0 <= j < 320: g[i, j] = 1
        lab, n = ndi.label(~ndi.binary_dilation(g, iterations=1)); best = None
        for i in range(1, n+1):
            m = lab == i; a = m.sum()/4
            if m[0].any() or m[:, 0].any() or m[-1].any() or m[:, -1].any() or not 60 < a < 900: continue
            y, x = np.argwhere(m).mean(0)/2 - (120, 80)
            if abs(x) < 12 and (best is None or y > best[1]): best = (x, y, a)
        if best: path.append((z, *best[:2]))
    p = np.array(path); keep = np.ones(len(p), bool)
    for _ in range(4): # drop slices where another gap was taken for the canal
        c = [np.poly1d(np.polyfit(p[keep, 0], p[keep, k], 9)) for k in (1, 2)]; keep = np.abs(p[:, 2] - c[1](p[:, 0])) < 4
    print('cord: slices', len(p), 'used', keep.sum()); zs = np.linspace(low, top, 150); h = (zs - low)/(top - low); ring = np.linspace(0, 2*np.pi, 20, endpoint=False)
    bump = lambda c, w: np.exp(-((h - c)/w)**2); rx = 4.4 + 1.9*bump(.86, .09) + 1.1*bump(.13, .07); ry = 3.4 + .6*bump(.86, .1) + .5*bump(.13, .07); end = np.minimum(1, h/.07)**.6; rx, ry = rx*end + .05, ry*end + .05
    v = np.stack([np.c_[c[0](z) + a*np.cos(ring), c[1](z) + b*np.sin(ring), np.full(20, z)] for z, a, b in zip(zs, rx, ry)]).reshape(-1, 3); f = []
    for i in range(149):
        for j in range(20): a, b, k = i*20+j, i*20+(j+1) % 20, 20; f += [(a, b, b+k), (a, b+k, a+k)]
    for j in range(1, 19): f += [(0, j+1, j), (2980, 2980+j, 2981+j)]
    return v.astype('f4'), np.array(f, 'i4')
add('spinal cord', 'nerve', *cord(), by='voxira')

# ---------- thyroid, neck vessels and nodal territories: made by neck.py and nodes.py from an earlier build of this atlas
NODES = {}
if (src/'neck.npz').exists():
    z = np.load(src/'neck.npz')
    for n in sorted(k[:-2] for k in z.files if k.endswith('/v')): add(n if 'gland' in n else n+' (upper part)', 'gland' if 'gland' in n else 'vein' if 'vein' in n else 'artery', z[n+'/v'], z[n+'/f'], by='voxira')
if (src/'nodes.npz').exists():
    z = np.load(src/'nodes.npz'); text = {}
    for l in (here.parent.parent/'nodes.js').read_text(encoding='utf8').split('\n'):
        p = l.split('|')
        if len(p) == 7 and p[0] in '0123': text[p[0], p[1]] = p[2:4]+p[5:]
    for i, k in enumerate(k[:-2] for k in z.files if k.endswith('/v')): # in the order of nodes.js: from the head down
        g, code, s = k.split('|'); r, e, *tips = text[g, code]; w = {'R': ' drepți', 'L': ' stângi', '': ''}[s]; x = {'R': 'Right ', 'L': 'Left ', '': ''}[s]; low = lambda q: q[0].lower()+q[1:]
        if g == '0': ro, en = f"Nivel {code}{w.replace('drepți', 'drept').replace('stângi', 'stâng')} · {r}", f'{x}{"level" if x else "Level"} {code} · {e}'
        elif g == '1' and not s: ro, en = f'Stația {code} · {r}', f'Station {code} · {e}'
        else: ro, en = f'Ganglioni {low(r)}{w}', f'{x}{low(e) if x and not code.startswith("Ax") else "axillary level "+code[2:] if x else e} nodes'
        P[ro, 'node'] = dict(ro=ro, en=en, s=None, sys='node', v=[z[k+'/v']], f=[z[k+'/f']], by='voxira', pulm=False, code=code, at=i); NODES[code] = tips

# ---------- fewer triangles: the edge length follows the thickness of the part
def area(v, f): return np.linalg.norm(np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]]), axis=1).sum()/2
def volume(v, f): return abs(np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum())/6
FINE = dict(skin=(6, 6, 9e4), bone=(1.5, 4.2, 9e3), muscle=(2.6, 6, 6e3), nerve=(1.3, 3.6, 12e3), artery=(1.4, 4, 5e3), vein=(1.4, 4, 6e3), heart=(1.6, 3.4, 2e4), lung=(1.4, 4.5, 14e3), digest=(1.8, 4.5, 14e3), uro=(1.3, 3.5, 9e3), gland=(1, 3, 6e3), eye=(.6, 1.6, 2500), node=(2.2, 4, 2600))
def simplify(p):
    v, f = np.concatenate(p['v']).astype('f4'), np.concatenate(p['f']); q, back = np.unique(np.round(v*50), axis=0, return_inverse=True); v = (q/50).astype('f4'); f = back.ravel()[f].astype('i4'); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    if np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() < 0: f = f[:, ::-1]
    A = area(v, f); lo, hi, cap = FINE[p['sys']]; edge = np.clip(3.2*volume(v, f)/A, lo, hi); want = max(80, int(min(A/(.433*edge*edge), cap*(4 if 'intercostal' in p['en'] or p['en'] == 'Diaphragm' else 1))))
    if want < .95*len(f): v, f = fs.simplify(v, f.astype('i4'), target_count=want)
    q, back = np.unique(np.round(v*GRID).astype('i4'), axis=0, return_inverse=True); f = back.ravel()[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    return q, f, volume(q/GRID, f)/1000
if __name__ == '__main__':
    parts = sorted(P.values(), key=lambda p: (list(COLOUR).index(p['sys']), p.get('at', 0), p['ro'])); shut = Pool(4).map(simplify, parts, 8); org = np.min([q.min(0) for q, *_ in shut], 0)
    # ---------- files: one per system; vertices in order of first use, stored as differences, low and high bytes apart
    zig = lambda a: ((a << 1) ^ (a >> 31)).astype('u4')
    def planes(a, n): a = a.astype('u4'); return b''.join(((a >> 8*k) & 255).astype('u1').tobytes() for k in range(n))
    meta, files = [], {}
    for s in COLOUR:
        V, F, off = [], [], 0
        for p, (q, f, cm3) in zip(parts, shut):
            if p['sys'] != s: continue
            f = f[np.lexsort((f.min(1),))]; order = np.unique(f.ravel(), return_index=True); rank = np.empty(len(q), 'i4'); u = order[0][np.argsort(order[1])]; rank[u] = np.arange(len(u)); q, f = q[u]-org, rank[f]
            colour = next((c for r, c in TINT if re.search(r, p['ro']) and s not in ('artery', 'vein')), COLOUR[OXY(s, p['ro']) if p['pulm'] else s])
            if s == 'node': colour = SHADES[p['at'] % len(SHADES)]
            meta.append([p['ro'], p['en'], s, colour, len(q), len(f), round(cm3, 2 if cm3 < 10 else 0), p['by']]+([p['code']] if s == 'node' else [])); V.append(q); F.append(f + 0)
        v = np.concatenate(V); dv = zig(np.diff(v, axis=0, prepend=np.zeros((1, 3), 'i4')).astype('i4')); f = np.concatenate(F).ravel().astype('i4'); df = zig(np.diff(f, prepend=0).astype('i4'))
        raw = planes(dv.T.ravel(), 2)+planes(df, 3); z = gzip.compress(raw, 9, mtime=0); (out/f'{s}.bin').write_bytes(z); files[s] = [len(v), len(f)//3, hashlib.sha256(raw).hexdigest()[:16]]
        print(f"{s:7} {sum(m[2] == s for m in meta):5} parts {len(f)//3:8} triangles {len(z)/1e6:6.2f} MB")
    (out/'body.json').write_text(json.dumps(dict(grid=GRID, origin=org.tolist(), files=files, stations=NODES, parts=meta), ensure_ascii=False, separators=(',', ':')).replace('],["', '],\n["')+'\n')
    print(len(meta), 'parts', sum(m[5] for m in meta), 'triangles', sum((out/f'{s}.bin').stat().st_size for s in COLOUR)/1e6, 'MB')
