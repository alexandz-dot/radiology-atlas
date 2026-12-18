import gzip,json,sys,numpy as np,nibabel as nib
from PIL import Image,ImageDraw
case,lvls=sys.argv[1],[int(v) for v in sys.argv[2].split(',')]
hu=np.asarray(nib.load(f'vol/{case}.nii.gz').dataobj).transpose(2,1,0)
meta=json.loads(sys.argv[3]);x0,y0,z0,w,h,d=meta['box']
seg=np.zeros(hu.shape,np.uint8);seg[z0:z0+d,y0:y0+h,x0:x0+w]=np.frombuffer(gzip.decompress(open(f'pack/{case}.bin','rb').read()),np.uint8).reshape(d,h,w)
cols=np.array([[0,0,0],[230,120,90],[120,200,120],[90,160,240],[240,200,80],[200,110,220],[80,210,210],[250,150,180],[160,140,250]])
tiles=[]
for z in lvls:
    g=np.clip((hu[z]-(-110))/320*255,0,255).astype(np.uint8);rgb=np.stack([g]*3,-1).astype(float)
    s=seg[z];m=s>0;rgb[m]=rgb[m]*.5+cols[s[m]]*.5
    im=Image.fromarray(rgb.astype(np.uint8)).crop((x0-10,y0-10,x0+w+10,y0+h+10));im=im.resize((im.width*2,im.height*2))
    dr=ImageDraw.Draw(im)
    for k in range(1,9):
        yy,xx=np.nonzero(s==k)
        if len(xx)>40: dr.text(((xx.mean()-x0+10)*2,(yy.mean()-y0+10)*2),str(k),fill=(255,255,255))
    dr.text((4,4),f'z={z}',fill=(255,255,0));tiles.append(im)
W=sum(t.width for t in tiles);H=max(t.height for t in tiles);o=Image.new('RGB',(W,H));x=0
for t in tiles:o.paste(t,(x,0));x+=t.width
o.save(f'qa-{case}.png');print(o.size)
