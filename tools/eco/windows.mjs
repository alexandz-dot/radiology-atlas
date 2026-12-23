// Finds the probe position of each standard window and writes it to eco/abdomen.json.
// node tools/eco/windows.mjs [window…]      each window starts from the textbook position below and looks around it for the
// view with the wanted structures large, centred and free of rib or gas shadow. A radiologist still has to approve the result.
import {createRequire} from 'node:module'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
const {Scanner,skin}=createRequire(import.meta.url)('../../sono.js'),dir=new URL('../../eco/',import.meta.url)
const info=JSON.parse(fs.readFileSync(new URL('abdomen.json',dir))),bin=n=>new Uint8Array(gunzipSync(fs.readFileSync(new URL('abdomen-'+n+'.bin',dir))))
const vol={tissue:bin('tissue'),ids:bin('ids'),size:info.size,mm:info.mm},S=new Scanner(vol,96,220),[w,h]=info.size
const sum={};vol.ids.forEach((i,q)=>{if(!i)return;const c=sum[i]||=[0,0,0,0];c[0]+=q%w;c[1]+=(q/w|0)%h;c[2]+=q/(w*h)|0;c[3]++})
const c=(...ids)=>[0,1,2].map(k=>ids.reduce((a,i)=>a+sum[i][k]/sum[i][3],0)/ids.length*info.mm)
// aim point, direction from it to the skin, marker turns to try, tilts, depth, structures with weights, slides along the body (mm)
const PLAN={
 rightkidney:[c(2),[-1,-.1,0],[0,15,30,45],[-15,0,15],150,{2:1,5:.6}],
 gallbladder:[c(4),[-.3,-1,.1],[-20,0,20,40],[-20,0,20],130,{4:1,5:.4}],
 portal:[c(64),[-.35,-1,.15],[30,50,70,90],[-20,0,20],140,{64:1,5:.3,63:.3}],
 epigastric:[c(7),[0,-1,0],[80,90,100],[-15,0,15],120,{7:1,64:.5,52:.5}],
 aorta:[[...c(52).slice(0,2),c(31)[2]-12],[0,-1,0],[-10,0,10],[-10,0,10],140,{52:1},12],
 spleen:[c(1),[1,.45,0],[0,-15,-30,-45],[-20,0,20],130,{1:1,3:.1}],
 leftkidney:[c(3),[1,.3,0],[0,-15,-30],[-20,0,20],140,{3:1,1:.3}],
 bladder:[c(21),[0,-1,-.15],[90],[-20,-10,0,10],120,{21:1}],
 bladderlong:[c(21),[0,-1,-.15],[0],[-10,0,10],120,{21:1}]
}
const only=process.argv.slice(2).filter(a=>a!=='--merge'),r=x=>Math.round(x*100)/100,out={}
for(const [k,[aim,dir,turns,tilts,depth,want,strict=1.5]] of Object.entries(PLAN)){
 if(only.length&&!only.includes(k))continue
 let best=null;const first=[2,4,64,7,52,1,3,21][['rightkidney','gallbladder','portal','epigastric','aorta','spleen','leftkidney','bladder'].indexOf(k==='bladderlong'?'bladder':k)]
 for(const a of (k==='aorta'?[-36,-24,-12,0,12,24]:[-24,-12,0,12,24]))for(const z of [-30,-15,0,15,30]){
  const q=a*Math.PI/180,p=skin(vol,[aim[0],aim[1],aim[2]+z],[dir[0]*Math.cos(q)-dir[1]*Math.sin(q),dir[0]*Math.sin(q)+dir[1]*Math.cos(q),dir[2]])
  for(const turn of turns)for(const tilt of tilts)for(const rock of [-24,-12,0,12,24]){
   const pose={...p,turn,tilt,rock},{contact}=S.scan(pose,depth),seen=S.seen();if(contact<.97)continue
   let score=0;for(const [i,f] of Object.entries(want)){const s=seen.get(+i);if(s)score+=f*Math.sqrt(Math.min(s.share,.2))*(1-(+i===first?2:1)*Math.abs(s.l/S.lines-.5))}
   let dark=0,n=0;for(let l=16;l<80;l+=2)for(let i=10;i<200;i+=6){n++;if(S.see[l*S.samples+i]<.006)dark++}
   score*=(1-dark/n)**strict;if(!best||score>best.score)best={score,pose}
  }
 }
 const p=best.pose;out[k]={point:p.point.map(r),normal:p.normal.map(r),turn:p.turn,tilt:p.tilt,rock:p.rock,depth};console.log(k,r(best.score),JSON.stringify(out[k]))
}
fs.mkdirSync('/tmp/eco-windows',{recursive:true});if(only.length)fs.writeFileSync('/tmp/eco-windows/'+only[0]+'.json',JSON.stringify(out))
else{Object.assign(info.windows,out);fs.writeFileSync(new URL('abdomen.json',dir),JSON.stringify(info)+'\n')}
