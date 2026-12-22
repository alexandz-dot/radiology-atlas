const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const dir=path.join(__dirname,'..','seg')
// 120 × 96 × 60 voxels, 2 × 2 × 4 mm: body with a bright block to the patient's left, front and top.
function phantom(){
 const shape=[120,96,60],spacing=[2,2,4],step=[1,120,120*96],data=new Int16Array(120*96*60).fill(-1000),index=p=>p[0]+p[1]*120+p[2]*11520
 for(let z=2;z<58;z++)for(let y=8;y<88;y++)for(let x=8;x<112;x++)data[index([x,y,z])]=x>=75&&x<99&&y<36&&y>=12&&z>=6&&z<24?200:40
 return {shape,spacing,step,index,value:j=>data[j]}
}
test('organ model: orientation, stitching and display position',async()=>{
 const m=await import('../seg/core.mjs'),vol=phantom(),grid=m.resample(vol),[D,H,W]=grid.dims
 assert.deepEqual(grid.dims,[40,32,40])
 const at=(z,y,x)=>grid.data[(z*H+y)*W+x]
 // model order: z up, y to the front, x to the right → the block is high in z and y, low in x
 assert.ok(at(30,24,10)>150);assert.ok(at(9,24,10)<60);assert.ok(at(30,7,10)<60);assert.ok(at(30,24,30)<60)
 const norm=v=>(v-m.NORM.mean)/m.NORM.std,P=m.PATCH
 const run=async x=>{const o=new Float32Array(118*P**3);for(let i=0;i<P**3;i++){o[(x[i]>norm(120)?5:0)*P**3+i]=5}return o}
 const r=await m.segment(grid,run),s=m.sampler(r,vol),f=s.found()
 assert.equal(f.length,1);assert.equal(m.GROUPS[f[0].group-1].key,'liver')
 f[0].center.forEach((c,a)=>assert.ok(Math.abs(c-[86.5,23.5,14.5][a])<=3,String(f[0].center)))
 const pl=s.plane(0,1,2,14,new Int16Array(120*96));assert.equal(pl[24*120+87],1);assert.equal(pl[24*120+30],0);assert.equal(pl[70*120+87],0)
 const cor=s.plane(0,2,1,24,new Int16Array(120*60));assert.equal(cor[14*120+87],1);assert.equal(cor[45*120+87],0)
})
test('organ model: long volumes are covered by overlapping passes',async()=>{
 const m=await import('../seg/core.mjs'),dims=[150,40,70],data=new Float32Array(150*40*70).fill(40),p=m.plan({data,dims})
 assert.deepEqual(p.map(x=>x[0]),[0,43,86]);assert.ok(p.every(x=>x[2]===-3||x[2]===3))
})
test('organ model files match the hashes the worker checks',()=>{
 const w=fs.readFileSync(path.join(dir,'worker.mjs'),'utf8'),all=[...w.matchAll(/'([\w.-]+)','([0-9a-f]{64})',(\d+)/g)];assert.equal(all.length,2)
 for(const [,f,h,n] of all){const b=fs.readFileSync(path.join(dir,f));assert.equal(b.length,+n);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),h)}
})
