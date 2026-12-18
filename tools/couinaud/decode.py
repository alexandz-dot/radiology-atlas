"""Rebuild the app's CT volumes (HU + labels) as NIfTI. Display order: x→patient left, y→posterior, z→inferior."""
import gzip, json, sys, numpy as np, nibabel as nib
from pathlib import Path
app = Path(sys.argv[1]); out = Path(sys.argv[2]); out.mkdir(exist_ok=True)
def save(hu, lab, sp, name):
    aff = np.diag([-sp[0], -sp[1], -sp[2], 1.0])  # display axes → RAS
    # arrays are [z,y,x]; NIfTI wants [x,y,z]
    nib.save(nib.Nifti1Image(np.ascontiguousarray(hu.transpose(2,1,0)), aff), out/f'{name}.nii.gz')
    nib.save(nib.Nifti1Image(np.ascontiguousarray(lab.transpose(2,1,0)), aff), out/f'{name}_labels.nii.gz')
    print(name, hu.shape, hu.min(), hu.max())
# s1380
W,H,D = 288,224,543; huz=[]; mz=[]
for i in range((D+15)//16):
    b = gzip.decompress((app/f'data/s1380-{i}.bin').read_bytes()); n=len(b)//3
    huz.append(np.frombuffer(b,'<i2',n).reshape(-1,H,W)); mz.append(np.frombuffer(b,np.uint8,n,2*n).reshape(-1,H,W))
save(np.concatenate(huz), np.concatenate(mz), [1.5,1.5,1.5], 's1380')
# AMOS 0358
m = json.loads((app/'hd/manifest.json').read_text()); W,H,D = m['size']; huz=[]; mz=[]
for i in range(len(m['hashes'])):
    b = np.frombuffer(gzip.decompress((app/f'hd/a{i}.bin').read_bytes()), np.uint8); n = int(len(b)/2.5)
    diff = b[:n].astype(np.int64) | (b[n:2*n].astype(np.int64) << 8)
    d = (diff >> 1) ^ -(diff & 1)
    huz.append(np.cumsum(d.reshape(-1, W), axis=1).astype(np.int16).reshape(-1,H,W))
    pk = b[2*n:]; lab = np.empty(n, np.uint8); lab[0::2] = pk & 15; lab[1::2] = pk >> 4
    mz.append(lab.reshape(-1,H,W))
save(np.concatenate(huz), np.concatenate(mz), m['spacing'], 'amos0358')
