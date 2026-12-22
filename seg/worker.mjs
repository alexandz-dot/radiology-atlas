// Downloads the model once (checked by SHA-256, then cached) and runs it on this device.
import * as ort from './ort.wasm.bundle.min.mjs'
import {segment,PATCH} from './core.mjs?v=1'
const FILES={model:['organs-6mm.onnx','da261e5edf341bb9cefe832e0be7534c0190100348780ed71371d1a37bb1a35d',33132710],wasm:['ort-wasm-simd-threaded.wasm','4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d',14848852]}
const total=FILES.model[2]+FILES.wasm[2];let got=0
async function file([name,hash,size]){
 const r=await fetch(new URL(name+'?h='+hash.slice(0,16),import.meta.url),{credentials:'omit'})
 if(!r.ok)throw Error('HTTP '+r.status)
 const out=new Uint8Array(size),reader=r.body.getReader();let n=0
 for(;;){const {done,value}=await reader.read();if(done)break;if(n+value.length>size)throw Error('size');out.set(value,n);n+=value.length;got+=value.length;postMessage({step:'load',part:got/total})}
 const sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',out)),x=>x.toString(16).padStart(2,'0')).join('')
 if(n!==size||sum!==hash)throw Error('hash')
 return out
}
onmessage=async({data:grid})=>{
 try{
  const [model,wasm]=await Promise.all([file(FILES.model),file(FILES.wasm)])
  // GitHub Pages is not cross-origin isolated, so there is one thread.
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=wasm.buffer
  postMessage({step:'start'})
  const session=await ort.InferenceSession.create(model,{executionProviders:['wasm']})
  const result=await segment(grid,async x=>(await session.run({x:new ort.Tensor('float32',x,[1,1,PATCH,PATCH,PATCH])})).y.data,(k,n)=>postMessage({step:'run',k,n}))
  postMessage({step:'done',result},[result.logits.buffer])
 }catch(e){postMessage({step:'error',text:String(e?.message||e)})}
}
