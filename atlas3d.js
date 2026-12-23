'use strict'
// Voxira · Atlas 3D: the whole body from BodyParts3D (atlas3d/, built by tools/atlas3d). Every system is one mesh;
// a small texture tells the shader the colour and the visibility of each part, so 1,800 parts need a dozen draw calls.
;(()=>{
const $=i=>document.getElementById(i),q0=new URLSearchParams(location.search),en=q0.get('lang')==='en',t=(a,b)=>en?b:a,lang=t('ro','en')
const {unpack,split,section}=vxCut,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:740px)')
const el=(tag,parent,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e}
const button=(parent,text,fn,cls='')=>{const b=el('button',parent,text,cls);b.type='button';b.onclick=fn;return b}
const press=(b,on)=>b.setAttribute('aria-pressed',!!on),plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
document.documentElement.lang=lang;document.title=t('Voxira · Atlas 3D','Voxira · 3D atlas')
$('back').href='./?hub=home&lang='+lang
for(const [ro,enx,href] of [['Anatomie','Anatomy','./?hub=anatomy&lang='],['Ecografie','Ultrasound','eco.html?lang='],['Cazuri','Cases','native.html?lang='],['Raport','Report','./?hub=report&lang=']]){const a=el('a',$('site'),t(ro,enx));a.href=href+lang;if(ro==='Anatomie')a.setAttribute('aria-current','page')}
$('site').setAttribute('aria-label',t('Secțiuni Voxira','Voxira sections'))
const other=$('other');other.textContent=t('EN','RO');other.title=t('English','Română');other.lang=t('en','ro')
const themed=()=>{const light=vxTheme.light(),name=light?t('Temă întunecată','Dark theme'):t('Temă deschisă','Light theme')
 $('theme').innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(light?'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z':'M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5')+'"/></svg>';$('theme').title=name;$('theme').setAttribute('aria-label',name)}
$('theme').onclick=()=>{vxTheme.toggle();themed()};themed()

// key, name, dot, grey level in the section "as on CT"
const SYS=[['skin',t('Piele','Skin'),'#d8a78f',70],['bone',t('Oase și cartilaje','Bones and cartilage'),'#e6dac0',238],['muscle',t('Mușchi și ligamente','Muscles and ligaments'),'#b0524a',132],['artery',t('Artere','Arteries'),'#d8342f',208],['vein',t('Vene','Veins'),'#4a68c8',190],['heart',t('Inimă','Heart'),'#b8433f',150],['lung',t('Plămâni și bronhii','Lungs and bronchi'),'#d99a9a',22],['digest',t('Digestiv','Digestive'),'#cf8f63',150],['uro',t('Urinar și genital','Urinary and genital'),'#b5694c',165],['gland',t('Splină și glande','Spleen and glands'),'#9a6fb0',160],['nerve',t('Creier și nervi','Brain and nerves'),'#e8c65a',142],['eye',t('Ochi','Eye'),'#cfd8e2',120],['node',t('Stații ganglionare','Nodal stations'),'#8fd18a',84]]
const ALL=SYS.map(s=>s[0]).filter(s=>s!=='node'),sysName=Object.fromEntries(SYS),ORGANS=['heart','lung','digest','uro','gland']
const NODAL=['bone','artery','vein','node']
const PRESETS=[[t('Tot','All'),ALL,'body'],[t('Schelet','Skeleton'),['bone'],'body'],[t('Vase','Vessels'),['artery','vein','heart'],'body'],[t('Organe','Organs'),[...ORGANS,'artery','vein'],'trunk'],[t('Creier','Brain'),['nerve','eye'],'head'],[t('Ganglioni','Nodes'),NODAL,'torso']]
// Camera targets in mm: x to the patient's left, z to the head, half of the visible height.
const ZONES=[['body',t('Corp','Body'),0,785,900],['head',t('Cap','Head'),0,1530,135],['neck',t('Gât','Neck'),0,1405,95],['chest',t('Torace','Chest'),0,1235,195],['abdomen','Abdomen',0,1050,180],['pelvis','Pelvis',0,865,150],['arm',t('Braț','Arm'),-255,1035,390],['leg',t('Picior','Leg'),-95,390,490],['trunk','',0,1110,330],['torso','',0,1115,385]]
const VIEWS=[[t('Față','Front'),0,0],[t('Spate','Back'),180,0],[t('Dreapta','Right'),-90,0],[t('Stânga','Left'),90,0]]
// The same structure on the reference CT (s1380): id and centre from data.js.
const CT={'Spleen':'1:187,143,295','Right kidney':'2:105,149,335','Left kidney':'3:187,150,321','Stomach':'6:163,110,302','Pancreas':'7:170,114,327','Right adrenal gland':'8:123,131,320','Left adrenal gland':'9:158,130,312','Upper lobe of left lung':'10:173,121,220','Lower lobe of left lung':'11:175,149,282','Upper lobe of right lung':'12:93,131,212','Middle lobe of right lung':'13:83,110,257','Lower lobe of right lung':'14:88,144,294','Esophagus':'15:141,117,295','Trachea':'16:121,129,227','Duodenum':'19:115,117,363','Transverse colon':'20:136,85,409','Ascending colon':'20:136,85,409','Descending and sigmoid colon':'20:136,85,409','Urinary bladder':'21:151,120,478','Sacrum':'25:144,159,422','Ventricular myocardium':'51:148,103,271','Arch of aorta':'52:135,110,213','Ascending aorta':'52:135,110,213','Descending thoracic aorta':'52:135,110,213','Abdominal aorta':'52:135,110,213','Brachiocephalic artery':'54:132,103,192','Right subclavian artery':'55:121,113,182','Left subclavian artery':'56:149,117,186','Right common carotid artery':'57:128,104,187','Left common carotid artery':'58:148,110,170','Left brachiocephalic vein':'59:128,96,203','Right brachiocephalic vein':'60:120,102,193','Superior vena cava':'62:118,107,213','Inferior vena cava':'63:119,113,293','Portal vein':'64:122,107,336','Trunk of portal vein':'64:122,107,336','Splenic vein':'64:122,107,336','Left common iliac artery':'65:169,125,415','Right common iliac artery':'66:144,115,393','Left common iliac vein':'67:154,125,395','Right common iliac vein':'68:135,125,396','Left humerus':'69:220,132,173','Right humerus':'70:62,111,151','Left scapula':'71:215,141,190','Right scapula':'72:63,122,169','Left clavicle':'73:202,150,163','Right clavicle':'74:125,92,185','Left femur':'75:201,135,480','Right femur':'76:87,128,481','Left hip bone':'77:225,125,405','Right hip bone':'78:69,109,409','Left gluteus maximus':'80:213,166,477','Right gluteus maximus':'81:70,164,477','Left gluteus medius':'82:227,145,441','Right gluteus medius':'83:63,136,441','Left gluteus minimus':'84:219,115,430','Right gluteus minimus':'85:75,116,451','Left psoas major':'88:180,129,420','Right psoas major':'89:112,125,420','Left iliacus':'88:180,129,420','Right iliacus':'89:112,125,420','Body of sternum':'116:137,87,201','Manubrium of sternum':'116:137,87,201'}
CT['Right lobe of thyroid gland']=CT['Left lobe of thyroid gland']=CT['Isthmus of thyroid gland']='17:131,99,176'
for(const [k,at] of Object.entries({T12:'32:134,157,298',T11:'33:129,163,284',T10:'34:128,167,270',T9:'35:124,171,256',T8:'36:121,172,239',T7:'37:121,171,226',T6:'38:122,167,217',T5:'39:123,161,205',T4:'40:125,173,190',T3:'41:128,161,177',T2:'42:124,143,169',T1:'43:125,133,163',L1:'31:138,148,314',L2:'30:144,139,331',L3:'29:148,134,349',L4:'28:145,131,365',L5:'27:146,135,386'}))CT['Vertebra '+k]=at

// Whole organs made of several parts: Romanian, English, system, English names of the parts.
const side=f=>[f('Right','drept','dreaptă','drepți','drepte'),f('Left','stâng','stângă','stângi','stângi')].flat(1)
const WHOLE=[['Ficat','Liver','digest',/^Liver segment|^Caudate lobe/],['Căi biliare','Biliary tree','digest',/bile duct|hepatic duct|gallbladder|cystic duct/i],['Intestin subțire','Small bowel','digest',/duodenum|jejunum|ileum/i],['Colon și rect','Colon and rectum','digest',/colon$|^cecum|^rectum|^appendix/i],
 ['Plămân drept','Right lung','lung',/lobe of right lung/],['Plămân stâng','Left lung','lung',/lobe of left lung/],['Arbore bronșic','Bronchial tree','lung',/trachea|bronch/i],['Inimă','Heart','heart',/./],['Artere coronare','Coronary arteries','artery',/coronary|^posterior interventricular/i],['Aortă','Aorta','artery',/aorta$/i,/branch/],
 ['Creier','Brain','nerve',/./,/spinal|nerve|tentorium|falx/i],['Trunchi cerebral','Brainstem','nerve',/^Pons|^Medulla|colliculus|peduncle$|midbrain/i],['Poligonul Willis','Circle of Willis','artery',/communicating artery|^basilar|(right|left) anterior cerebral artery|\(P[12]\)|internal carotid/i,/branch/],
 ['Craniu','Skull','bone',/(frontal|parietal|occipital|temporal|sphenoid|ethmoid|nasal|lacrimal|zygomatic|palatine) bone|maxilla|mandible|vomer|concha/i],['Coloană vertebrală','Spine','bone',/^vertebra |^atlas|^axis|sacrum|coccyx|disc/i],['Coaste','Ribs','bone',/ rib /],['Laringe','Larynx','bone',/thyroid cartilage|cricoid|arytenoid|epiglott|corniculate|cuneiform cart/i],['Timus','Thymus','gland',/thymus/],['Glanda tiroidă','Thyroid gland','gland',/thyroid gland$/],
 ...side((E,m,f,p,q)=>[['Cvadriceps '+m,E+' quadriceps','muscle',RegExp(E+' (rectus femoris|vastus)','i')],['Coafa rotatorilor '+f,E+' rotator cuff','muscle',RegExp(E+' (supraspinatus|infraspinatus|teres minor|subscapularis)')],['Mușchi ischiogambieri '+p,E+' hamstrings','muscle',RegExp(E+' (semitendinosus|semimembranosus|biceps femoris)','i')],
  ['Oase carpiene '+q,E+' carpal bones','bone',RegExp(E+' (scaphoid|lunate|triquetral|pisiform|trapezi|trapezoid|capitate|hamate)')],['Oase tarsiene '+q,E+' tarsal bones','bone',RegExp(E+' (talus|calcaneus|cuboid|.*cuneiform bone|foot)$','i'),/phalan|metatars/i]])]
let wholes=[],grp=null
let B,parts=[],geo=[],on=new Set(ALL),hidden=new Set(),iso=null,focus=false,sel=-1,mode='explore',V3=null,ready=new Set(),hint=true
let axis=2,level=10500,grey=false,solid=true,cutDirty=true,cutView=null,ids=null,quiz=null,topic='bone',score=[0,0]
const store={on:()=>{try{return localStorage.getItem('voxira.local.off')!=='1'}catch{return false}},get(){try{return new Set(JSON.parse(localStorage.getItem('voxira.work.atlas3d.v1'))||[])}catch{return new Set()}},set(v){try{if(this.on())localStorage.setItem('voxira.work.atlas3d.v1',JSON.stringify([...v]))}catch{}}}
const known=store.on()?store.get():new Set()
const fat=i=>parts[i].en==='Fat and connective tissue',shown=i=>!fat(i)&&(on.has(parts[i].sys)&&!hidden.has(i)&&(!iso||iso.has(i)))||i===sel&&mode!=='quiz'
// The skin is see-through over anything else; so are the bones in front of the nodal territories.
const ghost=i=>i!==sel&&!grp?.set.has(i)&&(focus||parts[i].sys==='skin'&&(iso||[...on].some(s=>s!=='skin'))||parts[i].sys==='bone'&&on.has('node')&&!on.has('muscle')&&mode!=='cut'&&!iso)

// ---------- panel
$('a3Title').textContent=t('Atlas 3D','3D atlas');$('a3Modes').setAttribute('aria-label',t('Mod','Mode'))
const modeB=Object.fromEntries([['explore',t('Explorează','Explore')],['cut',t('Secțiune','Section')],['quiz','Test']].map(([k,n])=>[k,button($('a3Modes'),n,()=>setMode(k))]))
const query=$('a3Query');query.placeholder=t('Caută: carotidă, psoas, rinichi…','Search: carotid, psoas, kidney…');query.setAttribute('aria-label',t('Caută o structură','Search a structure'))
$('a3Load').textContent=t('Se încarcă atlasul…','Loading the atlas…');$('a3Hint').textContent=t('Atinge o structură ca să afli ce este','Tap a structure to see what it is')
$('a3Views').setAttribute('aria-label',t('Direcția privirii','View direction'));$('a3Zones').setAttribute('aria-label',t('Regiune','Region'));$('a3Axes').setAttribute('aria-label',t('Planul secțiunii','Section plane'));$('a3Layers').setAttribute('aria-label',t('Straturi','Layers'))
for(const [n,a] of VIEWS)button($('a3Views'),n,()=>V3?.turn(a))
for(const [k,n] of ZONES)if(n)button($('a3Zones'),n,()=>mode==='cut'?jump(k):V3?.zone(k)).dataset.zone=k
const note=$('a3Note');note.append(t('Model: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, adaptat de Voxira. Bărbat adult, anatomie idealizată. Doar pentru învățare. ','Model: BodyParts3D, © The Database Center for Life Science, CC BY 4.0, adapted by Voxira. Adult man, idealised anatomy. For learning only. '))
const src=el('a',note,t('Surse și limite','Sources and limits'));src.href='about.html?lang='+lang+'#sources'
const presetB=[],layerB={}
{const box=$('a3Layers'),row=el('div',box,'','a3Row')
 for(const p of PRESETS)presetB.push(button(row,p[0],()=>{on=new Set(p[1]);iso=null;focus=false;hidden.clear();if(sel>=0||grp)select(-1);refresh();V3?.zone(p[2])}))
 const d=el('details',box),s=el('summary',d,t('Straturi','Layers'));s.id='a3Count';const grid=el('div',d,'','a3Grid')
 for(const [k,n,c] of SYS){const b=layerB[k]=button(grid,'',()=>{on.has(k)?on.delete(k):on.add(k);iso=null;refresh()});el('i',b).style.background=c;b.append(n)}
 if(!phone.matches)d.open=true
}
const showAll=button($('a3Layers'),t('Arată tot ce am ascuns','Show everything I hid'),()=>{hidden.clear();iso=null;focus=false;refresh()},'a3All')

function setMode(m){
 mode=m;document.body.dataset.mode=m;for(const k in modeB)press(modeB[k],k===m);iso=null;focus=false;$('a3Hits').textContent='';query.value=''
 if(m==='quiz'){select(-1,false);ask()}else{if(quiz){quiz=null;on=new Set(ALL);hidden.clear();select(-1,false)}card()}
 if(m==='cut'){if(spot())level=spot()[axis];cutView=cutAim=null;axes();V3?.side(axis)}
 refresh();requestAnimationFrame(()=>V3?.size())
}
function refresh(){
 for(const k in layerB)press(layerB[k],on.has(k));PRESETS.forEach((p,i)=>press(presetB[i],p[1].length===on.size&&p[1].every(s=>on.has(s))))
 showAll.hidden=!hidden.size&&!iso&&!focus||mode==='quiz';$('a3Hint').hidden=!hint||mode==='quiz'||phone.matches
 V3?.paint();cutDirty=true
}
const mid=i=>{const g=i.lo?i:geo[i];return g?[0,1,2].map(k=>(g.lo[k]+g.hi[k])/2):[3341,1300,10500]}
const spot=()=>sel>=0?mid(sel):grp?mid(grp):null
function card(){
 const box=$('a3Say');box.textContent='';if(mode==='quiz')return
 if(grp){el('h2',box,grp.name);el('p',box,grp.other,'a3Alt').lang=t('en','ro');const s=el('p',box,'','a3Sys');el('i',s).style.background=parts[grp.ids[0]].colour;s.append(sysName[grp.sys]+' · '+grp.ids.length+t(' structuri. Atinge una ca să-i vezi numele.',' structures. Tap one to see its name.'))
  const d=el('div',box);press(button(d,t('Izolează','Isolate'),()=>{iso=iso?null:grp.set;focus=!iso&&mode!=='cut';refresh();card()}),iso);button(d,t('Apropie','Zoom in'),()=>V3?.go(grp));if(mode!=='cut')button(d,t('Secțiune aici','Section here'),()=>setMode('cut'));return}
 if(sel<0){if(mode==='explore'&&phone.matches)el('p',box,$('a3Hint').textContent);if(mode==='cut')el('p',box,t('Mută cursorul de sub imagine sau atinge o structură din secțiune.','Move the slider under the image or tap a structure in the section.'));return}
 const p=parts[sel],f=fat(sel);el('h2',box,p.name);el('p',box,en?p.ro:p.en,'a3Alt').lang=t('en','ro');const s=el('p',box,'','a3Sys');el('i',s).style.background=p.colour;s.append(sysName[p.sys])
 if(p.code)el('p',box,B.stations[p.code][en?1:0]).style.marginTop='8px'
 if(p.by==='voxira')el('p',box,p.code?t('Teritoriu estimat de Voxira după repere publicate, neverificat de un radiolog. Arată unde se caută, nu ganglioni.','Territory estimated by Voxira from published landmarks, not verified by a radiologist. It shows where to look, not nodes.')
  :p.sys==='nerve'?t('Reconstruită de Voxira din canalul vertebral. Nu face parte din modelul sursă.','Rebuilt by Voxira from the vertebral canal. Not part of the source model.')
  :p.sys==='gland'?t('Adăugată de Voxira: forma vine dintr-un CT de gât, așezată lângă traheea modelului'+(/^Ist/.test(p.ro)?', iar istmul este desenat după repere':'')+'. Nu face parte din modelul sursă.','Added by Voxira: the shape comes from a neck CT and is placed beside the trachea of the model'+(/^Ist/.test(p.ro)?'; the isthmus is drawn by landmarks':'')+'. Not part of the source model.')
  :t('Segment lipsă din modelul sursă, completat de Voxira după traseul de pe un CT de gât.','Segment missing from the source model, completed by Voxira along its course on a neck CT.'),'a3Alt')
 if(f)return;const d=el('div',box),toggle=(n,v,fn)=>press(button(d,n,()=>{fn();refresh();card()}),v)
 toggle(t('Izolează','Isolate'),iso,()=>{iso=iso?null:new Set([sel]);focus=false})
 toggle(t('Restul transparent','Fade the rest'),focus,()=>{focus=!focus;iso=null})
 button(d,t('Ascunde','Hide'),hide);button(d,t('Apropie','Zoom in'),()=>V3?.go(sel))
 if(mode!=='cut')button(d,t('Secțiune aici','Section here'),()=>setMode('cut'))
 const ct=CT[p.en];if(ct){const [id,at]=ct.split(':'),a=el('a',d,t('Vezi pe CT real','See on a real CT'),'btn');a.href='./?lang='+lang+'&case=s1380&at='+at+'&axis=0&focus='+id}
 if(p.code){const a=el('a',d,t('Vezi pe CT real','See on a real CT'),'btn');a.href='./?lang='+lang+'&nod='+encodeURIComponent(p.code)}
}
function whole(g){
 query.value='';$('a3Hits').textContent='';select(-1);const b=g.ids.map(i=>geo[i]).filter(Boolean);g.lo=[0,1,2].map(k=>Math.min(...b.map(x=>x.lo[k])));g.hi=[0,1,2].map(k=>Math.max(...b.map(x=>x.hi[k])))
 for(const i of g.ids)hidden.delete(i);on.add(g.sys);grp=g;iso=null;focus=mode!=='cut';hint=false;if(mode==='cut'){level=mid(g)[axis];cutView=cutAim=null;axes()}
 card();refresh();V3?.go(g)
}
function hide(){if(sel<0)return;const i=sel;hidden.add(i);iso=null;focus=false;select(-1)}
function select(i,link=true){
 sel=i;grp=null;if(i>=0)hint=false;if(link){const u=new URL(location);i<0?u.searchParams.delete('s'):u.searchParams.set('s',parts[i].en);history.replaceState(null,'',u);other.href='?lang='+t('en','ro')+(i<0?'':'&s='+encodeURIComponent(parts[i].en))}
 card();refresh();V3?.touch()
}
// Search: every word must start a word of the Romanian or the English name.
function find(text,max=12){
 const w=plain(text).split(/\s+/).filter(Boolean);if(!w.length)return []
 return parts.map((p,i)=>{if(fat(i)||!w.every(x=>p.key.includes(' '+x)))return null;return [i,(p.key.startsWith(' '+w[0])?0:4)+p.name.length/30-Math.min(2,Math.log10(1+p.cm3))]}).filter(Boolean).sort((a,b)=>a[1]-b[1]).slice(0,max).map(x=>x[0])
}
query.oninput=()=>{const box=$('a3Hits');box.textContent='';if(!query.value.trim())return
 const hits=find(query.value,10),w=plain(query.value).split(/\s+/).filter(Boolean),big=geo.length&&ready.size===SYS.length?wholes.filter(g=>w.every(x=>g.key.includes(' '+x))).slice(0,4):[]
 for(const g of big){const b=button(box,'',()=>whole(g));el('i',b).style.background=parts[g.ids[0]].colour;const s=el('span',b,g.name);el('small',s,g.ids.length+t(' structuri',' structures'))}
 for(const i of hits){const b=button(box,'',()=>open(i));el('i',b).style.background=parts[i].colour;const s=el('span',b,parts[i].name);el('small',s,en?parts[i].ro:parts[i].en)}
 if(!hits.length&&!big.length)el('p',box,t('Nicio structură cu acest nume.','No structure with this name.'))}
query.onkeydown=e=>{if(e.key==='Enter')$('a3Hits').querySelector('button')?.click();if(e.key==='Escape'){query.value='';query.oninput()}}
function open(i){
 query.value='';$('a3Hits').textContent='';hidden.delete(i);if(parts[i].code&&!on.has('node'))on=new Set(NODAL);on.add(parts[i].sys);iso=null;focus=true;select(i)
 if(mode==='cut'){level=mid(i)[axis];cutView=cutAim=null;axes()}
 V3?.go(i)
}

// ---------- quiz: name the highlighted structure
const TOPICS=[['bone',t('Oase','Bones'),p=>p.sys==='bone'&&p.cm3>1.5&&!/falang|sesamoid|incisiv|canin|molar|disc |costal/i.test(p.ro)],['muscle',t('Mușchi','Muscles'),p=>p.sys==='muscle'&&p.cm3>8&&!/intercostal|ligament|membran|fascia|tract|linia|tendon/i.test(p.ro)],['vessel',t('Vase','Vessels'),p=>(p.sys==='artery'||p.sys==='vein')&&p.cm3>.7&&!/ram|afluent|segment|trunchi al|digital|metacarp|metatars|perforant|partea sup/i.test(p.ro)],['organ',t('Organe','Organs'),p=>ORGANS.includes(p.sys)&&p.cm3>1.5&&!/tenia|mezo|gingie|perete|bronhie segm|duct biliar|porțiunea/i.test(p.ro)],['brain',t('Creier','Brain'),p=>p.sys==='nerve'&&p.cm3>.25],['node',t('Ganglioni','Nodes'),p=>p.sys==='node']]
const bare=p=>p.ro.replace(/ (drept|dreaptă|drepte|drepți|stâng|stângă|stângi)\b/g,'')
// Stations 1R and 1L cover the same place as the lower neck levels, so they are never offered together.
const same=(a,b)=>bare(a)===bare(b)||[[a,b],[b,a]].some(([x,y])=>/^1[RL]$/.test(x.code)&&/^(IV|V)/.test(y.code))
function ask(){
 const pool=parts.map((p,i)=>i).filter(i=>TOPICS.find(x=>x[0]===topic)[2](parts[i])),fresh=pool.filter(i=>!known.has(parts[i].en)&&i!==quiz?.i),from=fresh.length?fresh:pool,i=from[Math.random()*from.length|0],c=mid(i)
 const near=pool.filter(j=>!same(parts[j],parts[i])).map(j=>[j,Math.hypot(...mid(j).map((x,k)=>x-c[k]))]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),opts=[i]
 for(const j of near.slice(0,9).sort(()=>Math.random()-.5))if(opts.length<4&&!opts.some(o=>same(parts[o],parts[j])))opts.push(j)
 quiz={i,opts:opts.sort(()=>Math.random()-.5),got:-1,pool};on=new Set(topic==='node'?NODAL:topic==='brain'?['nerve','bone']:ORGANS.includes(parts[i].sys)?['bone',...ORGANS]:['bone',parts[i].sys]);hidden=new Set(topic==='node'?pool.filter(j=>j!==i):[]);focus=true;sel=i;question();refresh();V3?.go(i,true)
}
function question(){
 const box=$('a3Say');box.textContent='';const tabs=el('div',box,'','a3Row')
 for(const [k,n] of TOPICS)press(button(tabs,n,()=>{topic=k;score=[0,0];ask()}),k===topic)
 el('h2',box,t('Ce structură este evidențiată?','Which structure is highlighted?'));const list=el('div',box,'','a3Opts')
 for(const j of quiz.opts){const b=button(list,parts[j].name,()=>answer(j));if(quiz.got>=0){b.disabled=true;if(j===quiz.i)b.className='ok';else if(j===quiz.got)b.className='no'}}
 if(quiz.got>=0){const good=quiz.got===quiz.i;el('p',box,good?t('Corect.','Correct.'):t('Răspuns corect: ','Correct answer: ')+parts[quiz.i].name,good?'ok':'a3Bad');const d=el('div',box);button(d,t('Următoarea','Next'),ask,'primary').focus({preventScroll:true});button(d,t('Explorează în jur','Explore around it'),()=>{const i=quiz.i;setMode('explore');open(i)})}
 el('p',box,t('Acum: ','Now: ')+score[0]+t(' din ',' of ')+score[1]+' · '+t('știute: ','known: ')+quiz.pool.filter(i=>known.has(parts[i].en)).length+t(' din ',' of ')+quiz.pool.length,'a3Alt')
}
function answer(j){if(quiz.got>=0)return;quiz.got=j;score[1]++;const n=parts[quiz.i].en;if(j===quiz.i){score[0]++;known.add(n)}else known.delete(n);store.set(known);question();V3?.touch()}

// ---------- section
function jump(k){const [,,x,z,h]=ZONES.find(q=>q[0]===k),v=(z-B.origin[2]/10)*10,u=(x-B.origin[0]/10)*10;if(sel>=0||grp)select(-1);if(axis===2)level=v;else if(axis===0&&x)level=u;cutView=null;cutAim=axis===2?(x?[u,1500,v,2300]:null):[u,1500,v,h*22];axes();V3?.side(axis)}
const cut=$('cut'),xc=cut.getContext('2d'),AX=[[2,'Axial'],[1,t('Coronal','Coronal')],[0,t('Sagital','Sagittal')]]
cut.setAttribute('aria-label',t('Secțiune prin corp','Section through the body'))
const axB=AX.map(([a,n])=>button($('a3Axes'),n,()=>{axis=a;level=(spot()||[3341,1500,10500])[a];cutView=cutAim=null;axes();V3?.side(a)}))
const greyB=button($('a3Axes'),t('Ca pe CT','As on CT'),()=>{grey=!grey;axes()}),solidB=button($('a3Axes'),t('Taie corpul 3D','Cut the 3D body'),()=>{solid=!solid;axes()})
const range=el('input',$('a3Level'));range.type='range';range.step=10;range.setAttribute('aria-label',t('Nivelul secțiunii','Section level'));range.oninput=()=>{level=axis===2?+range.value:+range.max+ +range.min-range.value;axes()}
const LIM=[[60,6630],[60,2880],[60,17150]]
function axes(){
 AX.forEach(([a],i)=>press(axB[i],a===axis));press(greyB,grey);press(solidB,solid);[range.min,range.max]=LIM[axis];range.value=axis===2?level:+range.max+ +range.min-level
 let where='';if(axis===2&&geo.length){const v=spine.map(i=>[i,Math.abs(centre(i)-level)]).sort((a,b)=>a[1]-b[1])[0];if(v&&v[1]<220)where=' · '+t('nivel ','level ')+(parts[v[0]].en.match(/[CTL]\d+/)||[''])[0]}
 $('a3CutCap').textContent=AX.find(x=>x[0]===axis)[1]+where;range.setAttribute('aria-valuetext',$('a3CutCap').textContent);cutDirty=true;V3?.cut()
}
let spine=[];const centre=i=>{const g=geo[i];return g?(g.lo[2]+g.hi[2])/2:1e9}
function drawCut(){
 const box=$('a3Cut'),r=Math.min(2,devicePixelRatio||1),W=Math.round(box.clientWidth*Math.min(r,900/Math.max(box.clientWidth,1)+.35)),H=Math.round(W*box.clientHeight/box.clientWidth);if(!W||!H)return
 if(cut.width!==W||cut.height!==H){cut.width=W;cut.height=H;cutView=null}
 if(!cutView){const c=cutAim||spot()||[3341,1500,level],[a,b,s]=vxCut.AXES[axis],span=cutAim?[cutAim[3]*.7,cutAim[3]]:axis===2?[4000,2900]:axis===1?[5200,6200]:[3100,6200],k=Math.max(span[0]/W,span[1]/H);let u=axis===0?1500:cutAim?c[0]:3341,v=axis===2?1500:c[2];if(axis!==2&&!spot()&&!cutAim)v=11400
  cutView={k,x0:u-W/2*k,y0:v*s-H/2*k}}
 const {ids:out}=section(geo.filter(g=>g&&(on.has('node')||parts[g.id].sys!=='node')),axis,level,{W,H,...cutView},ids?.length===W*H?ids:new Uint16Array(W*H));ids=out
 const im=xc.createImageData(W,H),px=new Uint32Array(im.data.buffer),bg=0xff0b0808,s=sel+1
 for(let y=0,o=0;y<H;y++)for(let x=0;x<W;x++,o++){const i=out[o];if(!i){px[o]=bg;continue}
  let c=grey?look[i-1][1]:look[i-1][0];if(s&&i===s)c=0xffa8ff6e;else if(grp&&!grp.set.has(i-1))c=0xff000000|(c>>1&0x7f7f7f);else if(!grey&&(x&&out[o-1]!==i||y&&out[o-W]!==i))c=0xff000000|(c>>1&0x7f7f7f);px[o]=c}
 xc.putImageData(im,0,0);const f=Math.max(12,W/46);xc.font='600 '+f+'px Inter,"Segoe UI",system-ui,sans-serif';xc.fillStyle='#e8e5f6';const [l,rr]=axis===0?['A','P']:[t('Dr','R'),t('Stg','L')];xc.lineWidth=f/3;xc.strokeStyle='#0b0b11';for(const [s,x,al] of [[l,8,'left'],[rr,W-8,'right']]){xc.textAlign=al;xc.strokeText(s,x,H/2);xc.fillText(s,x,H/2)}
}
let cutAim=null,look=[];const rgb=h=>{const v=parseInt(h.slice(1),16);return (0xff000000|(v&255)<<16|(v>>8&255)<<8|v>>16)>>>0}
const cutAt=e=>{const b=cut.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*cut.width|0,y=(e.clientY-b.top)/b.height*cut.height|0;return ids&&ids[y*cut.width+x]?ids[y*cut.width+x]-1:-1}
const fingers=new Map();let moved=false
cut.onpointerdown=e=>{fingers.set(e.pointerId,[e.clientX,e.clientY]);cut.setPointerCapture(e.pointerId);if(fingers.size===1)moved=false}
cut.onpointermove=e=>{const o=fingers.get(e.pointerId);if(!o){if(e.pointerType==='mouse')tag(cutAt(e),e);return}if(!cutView)return
 const g=cut.width/cut.clientWidth*cutView.k;if(fingers.size===2){const [p]=[...fingers].filter(f=>f[0]!==e.pointerId).map(f=>f[1]);zoomCut(Math.hypot(o[0]-p[0],o[1]-p[1])/Math.max(20,Math.hypot(e.clientX-p[0],e.clientY-p[1])),p[0],p[1]);moved=true}
 else if(moved||Math.hypot(e.clientX-o[0],e.clientY-o[1])>4){moved=true;cutView.x0-=(e.clientX-o[0])*g;cutView.y0-=(e.clientY-o[1])*g;cutDirty=true}else return
 fingers.set(e.pointerId,[e.clientX,e.clientY])}
cut.onpointerup=e=>{fingers.delete(e.pointerId);if(!moved&&!fingers.size){const i=cutAt(e);if(i>=0&&parts[i].sys!=='skin')select(i);else select(-1)}};cut.onpointercancel=e=>fingers.delete(e.pointerId);cut.onpointerleave=()=>tag(-1)
function zoomCut(f,cx,cy){const b=cut.getBoundingClientRect(),x=(cx-b.left)/b.width*cut.width,y=(cy-b.top)/b.height*cut.height,k=Math.min(12,Math.max(.4,cutView.k*f));cutView.x0+=x*(cutView.k-k);cutView.y0+=y*(cutView.k-k);cutView.k=k;cutDirty=true}
cut.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)zoomCut(Math.pow(1.01,e.deltaY),e.clientX,e.clientY);else{const [a,b]=LIM[axis];level=Math.min(b,Math.max(a,level+Math.sign(e.deltaY)*-30));axes()}},{passive:false})
cut.ondblclick=e=>zoomCut(.6,e.clientX,e.clientY)
function tag(i,e){const g=$('a3Tag');g.hidden=i<0||mode==='quiz';if(g.hidden)return;g.textContent=parts[i].name;g.style.left=Math.min(innerWidth-g.offsetWidth-8,e.clientX+14)+'px';g.style.top=Math.max(8,e.clientY-30)+'px'}

// ---------- 3D. Scene axes: x to the patient's left, y to the head, z to the front.
const VERT=`attribute float part;uniform highp sampler2D state;uniform vec3 org;uniform int pass;uniform float me;uniform float zoom;varying vec3 vN,vP,vB;varying float vId;varying vec4 vS;
void main(){int i=int(part+.5);vS=texelFetch(state,ivec2(i&63,i>>6),0);vId=part+1.;vec3 p=position*.1+org;vB=p;vec4 m=modelViewMatrix*vec4(p.x,p.z,-p.y,1.);vP=m.xyz;vN=normalMatrix*vec3(normal.x,normal.z,-normal.y);
gl_Position=projectionMatrix*m;bool keep=pass==1?(vS.a>.1&&vS.a<.9):vS.a>.9;if(!keep)gl_Position=vec4(2.,2.,2.,1.);}`
const FRAG=`uniform int pass;uniform float me;uniform vec4 plane;uniform bool cut;varying vec3 vN,vP,vB;varying float vId;varying vec4 vS;
void main(){if(cut&&dot(plane.xyz,vB)>plane.w)discard;float id=floor(vId+.5);
if(pass==2){gl_FragColor=vec4(mod(id,256.)/255.,floor(id/256.)/255.,0.,1.);return;}
vec3 n=normalize(vN),v=normalize(-vP);bool back=!gl_FrontFacing;if(back)n=-n;vec3 c=vS.rgb;bool on=abs(id-me)<.5;float rim=pow(1.-abs(dot(n,v)),2.4);
if(pass==1){gl_FragColor=vec4(mix(c,vec3(.8,.78,.95),.45),.018+.3*rim);return;}
if(cut&&back){c=on?vec3(.43,1.,.66):c*.96;gl_FragColor=vec4(c,1.);return;}
float k=max(dot(n,normalize(vec3(-.35,.55,.75))),0.),f=max(dot(n,normalize(vec3(.8,-.1,.5))),0.),s=pow(max(dot(n,normalize(normalize(vec3(-.35,.55,.75))+v)),0.),32.);
if(on)c=mix(c,vec3(.3,1.,.6),.72);vec3 l=c*(.27+.68*k+.2*f+.1*max(n.y,0.))+vec3(1.,.96,.9)*s*.13;l*=1.-.42*rim;if(on)l+=vec3(.1,.35,.2)*rim;gl_FragColor=vec4(l,1.);}`
async function scene(){
 const [T,{OrbitControls}]=await Promise.all([import('./vendor/three-r170/three.module.min.js'),import('./vendor/three-r170/OrbitControls.js')]),box=$('a3Body')
 const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(phone.matches?1.6:2,devicePixelRatio));R.outputColorSpace=T.LinearSRGBColorSpace;box.prepend(R.domElement);const cv=R.domElement;cv.setAttribute('role','img');cv.setAttribute('aria-label',t('Corp uman 3D','3D human body'))
 const S=new T.Scene(),cam=new T.PerspectiveCamera(28,1,20,9000),con=new OrbitControls(cam,cv);con.minDistance=60;con.maxDistance=6500;con.zoomSpeed=1.2;con.screenSpacePanning=true;con.zoomToCursor=true
 const data=new Uint8Array(64*32*4),tex=new T.DataTexture(data,64,32),org=new T.Vector3(...B.origin.map(x=>x/B.grid)),plane=new T.Vector4(),cutU={value:false},me={value:-1}
 const mat=(pass,more={})=>new T.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,uniforms:{state:{value:tex},org:{value:org},plane:{value:plane},cut:cutU,me,pass:{value:pass}},side:T.DoubleSide,...more})
 const M=[mat(0),mat(1,{side:T.FrontSide,transparent:true,depthWrite:false}),mat(2)],groups=[new T.Group(),new T.Group()],pickS=new T.Scene(),rt=new T.WebGLRenderTarget(1,1),byte=new Uint8Array(4);S.add(...groups);groups[1].renderOrder=5
 let need=true,fly=null,cutWas=null;con.addEventListener('change',()=>need=true);con.addEventListener('start',()=>{fly=null;tag(-1)})
 const at=i=>{const m=mid(i);return new T.Vector3(m[0]/10+org.x,m[2]/10+org.z,-(m[1]/10+org.y))},dir=()=>cam.position.clone().sub(con.target).normalize()
 const to=(target,d,v)=>{const p=target.clone().addScaledVector(v,d);if(calm||document.hidden){con.target.copy(target);cam.position.copy(p);con.update();need=true;return}fly={t0:performance.now(),a:cam.position.clone(),b:p,c:con.target.clone(),d:target}}
 const reach=h=>h/Math.tan(cam.fov*Math.PI/360)/Math.min(1,cam.aspect*1.15),look=(deg,up=.08)=>new T.Vector3(Math.sin(deg*Math.PI/180),up,Math.cos(deg*Math.PI/180)).normalize()
 V3={
  add(sys,raw,list){const G=new T.BufferGeometry(),n=raw.pos.length/3,N=new Float32Array(n*3),{pos,idx}=raw,nn=new Int8Array(n*4),id=new Uint16Array(n)
   for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of [a,b,c]){N[o]+=x;N[o+1]+=y;N[o+2]+=z}}
   for(let i=0;i<n;i++){const o=i*3,l=127/(Math.hypot(N[o],N[o+1],N[o+2])||1);nn[i*4]=N[o]*l;nn[i*4+1]=N[o+1]*l;nn[i*4+2]=N[o+2]*l}
   for(const p of list)id.fill(p.id,p.v0,p.v0+p.nv)
   G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nn,4,true));G.setAttribute('part',new T.BufferAttribute(id,1));G.setIndex(new T.BufferAttribute(idx,1))
   for(const [k,g] of [[0,groups[0]],[1,groups[1]],[2,pickS]]){const m=new T.Mesh(G,M[k]);m.frustumCulled=false;m.userData.sys=sys;m.renderOrder=k===1?5:0;g.add(m)}V3.paint()},
  paint(){const solidS=new Set(),ghostS=new Set();parts.forEach((p,i)=>{const c=p.rgb,a=!geo[i]||!shown(i)?0:ghost(i)?120:255;data.set([c[0],c[1],c[2],a],i*4);if(a)(a>200?solidS:ghostS).add(p.sys)})
   for(const m of [...groups[0].children,...pickS.children])m.visible=solidS.has(m.userData.sys);for(const m of groups[1].children)m.visible=ghostS.has(m.userData.sys)
   tex.needsUpdate=true;me.value=sel+1;V3.cut()},
  cut(){cutU.value=mode==='cut'&&solid;const v=level/10+B.origin[axis]/10;axis===2?plane.set(0,0,-1,-v):axis===1?plane.set(0,-1,0,-v):plane.set(1,0,0,v);if(cutU.value&&cutWas!==null&&!fly){const d=v-cutWas;for(const o of [con.target,cam.position])axis===2?o.y+=d:axis===1?o.z-=d:o.x+=d}cutWas=v;need=true},
  touch(){need=true},
  size(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();need=true},
  zone(k,now){const [,,x,z,h]=ZONES.find(q=>q[0]===k);const v=now?look(22):dir(),target=new T.Vector3(x,z,k==='head'?30:20);if(now){con.target.copy(target);cam.position.copy(target).addScaledVector(v,reach(h*1.04));con.update();need=true}else to(target,reach(h*1.04),v)},
  turn(a){to(con.target.clone(),cam.position.distanceTo(con.target),look(a,.02))},
  side(a){const m=spot()||[3341,1400,a===2?level:11600],c=new T.Vector3(m[0]/10+org.x,m[2]/10+org.z,-(m[1]/10+org.y));cutWas=null;to(c,reach(a===2?210:330),a===2?new T.Vector3(.12,-1,.5).normalize():a===1?look(14,.15):look(72,.15))},
  go(i,wide){const g=i.lo?i:geo[i];if(!g)return;const r=Math.max(...[0,1,2].map(k=>g.hi[k]-g.lo[k]))/20,c=at(i),v=dir()
   // look from the side on which the part lies, so that it is not behind the rest of the body
   if(wide||mode!=='cut'){const back=c.z<-55-10&&Math.abs(c.x)<150,deg=back?160:Math.abs(c.x)>25?Math.sign(c.x)*32:14;v.copy(look(deg,.12))}
   to(c,reach(Math.max(wide?95:28,r*(wide?2.1:1.7))),v)},
  pick(e){const b=cv.getBoundingClientRect(),w=cv.width,h=cv.height;cam.setViewOffset(w,h,(e.clientX-b.left)/b.width*w|0,(e.clientY-b.top)/b.height*h|0,1,1);R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(pickS,cam);R.readRenderTargetPixels(rt,0,0,1,1,byte);R.setRenderTarget(null);cam.clearViewOffset();return byte[0]+byte[1]*256-1},
  render(now){if(fly){const q=Math.min(1,(now-fly.t0)/650),e=q*q*(3-2*q);con.target.lerpVectors(fly.c,fly.d,e);const v0=fly.a.clone().sub(fly.c),v1=fly.b.clone().sub(fly.d),l=v0.length()+(v1.length()-v0.length())*e,s0=new T.Spherical().setFromVector3(v0),s1=new T.Spherical().setFromVector3(v1);let th=s1.theta-s0.theta;th-=Math.round(th/(2*Math.PI))*2*Math.PI;cam.position.setFromSpherical(new T.Spherical(l,s0.phi+(s1.phi-s0.phi)*e,s0.theta+th*e)).add(con.target);if(q===1)fly=null;con.update();need=true}
   if(need){need=false;R.render(S,cam);frames++}}
 }
 new ResizeObserver(()=>V3.size()).observe(box);V3.size();V3.zone('body',true)
 let down=null,last=0;cv.addEventListener('pointerdown',e=>{down=e.isPrimary?[e.clientX,e.clientY]:null})
 cv.addEventListener('pointerup',e=>{if(!down||e.button||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5){down=null;return}down=null;if(mode==='quiz')return;const i=V3.pick(e);tag(-1);if(i!==sel){if(i>=0&&focus&&sel>=0)focus=false;if(i<0)focus=false;select(i)}})
 cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||e.timeStamp-last<90||mode==='quiz')return;last=e.timeStamp;const i=V3.pick(e);tag(i,e);cv.classList.toggle('hit',i>=0)});cv.addEventListener('pointerleave',()=>tag(-1))
}
let frames=0
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,select,textarea'))return
 if(e.key==='/'){e.preventDefault();query.focus()}else if(mode==='quiz'){const j=quiz?.opts[+e.key-1];if(j!==undefined)answer(j)}else if(e.key==='h'||e.key==='Delete')hide();else if(e.key==='i'&&sel>=0){iso=iso?null:new Set([sel]);focus=false;refresh();card()}else if(e.key==='Escape'){if(iso||focus){iso=null;focus=false;refresh();card()}else select(-1)}
 else if(mode==='cut'&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();const [a,b]=LIM[axis];level=Math.min(b,Math.max(a,level+(e.key==='ArrowUp'?20:-20)));axes()}})
// ---------- data
const file=async s=>{const r=await fetch('atlas3d/'+s+'.bin?h='+B.files[s][2]);if(!r.ok)throw Error('HTTP '+r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
function loop(now){if(cutDirty&&mode==='cut'&&geo.length){cutDirty=false;drawCut()}V3?.render(now);requestAnimationFrame(loop)}
async function boot(){
 B=await (await fetch('atlas3d/body.json?h=91759028b238')).json()
 parts=B.parts.map(([ro,enx,sys,colour,nv,nf,cm3,by,code])=>({ro,code,en:enx,name:en?enx:ro,sys,colour,nv,nf,cm3,by,rgb:[1,3,5].map(k=>parseInt(colour.slice(k,k+2),16)),key:' '+plain((en?enx+' '+ro:ro+' '+enx).replace(/[(),·/–-]/g,' ')).replace(/\s+/g,' ')}))
 const dens=Object.fromEntries(SYS.map(s=>[s[0],s[3]]));look=parts.map(p=>{const g=/^(Lob .*plăm|Trahee|Bronh)/.test(p.ro)?18:/cavitate/.test(p.ro)?205:/^Grăsime/.test(p.ro)?52:/^Piele/.test(p.ro)?96:/[Ll]igament|[Tt]endon|[Dd]isc/.test(p.ro)?120:dens[p.sys];return [rgb(p.colour),0xff000000|g*65793]})
 wholes=WHOLE.map(([ro,enx,sys,yes,no])=>{const ids=parts.map((p,i)=>i).filter(i=>parts[i].sys===sys&&yes.test(parts[i].en)&&!no?.test(parts[i].en));return {name:t(ro,enx),other:t(enx,ro),sys,ids,set:new Set(ids),key:' '+plain(ro+' '+enx)}})
 spine=parts.map((p,i)=>i).filter(i=>/^Vertebra |^Atlas|^Axis/.test(parts[i].en));geo=Array(parts.length);$('a3Count').textContent=t('Straturi · ','Layers · ')+parts.filter(p=>!p.code).length.toLocaleString(lang)+t(' de structuri',' structures')
 $('a3Side').dataset.on=1;select(-1,false);other.href='?lang='+t('en','ro');document.body.dataset.mode='explore';press(modeB.explore,true)
 const first=parts.findIndex(p=>p.en===q0.get('s')),gl=scene().catch(e=>{console.warn(e);$('a3Load').textContent=t('Modelul 3D nu poate porni aici. Secțiunile și căutarea funcționează.','The 3D model cannot start here. Sections and search still work.')})
 requestAnimationFrame(loop)
 const load=async s=>{const list=parts.map((p,i)=>[i,p.nv,p.nf]).filter(x=>parts[x[0]].sys===s),raw=unpack(await file(s),B.files[s][0],B.files[s][1]),g=split(raw,list);await gl;for(const p of g)geo[p.id]=p;V3?.add(s,raw,g);ready.add(s);cutDirty=true;if(V3)$('a3Load').hidden=true;document.body.dataset.ready=ready.size;if(first>=0&&parts[first].sys===s)open(first)}
 // the skeleton first, then the rest three at a time
 await load('bone');const queue=['muscle','digest','heart','lung','artery','vein','uro','gland','nerve','skin','eye','node'];await Promise.all([0,1,2].map(async()=>{while(queue.length)await load(queue.shift())}))
 if(q0.get('mode')==='cut'||q0.get('mode')==='quiz')setMode(q0.get('mode'));document.body.dataset.ready='all'
}
new ResizeObserver(()=>cutDirty=true).observe($('a3Cut'))
globalThis.vxAtlas3d={get frames(){return frames},find:s=>find(s).map(i=>parts[i].en),get wholes(){return wholes.map(g=>[g.other,g.name,g.ids.length])},get selected(){return parts[sel]?.en||''},get quiz(){return quiz&&{answer:parts[quiz.i].name,options:quiz.opts.map(i=>parts[i].name)}}}
boot().catch(e=>{console.warn(e);$('a3Load').hidden=false;$('a3Load').textContent=t('Datele nu s-au încărcat. Verifică internetul și reîncarcă pagina.','The data did not load. Check your connection and reload the page.')})
})()
