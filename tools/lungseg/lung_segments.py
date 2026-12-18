"""Bronchopulmonary segments for s1380 from the lobe labels and the airway tree.

Inside each lobe the airways beyond the lobar bronchus fall apart into branch subtrees. Each subtree is named after the
segment whose expected position (in coordinates normalised to the lobe) is closest to it, and every lobe voxel takes the
segment of the nearest named airway. A teaching approximation, not a validated segmentation.
Output: nodes/lung_segments.npy (uint8, 0 or 1..18 as in CODES, z-y-x).
"""
import json, numpy as np
from scipy import ndimage as ndi
from skimage.graph import MCP_Geometric
from lm import load_all

L, hu, S = load_all()
MM = 1.5
# lobe id, side (+1 = patient left), segments with expected centre (u lateral, v posterior, w inferior; 0..1 in the lobe box)
LOBES = {
    12: (-1, [('RS1', (.45, .5, .1)), ('RS2', (.6, .82, .5)), ('RS3', (.55, .18, .55))]),
    13: (-1, [('RS4', (.78, .55, .45)), ('RS5', (.3, .3, .65))]),
    14: (-1, [('RS6', (.5, .8, .15)), ('RS7', (.12, .45, .8)), ('RS8', (.55, .2, .75)), ('RS9', (.85, .55, .75)), ('RS10', (.45, .88, .75))]),
    10: (+1, [('LS1+2', (.5, .65, .12)), ('LS3', (.5, .2, .4)), ('LS4', (.75, .35, .68)), ('LS5', (.45, .18, .88))]),
    11: (+1, [('LS6', (.5, .8, .15)), ('LS7+8', (.35, .25, .75)), ('LS9', (.82, .55, .75)), ('LS10', (.45, .88, .78))]),
}
CODES = [c for k in (12, 13, 14, 10, 11) for c, _ in LOBES[k][1]]

aw = S['lung_airways'] | (L == 16)
z, y, x = np.nonzero(aw)
lo = np.array([z.min(), y.min(), x.min()]) - 2; hi = np.array([z.max(), y.max(), x.max()]) + 3
sl = tuple(slice(a, b) for a, b in zip(lo, hi))
A = aw[sl]
# geodesic distance from the top of the trachea along the airway mask
cost = np.where(A, 1.0, np.inf)
top = np.argwhere(A & (np.arange(A.shape[0])[:, None, None] == np.nonzero(A.any((1, 2)))[0][0]))[0]
dist, _ = MCP_Geometric(cost).find_costs([tuple(top)])
G = np.full(L.shape, np.inf); G[sl] = np.where(A, dist, np.inf)

# The lobar root must be a bronchus, not the trachea that runs past the apices of the upper lobes.
CARINA = json.load(open('nodes/codes.json'))['levels']['carina']
TRACHEA_ZONE = ndi.binary_dilation(L == 16, iterations=3); TRACHEA_ZONE[:CARINA] = True
out = np.zeros(L.shape, np.uint8)
report = {}
for lobe, (side, segs) in LOBES.items():
    m = L == lobe
    zz, yy, xx = np.nonzero(m)
    box = [(zz.min(), zz.max()), (yy.min(), yy.max()), (xx.min(), xx.max())]
    def norm(pz, py, px):
        u = (px - box[2][0]) / (box[2][1] - box[2][0]); u = u if side > 0 else 1 - u
        return np.stack([u, (py - box[1][0]) / (box[1][1] - box[1][0]), (pz - box[0][0]) / (box[0][1] - box[0][0])], -1)
    near = ndi.binary_dilation(m, iterations=3) & aw & ~TRACHEA_ZONE
    g = np.where(near, G, np.inf)
    root = np.unravel_index(np.argmin(g), g.shape); groot = G[root]
    # Segments are pyramids with their apex at the hilum: each voxel takes the segment whose expected centre lies in the
    # closest direction from the lobar bronchus (directions in mm).
    def centre(u, v, w):
        px = box[2][0] + (u if side > 0 else 1 - u) * (box[2][1] - box[2][0])
        return np.array([box[0][0] + w * (box[0][1] - box[0][0]), box[1][0] + v * (box[1][1] - box[1][0]), px])
    r0 = np.array(root, float)
    dirs = np.array([centre(*p) - r0 for _, p in segs]); dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    bs = tuple(slice(a, b + 1) for a, b in box)
    pts = np.argwhere(m[bs]) + np.array([a for a, _ in box])
    d = pts - r0; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6)
    lab = np.zeros(m[bs].shape, np.uint8)
    lab[tuple((pts - np.array([a for a, _ in box])).T)] = (d @ dirs.T).argmax(1) + 1
    used = set(range(len(segs))); big = []; cut = 0
    # smooth borders: majority vote in a 5-voxel neighbourhood, then keep each segment's largest piece
    votes = np.stack([ndi.uniform_filter((lab == k + 1).astype(np.float32), 5) for k in range(len(segs))])
    lab = np.where(m[bs], votes.argmax(0) + 1, 0).astype(np.uint8)
    for k in range(len(segs)):
        r = lab == k + 1; l2, n2 = ndi.label(r)
        if n2 > 1:
            s2 = ndi.sum(r, l2, range(1, n2 + 1)); lab[r & (l2 != 1 + np.argmax(s2))] = 0
    # orphans go to the nearest kept segment
    hole = m[bs] & (lab == 0)
    if hole.any():
        _, idx = ndi.distance_transform_edt(lab == 0, return_indices=True); lab[hole] = lab[tuple(idx)][hole]
    base = CODES.index(segs[0][0])
    o = out[bs]; o[lab > 0] = lab[lab > 0] + base
    report[lobe] = dict(root=[int(v) for v in root], mL={segs[k][0]: round(float((lab == k + 1).sum()) * MM ** 3 / 1000) for k in range(len(segs))})
    print(lobe, report[lobe])
np.save('nodes/lung_segments.npy', out)
json.dump(dict(codes=CODES, report={str(k): v for k, v in report.items()}), open('nodes/lung_segments.json', 'w'), indent=1)
