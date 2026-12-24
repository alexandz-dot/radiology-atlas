'use strict'
// Voxira · simulated B-mode ultrasound from a labelled CT volume. No DOM here, so Node can test it (tests/sono.test.cjs).
// Each scan line marches through the body: tissue scatters (speckle), interfaces reflect, everything behind them
// receives what is left. Shadow, enhancement and gas reverberation follow from that; none is drawn by hand.
const vxSono=(()=>{
// Two probes. The linear one, for shallow structures, is drawn as a very large circle: 38 mm wide and flat to 0.1 mm.
// push: how far it is pressed into the skin (mm); grain, texture: points per mm of the speckle and of the coarser tissue pattern;
// width: beam width at the focus (mm at 1 MHz); field: depth of focus (mm); fade: how fast echoes behind gas die out;
// echo: backscatter (dB) that replaces the general value, because muscle and fat look darker at high frequency.
const PROBES={convex:{radius:50,half:31*Math.PI/180,push:6,grain:2.3,texture:.45,fibre:1,field:55,width:3.3,haze:.03,ring:7,fade:1,echo:{}},
 linear:{radius:2000,half:19/2000,push:4,grain:6.1,texture:1.15,fibre:2.3,field:16,width:2.1,haze:.006,ring:4,fade:7,echo:{fat:-14,muscle:-27,blood:-62,gut:-21}}}
// name: backscatter dB, attenuation dB/cm/MHz, impedance MRayl, texture amount
const T=[
 ['out',-90,0,1.5,0],['fat',-11.5,.5,1.40,5],['muscle',-19,.62,1.66,6],['liver',-14.5,.5,1.65,1.4],['spleen',-12.5,.5,1.655,1],
 ['kidney',-21,.45,1.62,1.6],['fluid',-75,.1,1.52,0],['blood',-52,.12,1.60,1],['gut',-14,.6,1.62,7],['gas',-60,30,.0004,0],
 ['bone',-16,14,5.2,2],['pancreas',-10.5,.55,1.63,3],['prostate',-20,.6,1.63,1.8],['heart',-20,.4,1.64,3],['lung',-60,30,.0004,0],
 ['sinus',-7.5,.55,1.45,4],['hepaticVessel',-46,.12,1.60,1],
 ['thyroid',-8.5,.5,1.58,.9],['gland',-10.5,.55,1.59,1.8],['cartilage',-30,1.6,1.9,1.5],['skin',-9,.9,1.7,2],['subfat',-23,.5,1.45,4],['wall',-9,.7,1.72,2],
 ['uterus',-17,.55,1.64,1.6],['endometrium',-8.5,.5,1.60,1.4],['ovary',-20,.5,1.62,2.4],['soft',-29,.55,1.64,2.2]] // soft: seminal vesicles, vagina
const B=T.map(t=>t[1]),A=T.map(t=>t[2]),Z=T.map(t=>t[3]),X=T.map(t=>t[4])
const N=64,N2=N*N,N3=N2*N,re=new Float32Array(N3),im=new Float32Array(N3),soft=new Float32Array(N3)
{ // seeded noise: the same place in the body always shows the same speckle
 let s=1234567;const r=()=>{s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;return((s^s>>>14)>>>0)/4294967296}
 for(let i=0;i<N3;i++){const a=Math.sqrt(-2*Math.log(r()+1e-9)),b=2*Math.PI*r();re[i]=a*Math.cos(b);im[i]=a*Math.sin(b);soft[i]=re[i]}
 const t=new Float32Array(N3)
 for(let pass=0;pass<2;pass++)for(const d of [1,N,N2]){for(let i=0;i<N3;i++)t[i]=(soft[(i+d)%N3]+2*soft[i]+soft[(i-d+N3)%N3])/4;soft.set(t)}
 let v=0;for(const x of soft)v+=x*x;v=Math.sqrt(v/N3);for(let i=0;i<N3;i++)soft[i]/=v
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)}
// Voxel axes: x to the patient's left, y to the back, z to the feet; millimetres.
// normal points out of the skin. turn 0: marker to the head, 90: to the patient's right.
function frame(p){
 const n=p.normal,head=[0,0,-1]
 let h=unit(add(head,n,-dot(head,n))),r=cross(h,n) // left-handed axes, hence h x n
 const c=Math.cos(p.turn*Math.PI/180),s=Math.sin(p.turn*Math.PI/180)
 let u=unit(add(h.map(x=>x*c),r,s)),d=n.map(x=>-x),e=cross(u,d)
 const f=p.tilt*Math.PI/180,g=p.rock*Math.PI/180
 d=unit(add(d.map(x=>x*Math.cos(f)),e,Math.sin(f)))          // tilt (fan): sweeps the plane sideways
 const d2=unit(add(d.map(x=>x*Math.cos(g)),u,Math.sin(g))),u2=unit(add(u.map(x=>x*Math.cos(g)),d,-Math.sin(g))) // rock: within the plane
 return {u:u2,d:d2,e:cross(u2,d2)}
}
class Scanner{
 // vol: {tissue, ids, size, mm}; settle (0–1): how much of the brightening behind fluid the depth gain takes back, as an examiner
 // does with a full bladder. Fewer lines and samples give a faster image with the same content.
 constructor(vol,lines=192,samples=440){
  Object.assign(this,vol);this.p=PROBES[vol.probe||'convex'];this.B=B.map((b,i)=>this.p.echo[T[i][0]]??b);this.lines=lines;this.samples=samples
  const n=lines*samples
  this.a=new Float32Array(n);this.b=new Float32Array(n);this.c=new Float32Array(n);this.d=new Float32Array(n)
  this.gain=new Float32Array(n);this.lab=new Uint8Array(n);this.see=new Float32Array(n);this.out=new Uint8ClampedArray(n);this.env=new Float32Array(n)
 }
 at(x,y,z){const [w,h,d]=this.size;x=x/this.mm|0;y=y/this.mm|0;z=z/this.mm|0;return x<0||y<0||z<0||x>=w||y>=h||z>=d?-1:(z*h+y)*w+x}
 // Majority of the eight voxels around a point, weighted by distance: smooth organ borders from 1.5 mm labels.
 vote(x,y,z){
  const [w,h,d]=this.size,t=this.tissue,m=this.mm;x=x/m-.5;y=y/m-.5;z=z/m-.5
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);if(i<0||j<0||k<0||i>=w-1||j>=h-1||k>=d-1)return -1
  const q=(k*h+j)*w+i,s=w*h,a=t[q],b=t[q+1],c=t[q+w],e=t[q+w+1],f=t[q+s],g=t[q+s+1],o=t[q+s+w],p=t[q+s+w+1]
  if(a===b&&a===c&&a===e&&a===f&&a===g&&a===o&&a===p)return q
  x-=i;y-=j;z-=k;const W=this.w8||=new Float64Array(8),Q=this.q8||=new Int32Array(8);let best=-1,bi=0
  for(let n=0;n<8;n++){Q[n]=q+(n&1)+(n&2?w:0)+(n&4?s:0);W[n]=(n&1?x:1-x)*(n&2?y:1-y)*(n&4?z:1-z)}
  for(let n=0;n<8;n++){const u=t[Q[n]];let v=0,far=n;for(let l=0;l<8;l++)if(t[Q[l]]===u){v+=W[l];if(W[l]>W[far])far=l}if(v>best){best=v;bi=far}}
  return Q[bi]
 }
 // Pushes the probe a little into the skin, as a hand does, so that its face touches along its length.
 geometry(pose){const f=frame(pose),R=this.p.radius;return {...f,apex:add(pose.point,f.d,this.p.push-R),R,half:this.p.half}}
 scan(pose,depth=160,gainDb=0,mhz=3.5){
  const {tissue:ti,ids,mm,lines:LINES,samples:SAMPLES}=this,g=this.geometry(pose),ds=depth/SAMPLES,{a,b,lab,see,gain}=this
  const {grain:G,texture:F,fibre,haze,ring,field,fade,width}=this.p,B=this.B,fine=G>3;let contact=0
  const refl=new Float32Array(SAMPLES)
  for(let l=0,o=0;l<LINES;l++){
   const f=(l/(LINES-1)*2-1)*g.half,c=Math.cos(f),s=-Math.sin(f)
   const dx=g.d[0]*c+g.u[0]*s,dy=g.d[1]*c+g.u[1]*s,dz=g.d[2]*c+g.u[2]*s
   let db=0,k=-1,touch=-1,gasAt=-1,gasAmp=0;refl.fill(0)
   for(let i=0;i<SAMPLES;i++,o++){
    const r=g.R+i*ds,x=g.apex[0]+dx*r,y=g.apex[1]+dy*r,z=g.apex[2]+dz*r
    let n=((z*G&63)*N+(y*G&63))*N+(x*G&63);const n2=((z*F&63)*N+(y*F&63))*N+(x*F&63)
    if(fine)n=n+Math.imul((z*G>>6)*73+(y*G>>6)*179+(x*G>>6)*283,7919)&N3-1 // fine speckle: another part of the noise every 10 mm, so no pattern repeats
    const j=.13*mm,q=this.vote(x+soft[n]*j,y+soft[(n+977)%N3]*j,z+soft[(n+5381)%N3]*j)
    let t=q<0?0:ti[q],id=q<0?0:ids[q]
    if(touch<0){ // coupling gel until the skin, at most 9 mm of it
     if(t){touch=i;contact++;k=t}
     else{a[o]=re[n]*(i*ds<9?.002:.0006);b[o]=im[n]*.001;lab[o]=0;see[o]=0;gain[o]=0;if(i*ds>9){for(let e=i+1;e<SAMPLES;e++){o++;a[o]=b[o]=0;lab[o]=0;see[o]=0;gain[o]=0}o++;break}continue}
    }
    if(!t){ // left the body on the far side: a gas-like surface
     t=9;id=0}
    let spec=0
    if(t!==k){
     const z1=Z[k],z2=Z[t],R=Math.abs(z2-z1)/(z2+z1)
     // surface direction from the impedance around the sample
     const v=(X,Y,ZZ)=>{const q=this.at(X,Y,ZZ);return q<0?0:Math.min(Z[ti[q]],2.6)},e=1.6*mm
     const nx=v(x+e,y,z)-v(x-e,y,z),ny=v(x,y+e,z)-v(x,y-e,z),nz=v(x,y,z+e)-v(x,y,z-e),m=Math.hypot(nx,ny,nz)
     const cs=m>1e-4?Math.abs(nx*dx+ny*dy+nz*dz)/m:.5
     spec=Math.min(1.5,Math.sqrt(R)*1.25)*(.14+.86*cs**4)*Math.exp(db*.115129)
     if(R>.9&&gasAt<0){gasAt=i;gasAmp=Math.exp(db*.115129)}
     db+=20*Math.log10(Math.max(1e-3,1-R*R*(R>.3?1:.2)))
     
     k=t
    }
    db-=2*A[t]*mhz*ds/10
    const T=db<-85?0:Math.exp(db*.115129)
    const tgc=Math.min(60,.5*mhz*2*(i-touch)*ds/10) // no scanner amplifies without limit: high frequencies fade with depth
    let amp=Math.exp((B[t]+X[t]*soft[n2]*.8)*.115129)*T+haze*Math.exp(-(i-touch)*ds/9)
    if(t===2)amp*=1+.55*Math.sin((x*.35+y*1.9+z*.55)*fibre+soft[n2]*1.4)  // muscle fibres
    if(t===1)amp*=soft[(n2+171)%N3]>1.5?2.2:1                          // septa in fat
    if(gasAt>=0){ // dirty shadow with fading reverberations of the gas surface
     const m=(i-gasAt)*ds,per=Math.max(ring,Math.min(28,(gasAt-touch)*ds)),w=m%per
     amp+=Math.exp(-tgc*.115129)*Math.min(1,gasAmp*Math.exp((gasAt-touch)*ds*.0403))*(.17*Math.exp(-m*fade/60)*(1+soft[n2]*.5)+(m>3/fade&&w<1.1/fade?.22*Math.exp(-m*fade/28):0))
    }
    a[o]=re[n]*amp*.72+spec*2.4;b[o]=im[n]*amp*.72
    lab[o]=id;see[o]=fine&&t===9&&(i-gasAt)*ds<5?gasAmp:T;gain[o]=tgc // time-gain compensation for average soft tissue
   }
  }
  if(this.settle){ // compare what the lines in tissue or fluid really lost with what the depth gain assumed, and correct each depth
   for(let i=0,gap=0;i<SAMPLES;i++){let n=0,v=0
    for(let l=0,o=i;l<LINES;l++,o+=SAMPLES)if(see[o]>.0005&&gain[o]){v+=gain[o]+20*Math.log10(see[o]);n++}
    if(n>LINES*.15)gap+=(Math.max(0,v/n)*this.settle-gap)*.06
    for(let l=0,o=i;l<LINES;l++,o+=SAMPLES)gain[o]-=gap}
  }
  // beam blur: short along the line, wider across, widest far from the focus
  const {c:c1,d:d1}=this,ax=1.47/mhz/ds,ka=[];for(let i=-3;i<=3;i++)ka.push(Math.exp(-i*i/(2*ax*ax)))
  const sa=Math.sqrt(ka.reduce((q,x)=>q+x*x,0))
  for(let l=0;l<LINES;l++)for(let i=0,o=l*SAMPLES;i<SAMPLES;i++,o++){let x=0,y=0;for(let j=-3;j<=3;j++){const e=i+j;if(e<0||e>=SAMPLES)continue;x+=a[o+j]*ka[j+3];y+=b[o+j]*ka[j+3]}c1[o]=x/sa;d1[o]=y/sa}
  const {env,out,see:sv}=this,focus=depth*.5
  for(let i=0;i<SAMPLES;i++){
   const r=i*ds,pitch=(g.R+r)*2*g.half/(LINES-1),w=Math.max(.55,width/mhz*Math.sqrt(1+((r-focus)/field)**2)/pitch),m=Math.min(7,Math.ceil(2*w)),kl=[]
   let sl=0;for(let j=-m;j<=m;j++){const x=Math.exp(-j*j/(2*w*w));kl.push(x);sl+=x*x}sl=Math.sqrt(sl)
   for(let l=0;l<LINES;l++){let x=0,y=0;for(let j=-m;j<=m;j++){const e=l+j;if(e<0||e>=LINES)continue;const o=e*SAMPLES+i;x+=c1[o]*kl[j+m];y+=d1[o]*kl[j+m]}
    const o=l*SAMPLES+i;env[o]=4.342945*Math.log((x*x+y*y)/(sl*sl)+1e-10)+gain[o]}
  }
  // log compression to 62 dB, with the light smoothing that scanners apply
  for(let l=0,o=0;l<LINES;l++)for(let i=0;i<SAMPLES;i++,o++){
   const L=l?SAMPLES:0,R=l<LINES-1?SAMPLES:0,U=i?1:0,D=i<SAMPLES-1?1:0
   const m=(env[o]*2+env[o-L]+env[o+R]+env[o-U]+env[o+D]+env[o-L-U]*.5+env[o-L+D]*.5+env[o+R-U]*.5+env[o+R+D]*.5)/8
   const v=(m*.62+env[o]*.38+50+gainDb)/62
   out[o]=v<=0?0:v>=1?255:255*Math.pow(v,1.25)
  }
  return {g,depth,contact:contact/LINES}
 }
 // Share of the image each structure fills where the beam still arrives, with its centre (line, sample).
 seen(){
  const m=new Map(),{lab,see,lines:LINES,samples:SAMPLES}=this
  for(let l=0,o=0;l<LINES;l++)for(let i=0;i<SAMPLES;i++,o++){const id=lab[o];if(!id||see[o]<.006)continue
   const w=(i/SAMPLES*440+140)/300;let s=m.get(id);if(!s)m.set(id,s={n:0,l:0,i:0});s.n+=w;s.l+=l*w;s.i+=i*w}
  for(const s of m.values()){s.l/=s.n;s.i/=s.n;s.share=s.n/(LINES*SAMPLES)}
  return m
 }
}
// First skin point along a direction from a point inside, with the outward normal there.
function skin(vol,from,dir){
 const {tissue:t,size:[w,h,d],mm}=vol,v=(x,y,z)=>{x=x/mm|0;y=y/mm|0;z=z/mm|0;return x<0||y<0||z<0||x>=w||y>=h||z>=d?0:t[(z*h+y)*w+x]?1:0}
 dir=unit(dir);let r=500;while(r>0&&!v(...add(from,dir,r)))r-=.5
 const p=add(from,dir,r);let n=[0,0,0]
 for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)for(let c=-5;c<=5;c++)if(a*a+b*b+c*c<=25&&!v(p[0]+a*3,p[1]+b*3,p[2]+c*3)){n[0]+=a;n[1]+=b;n[2]+=c}
 return {point:p,normal:unit(n)}
}
return Object.freeze({Scanner,frame,skin,dot,add,cross,unit,TISSUES:T.map(t=>t[0])})
})()
if(typeof module!=='undefined')module.exports=vxSono
