const test=require('node:test')
const assert=require('node:assert/strict')
const ctx={Blob}
require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../dicom.js'),'utf8'),ctx)
const {parse,check,groupKey,build,nifti}=ctx.vxDicom

// Minimal explicit VR little-endian CT slice with identifiers and an undefined-length sequence.
function slice({z,cols=16,rows=16,row=[1,0,0],col=[0,1,0],ts='1.2.840.10008.1.2.1',fill=v=>v}){
 const parts=[]
 const el=(g,e,vr,bytes)=>{
  const long=['OB','OW','SQ','UN','UT'].includes(vr),h=Buffer.alloc(long?12:8)
  h.writeUInt16LE(g,0);h.writeUInt16LE(e,2);h.write(vr,4,'latin1')
  if(long)h.writeUInt32LE(bytes.length,8);else h.writeUInt16LE(bytes.length,6)
  parts.push(h,bytes)
 }
 const str=s=>{const b=Buffer.from(s,'latin1');return b.length%2?Buffer.concat([b,Buffer.from(' ')]):b}
 const us=n=>{const b=Buffer.alloc(2);b.writeUInt16LE(n);return b}
 el(2,0x10,'UI',str(ts))
 el(8,0x60,'CS',str('CT'))
 el(0x10,0x10,'PN',str('SECRET^NAME'))
 // (0008,1032) sequence of undefined length holding one undefined-length item.
 const sq=Buffer.alloc(12);sq.writeUInt16LE(8);sq.writeUInt16LE(0x1032,2);sq.write('SQ',4,'latin1');sq.writeUInt32LE(0xffffffff,8)
 const item=Buffer.alloc(8);item.writeUInt16LE(0xfffe);item.writeUInt16LE(0xe000,2);item.writeUInt32LE(0xffffffff,4)
 const inner=Buffer.concat([Buffer.from([8,0,0x00,0x01,0x53,0x48,4,0]),Buffer.from('X123')])
 const endItem=Buffer.from([0xfe,0xff,0x0d,0xe0,0,0,0,0]),endSeq=Buffer.from([0xfe,0xff,0xdd,0xe0,0,0,0,0])
 parts.push(sq,item,inner,endItem,endSeq)
 el(0x20,0x0e,'UI',str('1.2.3'))
 el(0x20,0x32,'DS',str('0\\0\\'+z))
 el(0x20,0x37,'DS',str([...row,...col].join('\\')))
 el(0x28,2,'US',us(1));el(0x28,4,'CS',str('MONOCHROME2'));el(0x28,0x10,'US',us(rows));el(0x28,0x11,'US',us(cols))
 el(0x28,0x30,'DS',str('2\\1'));el(0x28,0x100,'US',us(16));el(0x28,0x101,'US',us(16));el(0x28,0x103,'US',us(0))
 el(0x28,0x1052,'DS',str('-1024'));el(0x28,0x1053,'DS',str('1'))
 const px=Buffer.alloc(cols*rows*2)
 for(let i=0;i<cols*rows;i++)px.writeUInt16LE(fill(1024+i+100*z),i*2)
 if(ts.startsWith('1.2.840.10008.1.2.4')){
  const h=Buffer.alloc(12);h.writeUInt16LE(0x7fe0);h.writeUInt16LE(0x10,2);h.write('OB',4,'latin1');h.writeUInt32LE(0xffffffff,8);parts.push(h)
 }else el(0x7fe0,0x10,'OW',px)
 const b=Buffer.concat([Buffer.alloc(128),Buffer.from('DICM'),...parts])
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
}
const series=opts=>[0,-3,-6,-9].map(z=>{const buffer=slice({z,...opts}),header=parse(buffer);return {header,buffer}})

test('Reads geometry and steps over identifiers and sequences',()=>{
 const h=parse(slice({z:0}))
 assert.equal(h.modality,'CT');assert.equal(check(h),'')
 assert.deepEqual([...h.spacing],[2,1]);assert.equal(h.rows,16);assert.equal(h.cols,16)
 assert.ok(!JSON.stringify(h).includes('SECRET'))
 assert.equal(groupKey(h),groupKey(parse(slice({z:-3}))))
})
test('Rejects lossy JPEG pixel data',()=>{
 assert.throws(()=>parse(slice({z:0,ts:'1.2.840.10008.1.2.4.50'})),e=>e.code==='compressed')
})
test('Display order: left, posterior, inferior, with HU applied',()=>{
 const v=build(series({}))
 assert.deepEqual([...v.shape],[16,16,4]);assert.deepEqual([...v.spacing],[1,2,3])
 // z=0 is the most superior slice and becomes display slice 0; first pixel HU = 0+100*0.
 assert.equal(v.value(v.index([0,0,0])),0)
 assert.equal(v.value(v.index([1,2,0])),33)
 assert.equal(v.value(v.index([0,0,3])),-900)
 // A mirrored row direction keeps the same anatomy in display space.
 const m=build(series({row:[-1,0,0]}))
 assert.equal(m.value(m.index([15,0,0])),0)
})
test('Missing slice is reported',()=>{
 const s=series({});s.splice(1,1)
 assert.throws(()=>build(s),e=>e.code==='gaps')
})
test('NIfTI export has an axis-aligned sform and no header text',async()=>{
 const v=build(series({}))
 const buf=Buffer.from(await nifti(v).arrayBuffer())
 assert.equal(buf.readInt32LE(0),348);assert.equal(buf.readInt16LE(254),1)
 assert.equal(buf.length,352+16*16*4*2)
 assert.deepEqual([0,1,2].map(r=>buf.readFloatLE(280+r*16+r*4)),[-1,-2,3])
 assert.ok(!buf.toString('latin1').includes('SECRET'))
})

// Small JPEG lossless encoder (fixed 5-bit codes for the 17 categories) to exercise the decoder.
function encode(img,rows,cols,{predictor=1,pt=0,restart=0,precision=16}={}){
 const out=[0xff,0xd8]
 const seg=(m,body)=>out.push(0xff,m,(body.length+2)>>8,(body.length+2)&255,...body)
 seg(0xc4,[0x00,0,0,0,0,17,0,0,0,0,0,0,0,0,0,0,0,...Array.from({length:17},(_,i)=>i)])
 seg(0xc3,[precision,rows>>8,rows&255,cols>>8,cols&255,1,1,0x11,0])
 if(restart)seg(0xdd,[restart>>8,restart&255])
 seg(0xda,[1,1,0x00,predictor,0,pt])
 let acc=0,n=0,rst=0
 const put=(v,k)=>{for(let b=k-1;b>=0;b--){acc=acc<<1|(v>>b&1);if(++n===8){out.push(acc);if(acc===0xff)out.push(0);acc=0;n=0}}}
 const flush=()=>{if(n)put((1<<(8-n))-1,8-n)}
 const s=img.map(v=>v>>pt),init=1<<(precision-pt-1)
 let left=restart||Infinity,fresh=true,firstRow=-1
 for(let y=0,i=0;y<rows;y++)for(let x=0;x<cols;x++,i++){
  if(left===0){flush();out.push(0xff,0xd0+(rst++&7));left=restart;fresh=true}
  left--
  let p
  if(fresh){p=init;fresh=false;firstRow=y}
  else if(y===firstRow)p=s[i-1]
  else if(x===0)p=s[i-cols]
  else{const a=s[i-1],b=s[i-cols],c=s[i-cols-1];p=[0,a,b,c,a+b-c,a+(b-c>>1),b+(a-c>>1),a+b>>1][predictor]}
  let d=(s[i]-p)&0xffff;if(d>=32768)d-=65536
  if(d===-32768){put(16,5);continue}
  const cat=d===0?0:32-Math.clz32(Math.abs(d))
  put(cat,5);if(cat)put(d>0?d:d+(1<<cat)-1,cat)
 }
 flush();out.push(0xff,0xd9)
 return Uint8Array.from(out)
}
test('JPEG lossless: all predictors, point transform and restart intervals',()=>{
 const rows=9,cols=11,img=Array.from({length:rows*cols},(_,i)=>(i*2654435761>>>7)&0xfffe)
 for(let predictor=1;predictor<=7;predictor++)for(const restart of [0,5,cols])for(const pt of [0,1]){
  const got=ctx.vxDicom.jpegLossless(encode(img,rows,cols,{predictor,pt,restart}),rows,cols)
  assert.deepEqual(Array.from(got),img.map(v=>v>>pt<<pt),'predictor '+predictor+' restart '+restart+' pt '+pt)
 }
})
