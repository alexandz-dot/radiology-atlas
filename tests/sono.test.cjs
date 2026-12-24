// The simulated ultrasound: physics on a made-up body, then the real data of the Ultrasound page.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),{createHash}=require('node:crypto')
const {Scanner,skin,frame,TISSUES}=require('../sono.js'),K=Object.fromEntries(TISSUES.map((n,i)=>[n,i])),dir=path.join(__dirname,'..','eco')
// A liver block, 180 mm wide, front skin at y=20 mm. paint(x,y,z) in mm may return another tissue.
function phantom(paint=()=>0){
 const w=80,h=80,d=80,mm=2.5,tissue=new Uint8Array(w*h*d),ids=new Uint8Array(w*h*d)
 for(let z=0,q=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++,q++){if(x<4||x>75||y<8||y>75)continue;const p=paint(x*mm,y*mm,z*mm);tissue[q]=p||K.liver;ids[q]=p||99}
 return {tissue,ids,size:[w,h,d],mm}
}
const pose={point:[100,20,100],normal:[0,-1,0],turn:0,tilt:0,rock:0}
// mean grey over lines a–b (0–1 across the image) and depths c–d in mm
const mean=(s,depth,a,b,c,d)=>{let n=0,v=0;for(let l=Math.round(a*(s.lines-1));l<=b*(s.lines-1);l++)for(let i=Math.round(c/depth*s.samples);i<d/depth*s.samples;i++){v+=s.out[l*s.samples+i];n++}return v/n}
test('bone casts a shadow, fluid is black and brightens what lies behind it',()=>{
 const s=new Scanner(phantom((x,y,z)=>y>50&&y<58&&z>112&&z<125?K.bone:(x-100)**2+(y-70)**2+(z-78)**2<15**2?K.fluid:0));s.scan(pose,120)
 const liver=mean(s,120,.45,.52,70,100)
 assert.ok(liver>40,'liver '+liver)
 // marker to the head: the head side (small z) is on the left of the image
 assert.ok(mean(s,120,.2,.28,45,55)<liver*.4,'fluid');assert.ok(mean(s,120,.2,.26,75,95)>liver*1.12,'enhancement')
 assert.ok(mean(s,120,.71,.76,60,100)<liver*.35,'shadow')
})
test('gas hides what is behind it and no contact gives no image',()=>{
 const s=new Scanner(phantom((x,y,z)=>y>60&&y<90?K.gas:y>120&&y<140?7:0));s.scan(pose,150);assert.equal(s.seen().has(7),false)
 const {contact}=s.scan({...pose,point:[100,-30,100]},150);assert.equal(contact,0);assert.ok(mean(s,150,0,1,40,150)<3)
})
test('lines that miss the skin stay empty and do not move the others',()=>{
 // a deep layer must stay at its depth, however many lines at the side have no skin in front of them
 const s=new Scanner(phantom((x,y)=>y>80&&y<90?7:0)),mid=s.lines/2|0,layer=x=>{const {contact}=s.scan({...pose,point:[x,20,100],turn:90},120);return [contact,s.lab.slice(mid*s.samples,(mid+1)*s.samples).indexOf(7)]}
 const [all,deep]=layer(100),[some,same]=layer(14);assert.equal(all,1);assert.ok(some>.3&&some<.9,'contact '+some);assert.ok(deep>100&&Math.abs(same-deep)<4,same+' '+deep)
 let last=0;for(let l=0;l<s.lines;l++)last=Math.max(last,s.out[(l+1)*s.samples-1]);assert.ok(last<200,'no bright edge at the bottom: '+last)
})
test('settle takes back most of the brightening behind fluid',()=>{
 const v=phantom((x,y)=>y>40&&y<90?K.fluid:0),deep=k=>{const s=new Scanner({...v,settle:k});s.scan(pose,140);return mean(s,140,.35,.65,90,115)},off=deep(0),on=deep(.9);assert.ok(on<off*.85,on+' '+off);assert.ok(on>40)
})
test('high frequency fades with depth',()=>{
 const s=new Scanner(phantom()),deep=f=>{s.scan(pose,150,0,f);return mean(s,150,.3,.7,120,140)};assert.ok(deep(6)<deep(2.5)*.6)
})
test('marker directions: 0 is the head, 90 the patient’s right; the image is the same every time',()=>{
 const a=frame(pose),b=frame({...pose,turn:90}),near=(v,w)=>v.forEach((x,i)=>assert.ok(Math.abs(x-w[i])<1e-9,v.join()))
 near(a.u,[0,0,-1]);near(a.d,[0,1,0]);near(b.u,[-1,0,0])
 const s=new Scanner(phantom());s.scan(pose,120);const one=createHash('md5').update(s.out).digest('hex');s.scan(b&&{...pose,turn:90},120);s.scan(pose,120);assert.equal(createHash('md5').update(s.out).digest('hex'),one)
})
test('the linear probe keeps its width, resolves small vessels and is darker in muscle than in thyroid',()=>{
 // a tube of blood, 6 mm wide, along z at 15 mm depth, inside thyroid on one side and muscle on the other
 const w=100,h=100,d=60,mm=.8,tissue=new Uint8Array(w*h*d),ids=new Uint8Array(w*h*d)
 for(let z=0,q=0;z<d;z++)for(let y=0;y<h;y++)for(let x=0;x<w;x++,q++)if(y>9){const X=x*mm,Y=y*mm,v=(X-40)**2+(Y-23)**2<9;tissue[q]=v?K.blood:X<40?K.thyroid:K.muscle;ids[q]=v?1:X<40?2:3}
 const s=new Scanner({tissue,ids,size:[w,h,d],mm,probe:'linear'}),p={point:[40,8,24],normal:[0,-1,0],turn:90,tilt:0,rock:0},{g,contact}=s.scan(p,40,0,10)
 assert.ok(contact>.95);assert.ok(Math.abs(2*(g.R+20)*Math.sin(g.half)-38)<.6)
 const left=mean(s,40,.1,.35,12,30),right=mean(s,40,.65,.9,12,30),tube=mean(s,40,.48,.52,10,12);assert.ok(left>right*1.4,left+' '+right);assert.ok(tube<right*.6,'vessel '+tube)
})
const regions=require('../eco-regions.js')((ro,en)=>ro),english=require('../eco-regions.js')((ro,en)=>en)
// want: structures that each window shows; the first one is centred
const WANT={abdomen:{rightkidney:[2,5],gallbladder:[4,5],portal:[64,5],epigastric:[7,64],aorta:[52],spleen:[1],leftkidney:[3],bladder:[21],bladderlong:[21]},
 neck:{trachea:[16,17,120],rightthyroid:[17,57,127],leftthyroid:[120,58,128],thyroidlong:[17],carotid:[57,127],carotidlong:[57],submandibular:[129]},
 pelvism:{bladder:[21],bladderlong:[21,22],prostate:[22,21,161],prostatelong:[22,21],vesicles:[160,166,21,161],iliac:[170,172],groin:[176,174]},
 pelvisf:{uteruslong:[162,167,21,163],uterus:[162,167,21,164],vagina:[163,21,161],ovary:[164,165,162,21,172],bladder:[21,162],iliac:[170,172],groin:[176,174]}}
for(const [region,want] of Object.entries(WANT)){
 const info=JSON.parse(fs.readFileSync(path.join(dir,region+'.json'),'utf8')),raw=n=>zlib.gunzipSync(fs.readFileSync(path.join(dir,region+'-'+n+'.bin')))
 test(region+': data files match their hashes and the volume size',()=>{
  const n=info.size.reduce((a,b)=>a*b)
  for(const k of ['tissue','ids','ct','mesh']){const b=raw(k);assert.equal(createHash('sha256').update(b).digest('hex'),info.hash[k],k);if(k!=='mesh')assert.equal(b.length,n,k)}
 })
 test(region+': every window shows its structures, near the middle and free of shadow',()=>{
  const s=new Scanner({tissue:new Uint8Array(raw('tissue')),ids:new Uint8Array(raw('ids')),size:info.size,mm:info.mm,probe:info.probe,settle:info.settle}),{base}=regions[region]
  assert.deepEqual(Object.keys(info.windows).sort(),Object.keys(want).sort())
  for(const [k,ids] of Object.entries(want)){
   const w=info.windows[k],{contact}=s.scan(w,w.depth,0,base.mhz),seen=s.seen();assert.ok(contact>.9,k+' contact '+contact)
   for(const i of ids)assert.ok(seen.get(i)?.share>.004,k+' shows '+i+': '+seen.get(i)?.share)
   assert.ok(Math.abs(seen.get(ids[0]).l/s.lines-.5)<.2,k+' is centred')
  }
 })
 test(region+': every task and window of the page exists in the data, in both languages',()=>{
  const {windows,tasks}=regions[region],names=new Set(info.names.map(n=>n[0]));assert.ok(tasks.length>4)
  assert.deepEqual(windows.map(w=>w[0]),Object.keys(want).sort((a,b)=>windows.findIndex(w=>w[0]===a)-windows.findIndex(w=>w[0]===b)))
  for(const w of [...windows,...english[region].windows])for(const x of w)assert.ok(x,w[0])
  // “Show me” must end in a found structure: the window centres the structure the task asks for
  for(const [id,k,name] of tasks){assert.ok(names.has(id)&&name);assert.equal(want[k][0],id,k)}
  for(const n of info.names){assert.ok(n[1]&&n[2]);assert.match(n[3],/^#[0-9a-f]{6}$/)}
 })
}
