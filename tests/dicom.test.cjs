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
test('Rejects compressed pixel data',()=>{
 assert.throws(()=>parse(slice({z:0,ts:'1.2.840.10008.1.2.4.70'})),e=>e.code==='compressed')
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
