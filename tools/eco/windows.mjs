// Finds the probe position of each standard window and writes it to eco/<region>.json.
// node tools/eco/windows.mjs abdomen|neck|pelvism|pelvisf [window…]      each window starts from the textbook position below and looks around it for the
// view with the wanted structures large, centred and free of rib or gas shadow. A radiologist still has to approve the result.
import {createRequire} from 'node:module'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
const {Scanner,skin}=createRequire(import.meta.url)('../../sono.js'),dir=new URL('../../eco/',import.meta.url)
const [region,...only]=process.argv.slice(2);if(!['abdomen','neck','pelvism','pelvisf'].includes(region))throw Error('Name the region: abdomen, neck, pelvism or pelvisf')
const info=JSON.parse(fs.readFileSync(new URL(region+'.json',dir))),bin=n=>new Uint8Array(gunzipSync(fs.readFileSync(new URL(region+'-'+n+'.bin',dir))))
const vol={tissue:bin('tissue'),ids:bin('ids'),size:info.size,mm:info.mm,probe:info.probe,settle:info.settle},S=new Scanner(vol,96,220),[w,h]=info.size
const sum={};vol.ids.forEach((i,q)=>{if(!i)return;const c=sum[i]||=[0,0,0,0];c[0]+=q%w;c[1]+=(q/w|0)%h;c[2]+=q/(w*h)|0;c[3]++})
const c=(...ids)=>[0,1,2].map(k=>ids.reduce((a,i)=>a+sum[i][k]/sum[i][3],0)/ids.length*info.mm)
// aim point, direction from it to the skin, marker turns to try, tilts, depth, structures with weights (the first named must be centred), how strictly shadow counts,
// angles around the body and rocking angles, when they should not be the usual ones, how much of the beam must still arrive (when not everything visible counts)
const vessels=region.startsWith('pelvis')&&{iliac:[c(170),[-.4,-1,0],[90],[-10,0,10],100,{170:2,172:1}],groin:[c(174,176),[0,-1,0],[90],[-15,0,15],80,{174:1,176:1.4}]}
const PLANS={abdomen:()=>({
 rightkidney:[c(2),[-1,-.1,0],[0,15,30,45],[-15,0,15],150,{2:1,5:.6}],
 gallbladder:[c(4),[-.3,-1,.1],[-20,0,20,40],[-20,0,20],130,{4:1,5:.4}],
 portal:[c(64),[-.35,-1,.15],[30,50,70,90],[-20,0,20],140,{64:1,5:.3,63:.3}],
 epigastric:[c(7),[0,-1,0],[80,90,100],[-15,0,15],120,{7:1,64:.5,52:.5}],
 aorta:[[...c(52).slice(0,2),c(31)[2]-12],[0,-1,0],[-10,0,10],[-10,0,10],140,{52:1},12],
 spleen:[c(1),[1,.45,0],[0,-15,-30,-45],[-20,0,20],130,{1:1,3:.1}],
 leftkidney:[c(3),[1,.3,0],[0,-15,-30],[-20,0,20],140,{3:1,1:.3}],
 bladder:[c(21),[0,-1,-.15],[90],[-20,-10,0,10],120,{21:1}],
 bladderlong:[c(21),[0,-1,-.15],[0],[-10,0,10],120,{21:1}]
}),neck:()=>({
 trachea:[[...c(16).slice(0,2),c(17,120)[2]],[0,-1,0],[90],[-10,0,10],35,{16:1,17:.6,120:.6},.1],
 rightthyroid:[c(17),[-.25,-1,0],[90],[-10,0,10],40,{17:1,57:.8,127:.6},.5],
 leftthyroid:[c(120),[.25,-1,0],[90],[-10,0,10],40,{120:1,58:.8,128:.6,15:.8},.5],
 thyroidlong:[c(17),[-.35,-1,0],[-20,-10,0,10,20],[-20,-10,0,10,20],40,{17:1},1],
 carotid:[[...c(57,127).slice(0,2),c(57)[2]-28],[-.7,-1,0],[90],[-10,0,10],40,{57:1.4,127:.7,17:-1},1],
 carotidlong:[[...c(57).slice(0,2),c(57)[2]-22],[-.7,-1,0],[-30,-20,-10,0,10,20,30],[-20,-10,0,10,20],40,{57:1},1],
 submandibular:[c(129),[-.4,-.8,.5],[60,75,90,105,120],[-20,0,20],40,{129:1},1]
}),pelvism:()=>({
 bladder:[c(21),[0,-1,-.1],[90],[-10,0,10],150,{21:1},1.5,[0],[0]],
 bladderlong:[c(21),[0,-1,-.1],[0],[0],150,{21:1},1.5,[0]],
 prostate:[c(22),[0,-1,-.4],[90],[-30,-20,-10,0,10,20,30],175,{22:2,21:.3},1.5,[0],[0]],
 prostatelong:[c(22),[0,-1,-.4],[0],[0],175,{22:2,21:.3},1.5,[0]],
 vesicles:[c(160,166),[0,-1,-.27],[90],[-20,-10,0,10,20],170,{160:1,166:1,21:.2},1.5,[0],[0]],...vessels
}),pelvisf:()=>({
 uteruslong:[c(167),[0,-1,.75],[0],[-3,0,3],145,{162:1,167:4,21:.2},.5,[-3,0,3],[2,4,6],.05],
 uterus:[c(167),[0,-1,.9],[90],[-45,-36,-24,-12,0,12,24,36,45],140,{162:1,167:2,21:.6},1.5,[-6,0,6],[0]],
 vagina:[c(163),[0,-1,-.4],[90],[-30,-15,0,15,30],150,{163:1,21:.2},1.5,[0],[0]],
 ovary:[c(164,165),[.3,-1,.3],[60,75,90,105,120],[-30,-15,0,15,30],140,{164:1.5,165:1,21:.2}],
 bladder:[c(21),[0,-1,-.1],[90],[-10,0,10],140,{21:1},1.5,[0],[0]],...vessels
})},PLAN=PLANS[region]()
const FIRST={rightkidney:2,gallbladder:4,portal:64,epigastric:7,aorta:52,spleen:1,leftkidney:3,bladder:21,bladderlong:21,trachea:16,rightthyroid:17,leftthyroid:120,thyroidlong:17,carotid:57,carotidlong:57,submandibular:129,prostate:22,prostatelong:22,vesicles:160,iliac:170,groin:176,uteruslong:162,uterus:162,vagina:163,ovary:164}
const neck=region==='neck',ANGLES=neck?[-30,-20,-10,0,10,20,30]:[-24,-12,0,12,24],SLIDES=neck?[-16,-8,0,8,16]:[-30,-15,0,15,30],ROCKS=neck?[-10,0,10]:[-24,-12,0,12,24]
const r=x=>Math.round(x*100)/100,out={}
for(const [k,[aim,dir,turns,tilts,depth,want,strict=1.5,angles=k==='aorta'?[-36,-24,-12,0,12,24]:ANGLES,rocks=ROCKS,clear=0]] of Object.entries(PLAN)){
 if(only.length&&!only.includes(k))continue
 let best=null;const first=FIRST[k]
 for(const a of angles)for(const z of SLIDES){
  const q=a*Math.PI/180,p=skin(vol,[aim[0],aim[1],aim[2]+z],[dir[0]*Math.cos(q)-dir[1]*Math.sin(q),dir[0]*Math.sin(q)+dir[1]*Math.cos(q),dir[2]])
  for(const turn of turns)for(const tilt of tilts)for(const rock of rocks){
   const pose={...p,turn,tilt,rock},{contact}=S.scan(pose,depth),seen=S.seen();if(contact<(neck?.92:.97))continue
   let score=0;for(const [i,f] of Object.entries(want)){const s=seen.get(+i);if(s&&clear){let n=0;for(let o=0;o<S.lab.length;o++)if(S.lab[o]===+i&&S.see[o]>clear)n++;s.share=n/S.lab.length}if(s)score+=f*Math.sqrt(Math.min(s.share,.2))*(1-(+i===first?2:1)*Math.abs(s.l/S.lines-.5))}
   let dark=0,n=0;for(let l=16;l<80;l+=2)for(let i=10;i<200;i+=6){n++;if(S.see[l*S.samples+i]<.006)dark++}
   score*=(1-dark/n)**strict;if(!best||score>best.score)best={score,pose}
  }
 }
 const p=best.pose;out[k]={point:p.point.map(r),normal:p.normal.map(r),turn:p.turn,tilt:p.tilt,rock:p.rock,depth};console.log(k,r(best.score),JSON.stringify(out[k]))
}
if(only.length)console.log('Only shown. Run without window names to save.')
else{Object.assign(info.windows,out);fs.writeFileSync(new URL(region+'.json',dir),JSON.stringify(info)+'\n')}
