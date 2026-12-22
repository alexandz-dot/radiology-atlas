const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const {REACH,near,score,tracker,extent}=require('../reader.js')
// 60 × 40 × 20 voxels of 1 × 1 × 2.5 mm; lesion 1 at x 10–14, lesion 2 at x 30–34, a landmark (12) beside it.
function grid(){
 const shape=[60,40,20],step=[1,60,2400],data=new Uint8Array(48000)
 const box=(l,x)=>{for(let z=8;z<=11;z++)for(let y=18;y<=22;y++)for(let i=x;i<x+5;i++)data[i+y*60+z*2400]=l}
 box(1,10);box(2,30);box(12,45)
 return {shape,step,spacing:[1,1,2.5],index:p=>p[0]+p[1]*60+p[2]*2400,value:i=>data[i]}
}
test('a mark counts for the closest outlined lesion, up to the reach',()=>{
 const v=grid()
 assert.equal(near(v,[12,20,9])[1],0);assert.equal(near(v,[20,20,9])[1],6);assert.equal(near(v,[20,20,9])[2],10)
 // Slices are 2.5 mm apart: 4 slices above the lesion is 10 mm, 5 is too far.
 assert.equal(near(v,[12,20,15])[1],REACH);assert.deepEqual(near(v,[12,20,16]),{})
 // The edge of the volume and a landmark are not lesions.
 assert.deepEqual(near(v,[0,0,0]),{});assert.deepEqual(near(v,[47,20,9]),{})
})
test('found, missed, extra and repeated marks',()=>{
 const v=grid(),r=score([[12,20,9],[55,5,2],[13,21,9],[47,20,9]],v,[1,2])
 assert.deepEqual(r,{hits:[1,0,1,0],found:[1],missed:[2],extra:[1,3],repeat:[2]})
 assert.deepEqual(score([],v,[1,2]),{hits:[],found:[],missed:[1,2],extra:[],repeat:[]})
})
test('time on screen per level, with a slab and a pause',()=>{
 const k=tracker(20);k.see(5,0,0);k.see(9,2,1000);k.stop(3000);k.see(9,0,10000);k.stop(10500)
 assert.equal(k.on(5,5),1000);assert.equal(k.on(8,11),2500);assert.equal(k.on(12,19),0);assert.equal(k.share(),6/20)
 const e=tracker(4);e.see(0,3,0);e.stop(10);assert.equal(e.share(),1)
})
test('levels of each lesion',()=>assert.deepEqual(extent(grid(),[1,2]),{1:[8,11],2:[8,11]}))
test('the neutral line of each case does not name the diagnosis',()=>{
 const dir=path.join(__dirname,'../patho')
 for(const id of fs.readdirSync(dir).filter(d=>fs.existsSync(path.join(dir,d,'case.json')))){
  const {read}=JSON.parse(fs.readFileSync(path.join(dir,id,'case.json')))
  assert.ok(read?.ro&&read.en,id)
  assert.doesNotMatch(read.ro+read.en,/cancer|limfom|lymphoma|metasta|tumo|mas[ăas]|prostat|ganglion|node|renal|kidney|hepat|liver/i,id)
 }
})
