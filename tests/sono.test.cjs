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
test('high frequency fades with depth',()=>{
 const s=new Scanner(phantom()),deep=f=>{s.scan(pose,150,0,f);return mean(s,150,.3,.7,120,140)};assert.ok(deep(6)<deep(2.5)*.6)
})
test('marker directions: 0 is the head, 90 the patient’s right; the image is the same every time',()=>{
 const a=frame(pose),b=frame({...pose,turn:90}),near=(v,w)=>v.forEach((x,i)=>assert.ok(Math.abs(x-w[i])<1e-9,v.join()))
 near(a.u,[0,0,-1]);near(a.d,[0,1,0]);near(b.u,[-1,0,0])
 const s=new Scanner(phantom());s.scan(pose,120);const one=createHash('md5').update(s.out).digest('hex');s.scan(b&&{...pose,turn:90},120);s.scan(pose,120);assert.equal(createHash('md5').update(s.out).digest('hex'),one)
})
const centre={rightkidney:2,gallbladder:4,portal:64,epigastric:7,aorta:52,spleen:1,leftkidney:3,bladder:21}
const info=JSON.parse(fs.readFileSync(path.join(dir,'abdomen.json'),'utf8')),raw=n=>zlib.gunzipSync(fs.readFileSync(path.join(dir,'abdomen-'+n+'.bin')))
test('data files match their hashes and the volume size',()=>{
 const n=info.size.reduce((a,b)=>a*b)
 for(const k of ['tissue','ids','ct','mesh']){const b=raw(k);assert.equal(createHash('sha256').update(b).digest('hex'),info.hash[k],k);if(k!=='mesh')assert.equal(b.length,n,k)}
})
test('every window shows its structures, near the middle and free of shadow',()=>{
 const vol={tissue:new Uint8Array(raw('tissue')),ids:new Uint8Array(raw('ids')),size:info.size,mm:info.mm},s=new Scanner(vol)
 const want={rightkidney:[2,5],gallbladder:[4,5],portal:[64,5],epigastric:[7,64],aorta:[52],spleen:[1],leftkidney:[3],bladder:[21],bladderlong:[21]}
 assert.deepEqual(Object.keys(info.windows).sort(),Object.keys(want).sort())
 for(const [k,ids] of Object.entries(want)){
  const w=info.windows[k],{contact}=s.scan(w,w.depth),seen=s.seen();assert.ok(contact>.95,k+' contact '+contact)
  for(const i of ids)assert.ok(seen.get(i)?.share>.004,k+' shows '+i+': '+seen.get(i)?.share)
  assert.ok(Math.abs(seen.get(ids[0]).l/s.lines-.5)<.2,k+' is centred')
 }
})
test('every task and window of the page exists in the data',()=>{
 const js=fs.readFileSync(path.join(dir,'..','eco.js'),'utf8'),names=new Set(info.names.map(n=>n[0]))
 const tasks=[...js.match(/const TASKS=(.*)/)[1].matchAll(/\[(\d+),'(\w+)'/g)];assert.equal(tasks.length,8)
 for(const [,id,k] of tasks){assert.ok(names.has(+id));assert.ok(info.windows[k])}
 // “Show me” must end in a found structure: the window centres the structure the task asks for
 assert.deepEqual(tasks.map(q=>centre[q[2]]),tasks.map(q=>+q[1]))
 for(const [,k] of js.matchAll(/^ \['(\w+)',t\(/gm))assert.ok(info.windows[k],k)
 for(const n of info.names){assert.ok(n[1]&&n[2]);assert.match(n[3],/^#[0-9a-f]{6}$/)}
})
