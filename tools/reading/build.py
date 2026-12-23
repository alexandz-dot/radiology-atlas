#!/usr/bin/env python3
"""CT and lesion labels of a reading-only case, from the original series as NIfTI.

python3 tools/reading/build.py <case> <ct.nii> <lesions.nii.gz, one number per lesion, same grid> <lower z> <upper z> [slice step, mm]

Resamples to 1 × 1 mm in plane, averages thin slices to the new step, crops to the body, sets the air outside it
to −1024 HU and writes patho/<case>/ct.nii.gz and labels.nii.gz. Prints centre and size of every lesion.
"""
import gzip,os,sys
import numpy as np,nibabel as nib
from scipy import ndimage as ndi
case,ctf,lesf=sys.argv[1:4];z0,z1=map(float,sys.argv[4:6]);dz=float(sys.argv[6]) if len(sys.argv)>6 else 2.5
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','patho',case);os.makedirs(root,exist_ok=True)
im=nib.load(ctf);A=im.affine;sz=A[2,2];k0=max(0,int((z0-A[2,3])/sz)-3);k1=min(im.shape[2],int((z1-A[2,3])/sz)+5)
ct=np.asarray(im.dataobj[:,:,k0:k1]).astype(np.float32);les=np.asarray(nib.load(lesf).dataobj)[:,:,k0:k1] if lesf!='-' else np.zeros(ct.shape,np.uint8)
A=A.copy();A[2,3]+=k0*sz
body=ndi.binary_opening(ct>-300,iterations=3);n,_=ndi.label(body);body=n==np.bincount(n.ravel())[1:].argmax()+1;del n
body=np.stack([ndi.binary_fill_holes(body[:,:,k]) for k in range(body.shape[2])],-1);body=ndi.binary_dilation(body,iterations=3)
if dz>1.5*sz:ct=ndi.uniform_filter1d(ct,max(1,int(round(dz/sz))),axis=2)
at=lambda j,x:(x-A[j,3])/A[j,j]
w=[np.where(body.any(a))[0] for a in ((1,2),(0,2))];lo=[A[j,3]+A[j,j]*w[j].max() for j in (0,1)];hi=[A[j,3]+A[j,j]*w[j].min() for j in (0,1)]
g=[np.arange(np.ceil(hi[0]),lo[0],-1.),np.arange(np.ceil(hi[1]),lo[1],-1.),np.arange(z0,z1+.01,dz)]
def sample(v,order=1,fill=0):
    v=v.astype(np.float32);return np.stack([ndi.map_coordinates(v,np.stack(np.meshgrid(at(0,g[0]),at(1,g[1]),[at(2,z)],indexing='ij')),order=order,cval=fill)[:,:,0] for z in g[2]],-1)
v=sample(ct,fill=-1024);v[sample(body)<.5]=-1024
out=np.zeros(v.shape,np.int16)
for l in range(1,int(les.max())+1):out[sample(les==l)>.45]=l
def save(name,d):
    M=np.diag([-1.,-1.,dz,1.]);M[:3,3]=[g[0][0],g[1][0],g[2][0]]
    i=nib.Nifti1Image(d.astype(np.int16),M);i.header.set_xyzt_units('mm');i.set_qform(None,0);i.header.set_sform(M,1);i.header.set_slope_inter(1,0);raw=bytearray(i.to_bytes());raw[112:120]=np.array([1,0],'<f4').tobytes()
    with open(root+'/'+name,'wb') as f,gzip.GzipFile('',mode='wb',compresslevel=9,fileobj=f,mtime=0) as h:h.write(bytes(raw))
save('ct.nii.gz',np.clip(np.round(v),-1024,2000));save('labels.nii.gz',out)
D=out.shape[2]
for l in range(1,int(les.max())+1):
    q=np.argwhere(out==l);d=ndi.distance_transform_edt(np.pad(out==l,1),sampling=(1,1,dz))[1:-1,1:-1,1:-1];c=np.unravel_index(d.argmax(),d.shape)
    print(l,'center',[int(c[0]),int(c[1]),int(D-1-c[2])],'mL',round(len(q)*dz/1000,2),'HU',round(float(v[out==l].mean())))
print(case,out.shape,{f:round(os.path.getsize(root+'/'+f)/1e6,2) for f in ('ct.nii.gz','labels.nii.gz')})
