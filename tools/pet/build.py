#!/usr/bin/env python3
"""PET for a pathology case, from the original FDG-PET-CT-Lesions or PSMA-PET-CT-Lesions study.

python3 tools/pet/build.py <case> <PET DICOM folder> <labels of the whole CT, TotalSegmentator --ml>

Writes, next to the case:
  pet.nii.gz      SUV (body weight) in steps of 0.01, original PET grid, cropped to the case CT
  anatomy.nii.gz  landmark kinds on the same grid (KINDS below, same numbers as petct.js)
  mip.png         anterior maximum projection of the whole study, 10 grey levels per SUV unit
and prints the geometry and the numbers that go into patho/<case>/pet.json.
"""
import glob,gzip,json,os,sys
import numpy as np,nibabel as nib,pydicom
from scipy import ndimage as ndi
from PIL import Image
case,folder,segfile=sys.argv[1:4]
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','patho',case)
KINDS={1:'spleen',2:'kidney',3:'liver',4:'stomach',5:'pancreas',6:'adrenal',7:'lung',8:'oesophagus',9:'trachea',10:'thyroid',11:'bowel',12:'heart',13:'vessel',14:'vertebra',15:'rib',16:'sternum',17:'bone',18:'muscle',19:'cartilage',20:'cord',21:'gallbladder',22:'bladder',23:'prostate'}
def kind(n):
    if n.startswith('kidney'):return 2
    if n.startswith('adrenal'):return 6
    if n.startswith('lung_'):return 7
    if n in('duodenum','small_bowel','colon'):return 11
    if n in('heart','atrial_appendage_left'):return 12
    if n.startswith(('aorta','pulmonary_vein','brachio','subclavian','common_carotid','superior_vena','inferior_vena','portal','iliac_')):return 13
    if n.startswith(('vertebrae','sacrum')):return 14
    if n.startswith('rib_'):return 15
    if n.startswith(('humerus','scapula','clavicula','femur','hip','skull')):return 17
    if n.startswith(('autochthon','gluteus','iliopsoas')):return 18
    return {'spleen':1,'liver':3,'stomach':4,'pancreas':5,'esophagus':8,'trachea':9,'thyroid_gland':10,'sternum':16,'costal_cartilages':19,'spinal_cord':20,'gallbladder':21,'urinary_bladder':22,'prostate':23}.get(n,0)
# --- SUV ---
s=[pydicom.dcmread(f) for f in glob.glob(folder+'/*')]
s.sort(key=lambda a:-float(a.ImagePositionPatient[2]));a=s[0]   # superior first
assert a.Units=='BQML' and a.DecayCorrection=='START' and 'ATTN' in a.CorrectedImage
sec=lambda t:int(str(t)[:2])*3600+int(str(t)[2:4])*60+float(str(t)[4:])
r=a.RadiopharmaceuticalInformationSequence[0]
wait=min(sec(q.AcquisitionTime) for q in s)-sec(r.RadiopharmaceuticalStartTime)
dose=float(r.RadionuclideTotalDose)*2**(-wait/float(r.RadionuclideHalfLife))
suv=np.stack([q.pixel_array*float(q.RescaleSlope)+float(q.RescaleIntercept) for q in s])*float(a.PatientWeight)*1000/dose   # z,y,x: inferior, posterior, left
px=float(a.PixelSpacing[0]);dz=(float(s[0].ImagePositionPatient[2])-float(s[-1].ImagePositionPatient[2]))/(len(s)-1);sp=np.array([px,px,dz])
O=np.array([float(x) for x in a.ImagePositionPatient])   # LPS of voxel 0
suv=suv.transpose(2,1,0)                                  # x,y,z like the viewer
# --- the case CT; its voxel 0 is right, anterior, superior after the viewer's flips ---
def view(img):
    d=np.asarray(img.dataobj);A=img.affine;assert np.allclose(A[:3,:3],np.diag(np.diag(A)[:3]))
    o=A[:3,3].copy();st=np.diag(A)[:3].copy()
    for j in range(3):
        if st[j]>0:d=np.flip(d,j);o[j]+=st[j]*(d.shape[j]-1)
    return d,np.abs(st),o*[-1,-1,1]           # origin in LPS
ct,csp,co=view(nib.load(root+'/ct.nii.gz'));lab,_,_=view(nib.load(root+'/labels.nii.gz'))
sign=np.array([1,1,-1])                      # index grows to left, posterior, inferior
off=(co-O)*sign                              # mm from PET voxel 0 to CT voxel 0
lo=np.maximum(0,np.floor(off/sp).astype(int)-1);hi=np.minimum(suv.shape,np.ceil((off+(np.array(ct.shape)-1)*csp)/sp).astype(int)+2)
crop=suv[tuple(slice(p,q) for p,q in zip(lo,hi))];off=off-lo*sp
seg=nib.load(segfile)
from totalsegmentator.map_to_binary import class_map
lut=np.zeros(256,np.int16)
for k,n in class_map['total'].items():lut[k]=kind(n)
sg,ssp,so=view(seg);sg=lut[sg.astype(int)]
idx=[np.round(((O[j]+sign[j]*(np.arange(lo[j],hi[j])*sp[j]))-so[j])*sign[j]/ssp[j]).astype(int) for j in range(3)]
ok=[(i>=0)&(i<n) for i,n in zip(idx,sg.shape)]
anat=sg[np.ix_(*[np.clip(i,0,n-1) for i,n in zip(idx,sg.shape)])]*(ok[0][:,None,None]&ok[1][None,:,None]&ok[2][None,None,:])
def save(name,d,slope):
    A=np.diag([-sp[0],-sp[1],-sp[2],1.]);A[:3,3]=[-(O[0]+lo[0]*sp[0]),-(O[1]+lo[1]*sp[1]),O[2]-lo[2]*sp[2]]
    i=nib.Nifti1Image(d.astype(np.int16),A);i.header.set_xyzt_units('mm');i.header.set_slope_inter(slope,0);i.set_qform(None,0)
    i.header.set_sform(A,1);raw=bytearray(i.to_bytes());raw[112:120]=np.array([slope,0],'<f4').tobytes()
    with open(root+'/'+name,'wb') as f,gzip.GzipFile('',mode='wb',compresslevel=9,fileobj=f,mtime=0) as g:g.write(bytes(raw))
save('pet.nii.gz',np.round(np.clip(crop,0,300)*100),.01);save('anatomy.nii.gz',anat,1)
# --- whole-body projection, 2 mm pixels; the arms and the noisy last slices stay as they are ---
W=slice(*np.round(np.array([(-240-O[0])/px,(240-O[0])/px])).astype(int));m=suv[W].max(1).T
Image.fromarray(np.clip(np.round(m*10),0,255).astype(np.uint8)).save(root+'/mip.png',optimize=True)
x0=(O[0]+W.start*px)
geo=dict(offset=[round(float(v),3) for v in off],mip=dict(pixel=[round(px,4),round(dz,4)],origin=[round(float(co[0]-x0),2),round(float(O[2]-co[2]),2)]))
# --- reference uptake and lesion values ---
g=np.stack(np.meshgrid(*[(np.arange(n)*sp[j]-off[j])/csp[j] for j,n in enumerate(crop.shape)],indexing='ij'))
L=ndi.map_coordinates(lab,g,order=0,cval=0);H=ndi.map_coordinates(ndi.uniform_filter(ct.astype(np.float32),(3,3,1)),g,order=1,cval=-1024)
fi=[np.round(((O[j]+sign[j]*(np.arange(suv.shape[j])*sp[j]))-so[j])*sign[j]/ssp[j]).astype(int) for j in range(3)]
full=sg[np.ix_(*[np.clip(i,0,n-1) for i,n in zip(fi,sg.shape)])]
liver=ndi.binary_erosion(full==3,iterations=6);depth=ndi.distance_transform_edt(liver,sampling=sp);c=np.array(np.unravel_index(depth.argmax(),depth.shape))
q=np.stack(np.meshgrid(*[np.arange(n) for n in suv.shape],indexing='ij'));ball=(((q-c[:,None,None,None])*sp[:,None,None,None])**2).sum(0)<=15**2
assert (full[ball]==3).mean()>.98
label={'lung':17,'lymphoma':12,'psma':11}.get(case)
if label:aorta=ndi.binary_erosion(L==label,iterations=3)
else:   # reading-only cases have no landmarks: take the aorta from the segmentation, on the PET grid
    raw=view(seg)[0]==next(k for k,n in class_map['total'].items() if n=='aorta')
    aorta=ndi.binary_erosion(raw[np.ix_(*[np.clip(i,0,n-1) for i,n in zip(idx,raw.shape)])]&ok[0][:,None,None]&ok[1][None,:,None]&ok[2][None,None,:],iterations=3)
out=dict(geo,uptake=round(wait/60),liver=dict(mean=round(float(suv[ball].mean()),1),sd=round(float(suv[ball].std()),2)),blood=round(float(crop[aorta].mean()),1),blood_n=int(aorta.sum()),lesions={})
for l in sorted(set(np.unique(lab[lab<10]).tolist())-{0}):
    out['lesions'][l]=round(float(crop[L==l].max()),1)
print(json.dumps(out))
# --- hot spots outside the outlined lesions, for the exercise ---
near=ndi.binary_dilation((L>0)&(L<10),iterations=4)
mx=(ndi.maximum_filter(crop,7)==crop)&(crop>2.5)&~near
for i in sorted(np.argwhere(mx).tolist(),key=lambda i:-crop[tuple(i)])[:45]:
    p=(np.array(i)*sp-off)/csp
    if ((p<2)|(p>np.array(ct.shape)-3)).any():continue
    print([int(round(v)) for v in p],'SUV %.1f HU %.0f'%(crop[tuple(i)],H[tuple(i)]),KINDS.get(int(anat[tuple(i)]),'-'))
