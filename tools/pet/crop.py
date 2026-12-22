#!/usr/bin/env python3
"""CT and labels of a PET/CT teaching case, from whole-body files in the original geometry.

python3 tools/pet/crop.py <case> <ct.nii.gz> <lesions.nii.gz, one number per lesion> <TotalSegmentator --ml labels> <lower z> <upper z>

Resamples to 1 × 1 × 2.5 mm, crops to the body, sets the air outside it to −1024 HU and writes
patho/<case>/ct.nii.gz and labels.nii.gz (lesions 1–9, landmarks 11+ as in LAND). Prints the centre of every label.
"""
import gzip,json,os,sys
import numpy as np,nibabel as nib
from scipy import ndimage as ndi
case,ctf,lesf,segf=sys.argv[1:5];z0,z1=map(float,sys.argv[5:7])
LAND={11:'aorta',12:'inferior_vena_cava',13:'iliac_artery_right',14:'iliac_vena_right',15:'iliopsoas_right',16:'kidney_right',17:'kidney_left',18:'duodenum',19:'urinary_bladder'}
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','patho',case);os.makedirs(root,exist_ok=True)
from totalsegmentator.map_to_binary import class_map
ids={n:k for k,n in class_map['total'].items()}
load=lambda f:(lambda i:(np.asarray(i.dataobj),i.affine))(nib.load(f))
ct,A=load(ctf);les,L=load(lesf);seg,B=load(segf);assert np.allclose(np.diag(np.diag(A)),np.where(np.eye(4),A,0))
at=lambda M,j,x:(x-M[j,3])/M[j,j]
k0,k1=sorted(int(round(at(A,2,z))) for z in (z0,z1))
body=ndi.binary_opening(ct[:,:,k0:k1+1]>-300,iterations=3);n,_=ndi.label(body);body=n==np.bincount(n.ravel())[1:].argmax()+1
body=np.stack([ndi.binary_fill_holes(body[:,:,k]) for k in range(body.shape[2])],-1);body=ndi.binary_dilation(body,iterations=3)
w=np.argwhere(body);lo=[min(A[j,3]+A[j,j]*v for v in (w[:,j].min(),w[:,j].max())) for j in (0,1)];hi=[max(A[j,3]+A[j,j]*v for v in (w[:,j].min(),w[:,j].max())) for j in (0,1)]
# grid: x and y descending in RAS (right to left, anterior to posterior), z ascending, like the other cases
g=[np.arange(np.ceil(hi[0]),lo[0],-1.),np.arange(np.ceil(hi[1]),lo[1],-1.),np.arange(z0,z1+.01,2.5)]
grid=lambda M:np.stack(np.meshgrid(*[at(M,j,g[j]) for j in range(3)],indexing='ij'))
v=ndi.map_coordinates(ct.astype(np.float32),grid(A),order=1,cval=-1024)
inside=np.zeros(ct.shape,np.float32);inside[:,:,k0:k1+1]=body;v[ndi.map_coordinates(inside,grid(A),order=1)<.5]=-1024
out=np.zeros(v.shape,np.int16);G=grid(B)
for l,name in LAND.items():out[ndi.map_coordinates((seg==ids[name]).astype(np.float32),G,order=1)>.5]=l
G=grid(L)
for l in range(1,int(les.max())+1):out[ndi.map_coordinates(ndi.gaussian_filter((les==l).astype(np.float32),(1.2,1.2,.6)),G,order=1)>.45]=l
def save(name,d):
    M=np.diag([-1.,-1.,2.5,1.]);M[:3,3]=[g[0][0],g[1][0],g[2][0]]
    i=nib.Nifti1Image(d.astype(np.int16),M);i.header.set_xyzt_units('mm');i.set_qform(None,0);i.header.set_sform(M,1);i.header.set_slope_inter(1,0);raw=bytearray(i.to_bytes());raw[112:120]=np.array([1,0],'<f4').tobytes()
    with open(root+'/'+name,'wb') as f,gzip.GzipFile('',mode='wb',compresslevel=9,fileobj=f,mtime=0) as h:h.write(bytes(raw))
save('ct.nii.gz',np.clip(np.round(v),-1024,2000));save('labels.nii.gz',out)
D=out.shape[2]
for l in sorted(set(np.unique(out).tolist())-{0}):
    q=np.argwhere(out==l);d=ndi.distance_transform_edt(out==l) if l<10 else None;c=np.median(q,0) if l>9 else np.array(np.unravel_index(d.argmax(),d.shape));c=q[((q-c)**2).sum(1).argmin()]
    print(l,LAND.get(l,'lesion'),'center',[int(c[0]),int(c[1]),int(D-1-c[2])],'ml',round(len(q)*2.5/1000,2))
print(out.shape,{f:os.path.getsize(root+'/'+f) for f in ('ct.nii.gz','labels.nii.gz')})
