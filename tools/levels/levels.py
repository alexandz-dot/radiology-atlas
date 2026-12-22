"""Level map: teaching case → s1380 atlas, from landmarks of the organ under study; the other landmarks only check it.
Writes "atlas" into patho/<case>/case.json with --write. Needs the TotalSegmentator masks of the original CTs (WORK)."""
import numpy as np, SimpleITK as sitk, json, sys, gzip, os
from scipy import ndimage as ndi
from concurrent.futures import ProcessPoolExecutor
WORK=os.environ.get('WORK','work')+'/'
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
P={'lung':'PETCT_efd619ecbf','lymphoma':'PETCT_aa27cb9156','kidney':'KiTS-00016','liver':'CRLM-CT-1126'}
O={'spleen':1,'kidney_right':2,'kidney_left':3,'liver':5,'stomach':6,'pancreas':7,'adrenal_gland_right':8,'adrenal_gland_left':9,'lung_upper_lobe_left':10,'lung_lower_lobe_left':11,'lung_upper_lobe_right':12,'lung_middle_lobe_right':13,'lung_lower_lobe_right':14,'trachea':16,'heart':51,'aorta':52,'superior_vena_cava':62,'inferior_vena_cava':63,'portal_vein_and_splenic_vein':64,'sternum':116}
N=dict(O)
def carina(t):  # t: height-up mask; first level from the top where the airway stays in two separate parts
    zz=np.nonzero(t.any((1,2)))[0]
    two=lambda z:(ndi.sum(t[z],*(lambda l,n:(l,range(1,n+1)))(*ndi.label(t[z])))>12).sum()>=2
    for z in zz[::-1]:
        if z-2>=zz[0] and two(z) and two(z-1) and two(z-2):return z
def marks(get,mm2,n):
    """heights (index, up) of named landmarks; None when cut by the scan edge"""
    r={}
    def ends(k,name=None):
        m=get(k);z=np.nonzero(m.sum((1,2))*mm2>40)[0];name=name or k
        if len(z):r[name+'_top']=z.max() if z.max()<n-1 else None;r[name+'_bottom']=z.min() if z.min()>0 else None;r[name+'_mid']=np.nonzero(m)[0].mean() if z.max()<n-1 and z.min()>0 else None
    for k in O:ends(k)
    av=lambda a,b:(r[a]+r[b])/2 if r.get(a) is not None and r.get(b) is not None else None
    r['apex']=av('lung_upper_lobe_left_top','lung_upper_lobe_right_top');r['base']=av('lung_lower_lobe_left_bottom','lung_lower_lobe_right_bottom')
    r['carina']=carina(get('trachea'))
    return r
A={'lung':['apex','aorta_top','carina','liver_top','base'],'lymphoma':['apex','aorta_top','carina','liver_top','base'],'liver':['liver_top','portal_vein_and_splenic_vein_top','liver_bottom'],'kidney':['kidney_left_top','kidney_left_bottom']}
BASIS={'lung': {'ro': 'apexul pulmonar, arcul aortic, carina, domul hepatic și bazele pulmonare', 'en': 'lung apex, aortic arch, carina, liver dome and lung bases'}, 'lymphoma': {'ro': 'apexul pulmonar, arcul aortic, carina, domul hepatic și bazele pulmonare', 'en': 'lung apex, aortic arch, carina, liver dome and lung bases'}, 'liver': {'ro': 'domul hepatic, vena portă și marginea inferioară a ficatului', 'en': 'liver dome, portal vein and lower liver edge'}, 'kidney': {'ro': 'polii rinichiului stâng (celelalte organe pot fi decalate cu câțiva centimetri)', 'en': 'the poles of the left kidney (other organs may be off by several centimetres)'}}
IDS={'lung': {11: [10], 12: [11], 13: [12], 14: [13], 15: [14], 16: [16], 17: [52], 18: [15]}, 'lymphoma': {11: [16], 12: [52], 13: [62], 14: [51], 15: [17], 16: [1], 17: [5], 18: [15], 19: [116]}, 'liver': {11: [120], 12: [121], 13: [122], 14: [123], 15: [124], 16: [125], 17: [126], 18: [127], 20: [64]}, 'kidney': {11: [3], 12: [2], 13: [52], 14: [63], 15: [1], 16: [5], 17: [9], 18: [8]}}
def case(c):
    p=WORK+P[c]+'/ts/';im=sitk.ReadImage(p+'liver.nii.gz');o=im.GetOrigin()[2];s=im.GetSpacing();n=im.GetSize()[2]
    h=marks(lambda k:sitk.GetArrayFromImage(sitk.ReadImage(p+k+'.nii.gz'))>0,s[0]*s[1],n)
    if c=='liver':
        for i in range(1,9):h[f'seg{i}']=np.nonzero(sitk.GetArrayFromImage(sitk.ReadImage(p.replace('/ts/','/lseg/')+f'liver_segment_{i}.nii.gz')))[0].mean()
    t=sitk.ReadImage(R+f'patho/{c}/ct.nii.gz');O_,S_,n_=t.GetOrigin()[2],t.GetSpacing()[2],t.GetSize()[2]
    return c,(n_,S_,{k:float(n_-1-(o+v*s[2]-O_)/S_) for k,v in h.items() if v is not None})
def atlas():
    m=np.concatenate([(lambda b:np.frombuffer(b,np.uint8,len(b)//3,len(b)//3*2))(gzip.decompress(open(R+f'data/s1380-{i}.bin','rb').read())) for i in range(34)]).reshape(543,224,288)[::-1];n=len(m);h=marks(lambda k:m==N[k],2.25,n)
    b=np.frombuffer(gzip.decompress(open(R+'couinaud/s1380.bin','rb').read()),np.uint8).reshape(124,97,121)
    a={k:n-1-float(v) for k,v in h.items() if v is not None}
    for i in range(1,9):a[f'seg{i}']=292+float(np.nonzero(b==i)[0].mean())
    return a
def fn(X,Y,s):
    return lambda q:Y[0]+(q-X[0])*s/1.5 if q<X[0] else Y[-1]+(q-X[-1])*s/1.5 if q>X[-1] else float(np.interp(q,X,Y))
if __name__=='__main__':
    a=atlas()
    with ProcessPoolExecutor(4) as ex:C=dict(ex.map(case,P))
    for c,(n,s,h) in C.items():
        ks=[k for k in A[c] if k in h and k in a];X=[h[k] for k in ks];Y=[a[k] for k in ks];assert (np.diff(X)>0).all() and (np.diff(Y)>0).all(),(c,X,Y)
        f=fn(X,Y,s);print('==',c,[(k,round(x,1),round(y,1)) for k,x,y in zip(ks,X,Y)],'range',round(f(0)),round(f(n-1)))
        out={k:round((a[k]-f(h[k]))*1.5) for k in h if k in a and k not in ks and -2<h[k]<n+1};print('   held out, mm:',out,'median abs',np.median(np.abs(list(out.values()))))
        if '--write' in sys.argv:
            q=R+f'patho/{c}/case.json';d=json.load(open(q));d['atlas']={'anchors':[[round(x,1),round(y,1)] for x,y in zip(X,Y)],'basis':BASIS[c],'ids':IDS[c],**({'couinaud':True} if c=='liver' else {})};json.dump(d,open(q,'w'),ensure_ascii=False,indent=1)
