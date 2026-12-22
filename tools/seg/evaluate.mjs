// Runs the shipped code on a NIfTI CT and writes the labels on the CT grid:
// node tools/seg/evaluate.mjs <ct.nii (int16, uncompressed)> <out.raw>
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {resample,segment,sampler,PATCH} from '../../seg/core.mjs'
const ort=createRequire(process.cwd()+'/')('onnxruntime-web')
const [ct,out]=process.argv.slice(2),b=fs.readFileSync(ct),dv=new DataView(b.buffer,b.byteOffset),i=o=>dv.getInt16(o,true),f=o=>dv.getFloat32(o,true)
const shape=[i(42),i(44),i(46)],spacing=[f(80),f(84),f(88)],n=shape[0]*shape[1]*shape[2],data=new Int16Array(b.buffer.slice(b.byteOffset+f(108),b.byteOffset+f(108)+2*n))
// Input is stored LPS with z upwards; the viewer shows z downwards.
const step=[1,shape[0],-shape[0]*shape[1]],base=shape[0]*shape[1]*(shape[2]-1)
const vol={shape,spacing,step,index:p=>base+p[0]*step[0]+p[1]*step[1]+p[2]*step[2],value:j=>data[j]}
ort.env.wasm.numThreads=1
const s=await ort.InferenceSession.create(new URL('../../seg/organs-6mm.onnx',import.meta.url).pathname,{executionProviders:['wasm']})
const t=Date.now(),r=await segment(resample(vol),async x=>(await s.run({x:new ort.Tensor('float32',x,[1,1,PATCH,PATCH,PATCH])})).y.data,(k,m)=>k||console.error(m,'patches'))
const m=sampler(r,vol),lab=new Uint8Array(n),A=shape[0]*shape[1],pl=new Uint8Array(A),t2=Date.now()
for(let z=0;z<shape[2];z++){m.plane(0,1,2,z,pl);lab.set(pl,(shape[2]-1-z)*A)}
fs.writeFileSync(out,lab);console.error('network',t2-t,'ms; per plane',(Date.now()-t2)/shape[2]|0,'ms',m.found().length,'organs')
