import sys,json,numpy as np
from PIL import Image,ImageDraw
import nibabel as nib
hu=np.asarray(nib.load('vol/s1380.nii.gz').dataobj).transpose(2,1,0)
which=sys.argv[1]
if which=='lung': R=np.load('nodes/lung_segments.npy'); codes=json.load(open('nodes/lung_segments.json'))['codes']
elif False: pass
else: R=np.load(f'nodes/regions_{which}.npy'); codes=json.load(open('nodes/codes.json'))[which]
plane=sys.argv[6] if len(sys.argv)>6 else 'axial'
if plane=='coronal': hu=hu.transpose(1,0,2); R=R.transpose(1,0,2)   # index = y, rows = z
win=(-1000,600) if which=='lung' else (-160,400)
x0,y0,x1,y1=[int(v) for v in sys.argv[3].split(',')]; sc=int(sys.argv[4]) if len(sys.argv)>4 else 3
pal=[(255,90,90),(90,200,255),(255,210,60),(120,230,120),(200,120,255),(255,150,60),(60,230,200),(255,120,200),(170,170,255),(200,255,90),(230,120,90),(120,200,120),(90,160,240),(240,200,80),(200,110,220),(80,210,210),(250,150,180),(160,140,250),(250,250,120),(140,240,180),(255,140,40),(120,120,255),(255,90,160),(100,230,255)]
tiles=[]
for z in [int(v) for v in sys.argv[2].split(',')]:
    g=np.clip((hu[z]-win[0])/(win[1]-win[0])*255,0,255).astype(np.uint8);rgb=np.stack([g]*3,-1).astype(float)
    r=R[z]
    for k in range(1,len(codes)+1):
        m=r==k; rgb[m]=rgb[m]*.35+np.array(pal[(k-1)%len(pal)])*.65
    im=Image.fromarray(rgb.astype(np.uint8)).crop((x0,y0,x1,y1));im=im.resize((im.width*sc,im.height*sc),Image.NEAREST);d=ImageDraw.Draw(im)
    for k in range(1,len(codes)+1):
        yy,xx=np.nonzero(r==k)
        if len(xx)>3: d.text(((np.median(xx)-x0)*sc,(np.median(yy)-y0)*sc),codes[k-1],fill=(255,255,255))
    d.text((3,3),f'z={z}',fill=(255,255,0));tiles.append(im)
o=Image.new('RGB',(sum(t.width for t in tiles),tiles[0].height));x=0
for t in tiles:o.paste(t,(x,0));x+=t.width
o.save(sys.argv[5] if len(sys.argv)>5 else f'reg-{which}.png')
