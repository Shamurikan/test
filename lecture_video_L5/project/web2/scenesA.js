import {THREE,clamp,lerp,easeIO,prog,sm,V,rng,fadeObj,KEY,rig,K,win,worldOf,lerpV,bez,TAB,LISTS} from './h.js';
import {buildCell,miniCell,dust,glowMat,phys,spark,TEX,C,cuboidSphere,organicSphere,addNeurites,rbc,tube,instanced,mx,onSphere,buildBlasto,dnaHelix,lipidSheet,ribbonProtein,ballStick,planes,quatTo,Y} from './kit.js';

// field of out-of-focus cells for depth
export function cellField(g,n=16,seed=3,spread=[16,9,10],zoff=-5,cols=[C.membrane,'#E8A68E','#B7A0F0']){
 const R=rng(seed),out=[];for(let i=0;i<n;i++){const c=miniCell(.35+R()*.8,cols[i%cols.length],'#E9C27B',.42,true);{const x0=(R()-.5)*spread[0];c.position.set(x0*.8+(x0>=0?2.8:-2.8),(R()-.5)*spread[1],zoff-R()*spread[2]);}c.userData.ph=[R()*6.28,R()*6.28,.05+R()*.12];g.add(c);out.push(c);}
 return out;}
export function driftField(f,T,amp=.15){f.forEach(c=>{const p=c.userData.ph;c.position.y+=Math.sin(T*.3+p[0])*.002*amp*10;c.rotation.y=T*p[2];});}

const ROAD=['Definition & function','Where stem cells live','Potency','Source','Isolation & cloning','Induced pluripotency','Promise & obstacles'];

export const A=[];
// ───────────────────────── s01
A.push({id:'s01',tab:TAB.DEF,bg:['#1c0a13','#34111d','#0f050a'],fogD:.03,build({g,cam}){
 const hero=buildCell({r:2.1,memColor:'#9FB9CF',seed:3,mito:13});hero.position.set(0,-.1,0);g.add(hero);
 const f=cellField(g,18,4);const d=dust(700,[22,12,16],.07,'#ffd9c4',.6,2);g.add(d);
 return{update(t,c){rig(cam,[K(0,[3.5,1.6,13.5],[.3,0,0],34),K(c.dur,[-2.6,.6,10.2],[0,0,0],30)],t,.15);hero.rotation.y=t*.12;hero.rotation.x=.25+Math.sin(t*.2)*.08;driftField(f,c.T);d.rotation.y=t*.01;},
  beats(c){return[
   {t:0,eye:'Lecture 5 · Anatomy',title:'Pluripotent stem cells',body:'An introduction for first-year medical students: from the definition of a stem cell to the cells that may one day repair what the body cannot.',link:'Begin the journey',groups:[{h:'IN THIS LECTURE',items:ROAD}],act:ROAD[0],crumb:'Introduction',sc:['5 µm','2.4k×',70]},
   {t:KEY(c,1),eye:'How this video works',title:'One idea at a time',body:'We start from zero and build up, step by step, until you can explain every slide in your own words.',link:'Core ideas first, details second',groups:[{h:'IN THIS LECTURE',items:ROAD}],act:ROAD[0],crumb:'Introduction',sc:['5 µm','2.4k×',70]},
   {t:KEY(c,2),eye:'The ward-round rule',title:'Why it matters to a patient',body:'After each idea you will hear the clinical reason it matters. That is what examiners, and patients, care about.',link:'Let’s begin',groups:[{h:'IN THIS LECTURE',items:ROAD}],act:ROAD[0],crumb:'Introduction',sc:['5 µm','2.4k×',70]}];},
  labels(c){return[]}}}});
// ───────────────────────── s02 road map
A.push({id:'s02',tab:TAB.DEF,bg:['#170a14','#2a1022','#0d0509'],build({g,cam}){
 const cols=[C.membrane,'#E8A68E','#B7A0F0','#F2C17A','#8ACB9A'],nodes=[];
 const path=new THREE.CatmullRomCurve3([V(-3.9,-1.1,-1),V(-2,.9,.4),V(0,-.7,-.2),V(2,1,.5),V(3.9,-.8,-.6)]);
 g.add(new THREE.Mesh(new THREE.TubeGeometry(path,120,.018,8),new THREE.MeshBasicMaterial({color:'#F2B69A',transparent:true,opacity:.45})));
 for(let i=0;i<5;i++){const p=path.getPoint(i/4);const cc=buildCell({r:.62,memColor:cols[i],seed:i+2,mito:6,er:3,op:.28});cc.position.copy(p);g.add(cc);nodes.push(cc);}
 const f=cellField(g,14,9,[20,10,8],-4);const d=dust(500,[20,10,14],.06,'#ffd9c4',.5,5);g.add(d);
 return{update(t,c){rig(cam,[K(0,[-.8,.6,11],[0,0,0],34),K(c.dur,[.8,.5,10.6],[0,0,0],34)],t,.12);
   nodes.forEach((n,i)=>{n.rotation.y=t*.2+i;const on=prog(t,KEY(c,0,.3)+i*3.5,1.2);n.scale.setScalar(.75+.3*on+.05*Math.sin(t*1.5+i));fadeObj(n,.35+.65*on);});driftField(f,c.T);},
  beats(c){const L=ROAD.slice(0,5);const mk=(t,i,eye,title,body)=>({t,eye,title,body,groups:[{h:'ROAD MAP',items:ROAD}],act:ROAD[i],crumb:'Road map',sc:['—','',60]});
   return[mk(0,0,'Road map','What a stem cell is','Its definition and its main function in the body, then where in the body we find stem cells.'),
    mk(KEY(c,1),2,'Road map','Potency and source','How we classify stem cells: by what they can become, and by where they come from.'),
    mk(KEY(c,2),4,'Road map','Isolation and promise','How pluripotent stem cells are isolated, including cloning, and the promise and obstacles of the technology.'),
    {t:KEY(c,3),eye:'Keep in mind',title:'Can we help the body repair itself?',body:'Everything in this lecture serves one clinical question.',groups:[{h:'ROAD MAP',items:ROAD}],act:ROAD[6],crumb:'Road map',sc:['—','',60]}];},
  labels(c){return[]}}}});
// ───────────────────────── s03 two defining powers
A.push({id:'s03',tab:TAB.DEF,bg:['#1a0a12','#321020','#0e050a'],build({g,cam}){
 const R=2.0;
 const mother=buildCell({r:R,memColor:'#9FB9CF',seed:3,mito:12});g.add(mother);
 const dA=buildCell({r:R*.78,memColor:'#9FB9CF',seed:6,mito:9});const dB=buildCell({r:R*.78,memColor:'#9FB9CF',seed:8,mito:9});g.add(dA,dB);
 // differentiated cells
 const hep=buildCell({r:1.05,memGeo:cuboidSphere(1.05,.6),memColor:'#E8C477',cytoColor:'#8a6a20',nucColor:'#B2652E',nucR:.34,mito:10,seed:12,glow:'#F2C17A'});
 const car=buildCell({r:.95,scale:[1.6,.52,.52],memColor:'#EE7F6B',memMap:TEX.stripes,cytoColor:'#8a2a24',nucColor:'#8A4B52',nucR:.3,mito:14,seed:13,glow:'#ff8a72'});
 const neu=buildCell({r:.8,memColor:'#B7A0F0',cytoColor:'#4a2a7a',nucColor:'#6C58B5',nucR:.38,mito:5,er:3,seed:14,glow:'#B7A0F0'});addNeurites(neu,.66,'#B7A0F0');neu.scale.setScalar(.85);
 const diff=[hep,car,neu];diff.forEach(x=>g.add(x));
 const hP=V(1.8,2.0,-.3),cP=V(2.0,-.1,.2),nP=V(1.9,-2.5,-.3);
 // signal sparks from stem cell to each differentiated cell
 const sp=[];for(let i=0;i<24;i++){const s=spark(['#F2C17A','#EE7F6B','#B7A0F0'][i%3],.28);g.add(s);sp.push(s);}
 const f=cellField(g,14,5,[22,11,8],-4);const d=dust(600,[22,12,16],.06,'#ffd9c4',.5,6);g.add(d);
 // regenerating stream (line 5)
 const strm=[];for(let i=0;i<28;i++){const m=miniCell(.2+Math.random()*0,'#E8A68E','#E9C27B',.6,true);g.add(m);strm.push(m);}
 const lg=new THREE.Group();g.add(lg);
 return{update(t,c){
   const T0=KEY(c,1),T1=KEY(c,1,.45),T2=KEY(c,2),T3=KEY(c,5);
   rig(cam,[K(0,[0,.6,12],[0,0,0],32),K(T0-.5,[-.6,.5,11],[0,0,0],32),K(T2,[-.3,.2,13],[0,0,0],32),K(KEY(c,3),[0,.2,14.5],[0,0,0],32),K(c.dur,[.2,.3,15],[0,0,0],32)],t,.12);
   // mother
   const stretch=sm(t,T0+.8,2.2),apart=sm(t,T0+3.3,2.3),mv=sm(t,T2-.5,2.2);
   mother.visible=t<T0+3.1;mother.scale.set(1+stretch*.4,1-stretch*.1,1-stretch*.1);mother.rotation.y=t*.15;
   const dv=t>=T0+3;dA.visible=dB.visible=dv;const sep=lerp(.42*R,1.2*R,apart);
   dA.position.set(lerp(-sep-.2,-3.5,mv),lerp(0,-2.6,mv),0);dB.position.set(lerp(sep-.2,-2.3,mv),lerp(0,.5,mv),0);
   dA.scale.setScalar(lerp(.9,.62,mv));dB.scale.setScalar(lerp(.9,1,mv));dA.rotation.y=t*.15;dB.rotation.y=-t*.12;
   // differentiated cells appear, travelling out
   [[hep,hP,KEY(c,3)],[car,cP,KEY(c,3,.5)],[neu,nP,KEY(c,3,.75)]].forEach(([o,p,ta],i)=>{const u=sm(t,ta-.5,2.4);o.visible=u>.01;o.position.set(lerp(-2.3,p.x,u),lerp(.5,p.y,u),lerp(0,p.z,u));o.scale.setScalar(u);o.rotation.y=t*.2+i;fadeObj(o,u);});
   // sparks
   sp.forEach((s,i)=>{const k=i%3,tgt=[hP,cP,nP][k];const on=win(t,KEY(c,2,.2)+k*1.6,KEY(c,4,.9),.8,.8);const u=((t*.35+i/24*3)%1);const p0=V(dB.position.x+1,dB.position.y,0),pm=V(0,tgt.y*.3+Math.sin(i)*.8,1.4),p1=tgt.clone();const q=bez(p0,pm,p1,u);s.position.copy(q);s.material.opacity=on*Math.sin(u*Math.PI)*.95;s.visible=on>.02;});
   // regeneration stream
   strm.forEach((m,i)=>{const on=prog(t,T3,1.5)*(1-prog(t,c.dur-1.5,1.4));m.visible=on>.01;const u=((c.T*.08+i/28)%1);const a=i/28*6.28*3+u*2;const rr=2.6+u*3.8;m.position.set(Math.cos(a)*rr-1,Math.sin(a*1.3)*rr*.55,Math.sin(a)*1.5-1);m.scale.setScalar(.4+(1-u)*.35);fadeObj(m,on*(1-u*.8));});
   // stem cell glows brighter while renewing
   const base=(t>=T2-.5)?dB:(t>=T0+3?null:mother);
   driftField(f,c.T);},
  beats(c){const G=[{h:'DEFINITION',items:['Self-renewal','Differentiation','Germ layers']}];const dd={groups:G,crumb:'What is a stem cell?'};
   return[
    {...dd,t:0,eye:'Definition',title:'What is a stem cell?',body:'A cell that can do two things — and must do both: <b>renew itself</b> and <b>differentiate</b>.',act:'Self-renewal',sc:['5 µm','2.4k×',70]},
    {...dd,t:KEY(c,1),eye:'Power one',title:'Self-renewal',body:'The cell divides again and again, producing new copies of itself. Unlimited self-renewal is what makes <b>regeneration</b> possible.',act:'Self-renewal',sc:['5 µm','2.4k×',70]},
    {...dd,t:KEY(c,2),eye:'Power two',title:'Differentiation',body:'The cell can turn into specialised cells, each with a specific job — for example the beating cells of heart muscle.',act:'Differentiation',sc:['10 µm','1.2k×',90]},
    {...dd,t:KEY(c,3),eye:'Germ layers',title:'Three layers, three fates',body:'<ul><li><b>Endoderm</b> — hepatocytes</li><li><b>Mesoderm</b> — cardiac muscle cells</li><li><b>Ectoderm</b> — neurons</li></ul>',link:'Every tissue descends from one of them',act:'Germ layers',sc:['10 µm','1.2k×',90]},
    {...dd,t:KEY(c,5),eye:'Function',title:'Repair and regeneration',body:'The body keeps stem cells for <b>continuous repair</b> of defective cells and regeneration of tissues — for example the lining of the gut, replaced every few days.',act:'Germ layers',sc:['20 µm','600×',110]}];},
  labels(c){const t=c.t,out=[];
   out.push({pos:V(-2.3,2.0,0),text:'Stem cell<small>self-renews</small>',dx:-60,dy:-60,a:win(t,KEY(c,1,.3),KEY(c,3,.0),.5,.5)});
   out.push({pos:V(1.8,2.9,-.3),text:'Hepatocyte<small>Endoderm</small>',dx:-70,dy:-30,a:win(t,KEY(c,3,.15),c.dur-8,.6,.6)});
   out.push({pos:V(2.9,.5,.2),text:'Cardiac muscle cell<small>Mesoderm</small>',dx:-60,dy:-80,a:win(t,KEY(c,3,.55),c.dur-8,.6,.6)});
   out.push({pos:V(1.9,-1.7,-.3),text:'Neuron<small>Ectoderm</small>',dx:-70,dy:-10,a:win(t,KEY(c,3,.85),c.dur-8,.6,.6)});
   return out;}}}});
// ───────────────────────── s04 signals + homeostasis
A.push({id:'s04',tab:TAB.DEF,bg:['#14091a','#26112e','#0a050d'],build({g,cam}){
 const mol=new THREE.Group();g.add(mol);const bal=new THREE.Group();g.add(bal);
 const rp=[V(-1.9,0,-.3),V(.1,0,.5),V(2.0,0,-.5)];
 const sheet=lipidSheet(48,30,.17,{hole:(x,z)=>rp.some(p=>Math.hypot(x-p.x,z-p.z)<.42)});mol.add(sheet);
 const recs=rp.map((p,i)=>{const r=ribbonProtein(C.teal,{seed:i+2,n:7,ext:.9});r.position.copy(p);r.position.y=0;r.scale.setScalar(.82);r.rotation.y=i*1.7;mol.add(r);return r;});
 const lig=[0,1,2].map(i=>{const m=ballStick(20,.09,i+4,['#F4ECE6','#F2B69A','#E8C477','#8a8f98']);const gl=spark('#F2B69A',1.6);m.add(gl);mol.add(m);return m;});
 const dna=dnaHelix(8,7,.42,C.cyan,C.coral);dna.rotation.z=Math.PI/2;dna.position.set(0,-5.6,-.5);mol.add(dna);
 const gene=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,1.6,32,1,true),new THREE.MeshBasicMaterial({color:'#F2B69A',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));gene.rotation.z=Math.PI/2;gene.position.set(.2,-5.6,-.5);mol.add(gene);
 const geneSp=spark('#ffd9a0',3.2);geneSp.position.copy(gene.position);mol.add(geneSp);
 const sig=[];for(let i=0;i<21;i++){const s=spark('#ffcf9a',.34);mol.add(s);sig.push(s);}
 const d=dust(500,[16,12,10],.06,'#ffd9c4',.55,3);mol.add(d);
 // balance
 const mat=phys('#C98A5E',{rough:.35,metal:.8,clear:.5,env:1.5});
 const beam=new THREE.Group();bal.add(beam);beam.add(new THREE.Mesh(new THREE.BoxGeometry(6,.14,.5),mat));
 const pivot=new THREE.Mesh(new THREE.ConeGeometry(.55,2.3,32),mat);pivot.position.y=-1.15;bal.add(pivot);
 const pans=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*2.8,0,0);const rod=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.6,6),mat);rod.position.y=-.8;p.add(rod);const dish=new THREE.Mesh(new THREE.CylinderGeometry(1.0,.7,.18,40),mat);dish.position.y=-1.6;p.add(dish);beam.add(p);return p;});
 const piles=[0,1].map(si=>{const grp=new THREE.Group();grp.position.set(0,-1.35,0);const R=rng(si+4);const cells=[];for(let i=0;i<26;i++){const a=R()*6.28,rr=Math.sqrt(R())*.72;const m=miniCell(.2+R()*.06,si?'#B7A0F0':'#EE7F6B','#E9C27B',.6,true);m.position.set(Math.cos(a)*rr,.15+R()*.8*(1-rr),Math.sin(a)*rr);grp.add(m);cells.push(m);}pans[si].add(grp);return {grp,cells};});
 bal.position.set(0,.8,0);bal.add(new THREE.Mesh(new THREE.BoxGeometry(.01,.01,.01)));
 const f=cellField(g,10,12,[20,9,6],-4);
 return{update(t,c){
   const sw=KEY(c,2,.0)-.3,u=sm(t,sw,1.2);fadeObj(mol,1-u);fadeObj(bal,u);
   rig(cam,[K(0,[0,1,17.5],[0,-2.2,0],32),K(KEY(c,1),[1.2,1.8,17],[0,-2.2,0],32),K(KEY(c,1,.55),[3.0,3.0,15.5],[0,1.4,0],32),K(sw,[3.4,2.8,13.5],[0,-1,0],32),K(sw+1.4,[0,.9,15.5],[0,.6,0],32),K(c.dur,[0,.8,15],[0,.6,0],32)],t,.1);
   // ligands dock to receptors
   lig.forEach((m,i)=>{const t0=KEY(c,1,.2)+i*1.4,dk=sm(t,t0,2.6);const tp=rp[i].clone();tp.y=2.75*.82+.5;const st=V(tp.x+(i-1)*1.6,tp.y+2.6,tp.z+1);m.position.lerpVectors(st,tp,dk);m.position.x+=Math.sin(t*1.2+i)*.12*(1-dk);m.rotation.y=t*.4+i;m.children[m.children.length-1].material.opacity=.5+.5*dk;});
   recs.forEach((r,i)=>{const on=sm(t,KEY(c,1,.2)+i*1.4+2.4,1.2);r.rotation.z=on*.07*(i%2?1:-1);r.userData.ball.scale.setScalar(1+.15*on);});
   // signal sparks
   const tS=KEY(c,1,.5);sig.forEach((s,i)=>{const k=i%3,rpos=rp[k];const u=((t-tS-k*.8)*.28+i/21*0)%1;const on=prog(t,tS+k*.8,.5)*(1-sm(t,sw-.5,1));const uu=clamp(((t-tS-k*.8)*.3+Math.floor(i/3)*.09)%1,0,1);
     const p0=V(rpos.x,-2.3*.82,rpos.z),p1=V(0,-5.6,-.5);const q=p0.clone().lerp(p1,uu);q.x+=Math.sin(uu*9+i)*.25;s.position.copy(q);s.material.opacity=on*Math.sin(uu*Math.PI)*.95;});
   const ga=sm(t,tS+2.5,1.5)*(1-sm(t,sw-.5,1));gene.material.opacity=.3*ga*(.8+.2*Math.sin(t*5));geneSp.material.opacity=.8*ga;
   dna.rotation.x=t*.25;
   // balance tilt: heavy left at line3 start, right at mid, level at line4
   const a3=KEY(c,3),tilt=-.22*sm(t,a3+.5,1.6)+.44*sm(t,a3+6.5,1.6)-.22*sm(t,KEY(c,4)-.2,1.6);
   beam.rotation.z=tilt;pans.forEach(p=>{p.rotation.z=-tilt;});
   piles[0].grp.scale.setScalar(1+.35*sm(t,a3+.5,1.6)-.5*sm(t,a3+6.5,1.6)+.15*sm(t,KEY(c,4)-.2,1.6));piles[1].grp.scale.setScalar(.7+.5*sm(t,a3+6.5,1.6)-.15*sm(t,KEY(c,4)-.2,1.6));
   piles.forEach(p=>p.cells.forEach((m,i)=>{m.rotation.y=c.T*.4+i;}));
   driftField(f,c.T);},
  beats(c){const G=[{h:'SIGNALS',items:['Internal signals','External signals','Tissue homeostasis']}];const dd={groups:G,crumb:'Signals & homeostasis'};
   return[
    {...dd,t:0,eye:'Cell fate',title:'Renew, or differentiate?',body:'What tells a stem cell which way to go? Two kinds of signal.',act:'Internal signals',sc:['2 nm','9.7M×',60]},
    {...dd,t:KEY(c,1),eye:'Two kinds of signal',title:'Inside and outside',body:'<ul><li><b>Internal</b> — specific genes switched on inside the cell</li><li><b>External</b> — growth factors and cytokines from the surroundings, e.g. <b>TGF-β</b> and <b>FGF</b></li></ul>',act:'External signals',sc:['2 nm','9.7M×',60]},
    {...dd,t:KEY(c,2),eye:'Clinical heart of the topic',title:'Tissue homeostasis',body:'Self-renewal and differentiation must stay in balance. That balance is called <b>tissue homeostasis</b>.',act:'Tissue homeostasis',sc:['10 cm','—',70]},
    {...dd,t:KEY(c,3),eye:'The seesaw',title:'Two ways to fail',body:'<ul><li>Too much <b>self-renewal</b> → cells pile up → <b>tumours</b></li><li>Too much <b>differentiation</b> → exhausted stem cells → <b>ageing, degeneration</b></li></ul>',act:'Tissue homeostasis',sc:['10 cm','—',70]},
    {...dd,t:KEY(c,4),eye:'Take-home',title:'Health lives in the middle',body:'Cancer on one side. Degeneration on the other.',act:'Tissue homeostasis',sc:['10 cm','—',70]}];},
  labels(c){const t=c.t,sw=KEY(c,2)-.3;const o=[];
   o.push({pos:V(.2,-5.2,-.5),text:'Internal signal<small>genes switched on</small>',dx:90,dy:-40,a:win(t,KEY(c,0,.3),sw,.6,.6)});
   o.push({pos:V(2.4,3.9,.2),text:'External signal<small>growth factor · TGF-β, FGF</small>',dx:70,dy:-50,a:win(t,KEY(c,1,.3),sw,.6,.6)});
   o.push({pos:V(-1.9,-1.2,-.3),text:'Receptor<small>in the cell membrane</small>',dx:-70,dy:60,a:win(t,KEY(c,1,.7),sw,.6,.6)});
   const a3=KEY(c,3);
   o.push({pos:V(-2.8,.4,0),text:'Self-renewal ↑<small>tumours</small>',dx:-30,dy:-110,a:win(t,a3,a3+13,.6,.6)});
   o.push({pos:V(2.8,.4,0),text:'Differentiation ↑<small>ageing · degeneration</small>',dx:-80,dy:-130,a:win(t,a3+5.5,a3+13,.6,.6)});
   o.push({pos:V(0,-.6,0),text:'Tissue homeostasis',dx:0,dy:140,a:win(t,KEY(c,4),c.dur,.6,.6)});
   return o;}}}});
// ───────────────────────── s05 locations
function bodyPoints(n=15000){
 const R=rng(21);const segs=[[V(0,3.5,0),V(0,3.5,0),.55],[V(0,2.9,0),V(0,3.15,0),.2],[V(-.5,2.7,0),V(.5,2.7,0),.38],[V(0,2.5,0),V(0,.9,0),.72],[V(0,.5,0),V(0,.1,0),.7],
  [V(-1.0,2.65,0),V(-1.45,1.5,.05),.2],[V(-1.45,1.5,.05),V(-1.65,.5,.2),.16],[V(1.0,2.65,0),V(1.45,1.5,.05),.2],[V(1.45,1.5,.05),V(1.65,.5,.2),.16],
  [V(-.38,-.1,0),V(-.45,-1.7,.03),.3],[V(-.45,-1.7,.03),V(-.45,-3.1,0),.2],[V(.38,-.1,0),V(.45,-1.7,.03),.3],[V(.45,-1.7,.03),V(.45,-3.1,0),.2]];
 const d2=(p,a,b)=>{const ab=b.clone().sub(a);const t=clamp(p.clone().sub(a).dot(ab)/Math.max(ab.lengthSq(),1e-6));return p.distanceTo(a.clone().addScaledVector(ab,t));};
 const pos=[],col=[];const cA=new THREE.Color('#F2B69A'),cB=new THREE.Color('#68B7D1');
 let tries=0;while(pos.length<n*3&&tries++<400000){const p=V((R()-.5)*4.2,R()*8.2-3.5,(R()-.5)*1.6);let hit=false,sh=0;for(const [a,b,r] of segs){const dd=d2(p,a,b);if(dd<r){hit=true;sh=Math.max(sh,dd/r);break;}}
  if(!hit)continue;if(R()>.35+sh*.75)continue;pos.push(p.x,p.y,p.z);const c=cA.clone().lerp(cB,clamp((p.y+3)/7)*.8+(R()-.5)*.1);col.push(c.r,c.g,c.b);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=new THREE.PointsMaterial({size:.075,map:TEX.soft,vertexColors:true,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending});m.userData.base=1;return new THREE.Points(geo,m);}
A.push({id:'s05',tab:TAB.NICHE,bg:['#0f0a1c','#1d1233','#08050f'],build({g,cam}){
 const body=bodyPoints();g.add(body);body.position.y=.35;
 const bone=new THREE.Group();g.add(bone);
 // markers
 const mk=(p,col)=>{const s=spark(col,.8);s.position.copy(p);g.add(s);const r=spark(col,1);r.position.copy(p);g.add(r);return {s,r};};
 const mMar=mk(V(.45,-1.0+.35,.1),'#ff9a7a'),mICM=null;
 // ICM blastocyst
 const bl=buildBlasto(.8,{nT:60});bl.position.set(-3.4,2.3,0);g.add(bl);
 // placenta + cord
 const pl=new THREE.Group();const disc=new THREE.Mesh(organicSphere(1,[40,28],.12,2,4),phys('#B8453F',{rough:.45,clear:.5,env:1.2,emis:'#4a0f10',emisI:.5}));disc.scale.set(1.1,.3,1.1);pl.add(disc);
 const cord=new THREE.Mesh(tube([V(-.6,.1,0),V(-1.4,-.2,.4),V(-2.0,.3,-.2),V(-2.6,.9,0)],.09,60,10),phys('#E8C3A8',{rough:.4,clear:.6,emis:'#7a4a30',emisI:.2}));pl.add(cord);pl.position.set(3.6,-1.0,0);pl.rotation.z=.3;g.add(pl);
 const plGlow=new THREE.Mesh(new THREE.SphereGeometry(1.2,24,16),glowMat('#ff8f80',2.5,.45));plGlow.scale.set(1.1,.45,1.1);pl.add(plGlow);
 // marrow micro-scene (shown during line 2)
 const hsc=buildCell({r:.34,memColor:'#7fe0ee',glow:'#63D2E0',glowI:1.6,mito:5,er:3,seed:22,op:.36});hsc.position.set(.1,0,0);bone.add(hsc);
 const rg=rbc(.12),rm=phys('#C2352B',{rough:.35,clear:.8,emis:'#5a0d08',emisI:.4,side:THREE.DoubleSide});const NR=26;const rbcs=[];for(let i=0;i<NR;i++){const m=new THREE.Mesh(rg,rm);bone.add(m);rbcs.push(m);}
 const wbc=[0,1,2].map(i=>{const m=miniCell(.1,'#EDE3D4','#8a79c9',.7,true);bone.add(m);return m;});
 const plt=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(.04,10),new THREE.MeshBasicMaterial({color:'#F2B69A',side:THREE.DoubleSide}));bone.add(m);plt.push(m);}
 const msc=buildCell({r:.26,memColor:'#EEDFA8',glow:'#E8C477',glowI:1.3,mito:3,er:2,seed:30,op:.4});msc.position.set(-1.0,.05,0);bone.add(msc);
 const kids=[['#F4ECE6',V(-1.7,.7,0)],['#7BB8E6',V(-1.7,0,0)],['#F2D06A',V(-1.7,-.7,0)]].map(([col,p])=>{const m=miniCell(.1,col,null,.75,true);m.position.copy(p);bone.add(m);return m;});
 const f=dust(600,[14,10,10],.05,'#ffd9c4',.45,8);g.add(f);
 const BP=V(.45,-.65,.1);
 return{update(t,c){
   const T2=KEY(c,2,.0),z=sm(t,T2-.8,2.2),zo=sm(t,KEY(c,3,.85)-.8,1.8);const Z=z*(1-zo);
   bone.position.copy(BP).add(V(0,0,.2));bone.scale.setScalar(.001+Z*.5);bone.visible=Z>.01;bone.position.z=.25;
   fadeObj(body,1-Z*.92);body.rotation.y=Math.sin(t*.15)*.3*(1-Z)+0;
   [bl,pl,mMar.s,mMar.r].forEach(o=>{o.visible=Z<.2;});
   rig(cam,[K(0,[0,.4,17],[0,.4,0],32),K(KEY(c,1),[.3,.4,16],[0,.2,0],32),K(T2-.8,[.8,-.2,15],[.4,-.5,0],32),K(T2+1.6,[.5,-.6,2.6],[.45,-.65,.1],32),K(KEY(c,3,.85)-.8,[.5,-.6,2.6],[.45,-.65,.1],32),K(KEY(c,3,.85)+1,[0,.4,17],[0,.4,0],32),K(c.dur,[0,.4,17],[0,.4,0],32)],t,.06);
   bl.rotation.y=t*.3;bl.rotation.x=.3;
   const pulse=1+.25*Math.sin(t*3);mMar.s.scale.setScalar(.8*pulse);mMar.r.scale.setScalar(1.5+.4*Math.sin(t*3+1));mMar.r.material.opacity=.35;
   // marrow animation
   hsc.rotation.y=t*.3;hsc.scale.setScalar(1+.04*Math.sin(t*2));
   rbcs.forEach((m,i)=>{const u=((c.T*.12+i/NR)%1);const a=i*2.4;const rr=.35+u*1.4;m.position.set(.1+Math.cos(a)*rr*.9+u*.7,Math.sin(a*1.3)*rr*.6,Math.sin(a)*rr*.7);m.rotation.set(t*.8+i,t*.6,i);m.scale.setScalar(clamp(u*6)*(1-prog(u,.85,.15)));});
   wbc.forEach((m,i)=>{const u=((c.T*.07+i/3)%1);m.position.set(.2+u*1.2,Math.sin(i*3+u*4)*.5,.3+Math.cos(i)*.3);m.scale.setScalar(clamp(u*5)*(1-prog(u,.85,.15))*1.1);});
   plt.forEach((m,i)=>{const u=((c.T*.15+i/14)%1);m.position.set(.1+u*1.6*(.5+.5*Math.cos(i)),Math.sin(i*5)*.5*u,Math.cos(i*2)*.4);m.lookAt(cam.position);m.scale.setScalar(clamp(u*6)*(1-prog(u,.85,.15)));});
   msc.rotation.y=-t*.25;kids.forEach((k,i)=>{const on=sm(t,KEY(c,2,.6)+i*.7,1);k.scale.setScalar(.01+on);k.position.x=lerp(-1.1,-1.75,on);});
   // markers by line 1
   },
  beats(c){const G=[{h:'WHERE STEM CELLS LIVE',items:['Inner cell mass','Bone marrow','Cord & placenta']}];const dd={groups:G,crumb:'Locations'};
   return[
    {...dd,t:0,eye:'Locations',title:'Wherever there is development or repair',body:'Stem cells sit where the body needs to build or to renew.',act:'Inner cell mass',sc:['10 cm','—',70]},
    {...dd,t:KEY(c,1),eye:'Three places',title:'Embryo, tissue, birth',body:'<ul><li><b>Early embryo</b> — the inner cell mass</li><li><b>Mature tissues</b> — e.g. bone marrow (adult stem cells)</li><li><b>After birth</b> — umbilical cord and placenta</li></ul>',act:'Inner cell mass',sc:['10 cm','—',70]},
    {...dd,t:KEY(c,2),eye:'Bone marrow',title:'The classic niche',body:'<ul><li><b>Haematopoietic</b> stem cells make every blood cell for life</li><li><b>Mesenchymal</b> stem cells form bone, cartilage and fat</li></ul>',act:'Bone marrow',sc:['50 µm','280×',80]},
    {...dd,t:KEY(c,3),eye:'Clinical link',title:'Bone-marrow transplantation',body:'Not just theory: it is the stem cell therapy firmly established in routine practice today.',act:'Bone marrow',sc:['50 µm','280×',80]}];},
  labels(c){const t=c.t,o=[];const T2=KEY(c,2);
   o.push({pos:V(-3.4,3.0,0),text:'Inner cell mass<small>early embryo</small>',dx:-30,dy:-60,a:win(t,KEY(c,1,.1),T2-1,.6,.6)});
   o.push({pos:V(.45,-.65,.1),text:'Bone marrow<small>adult stem cells</small>',dx:-110,dy:60,a:win(t,KEY(c,1,.4),T2-1,.6,.6)});
   o.push({pos:V(3.6,-.9,0),text:'Umbilical cord & placenta<small>after birth</small>',dx:-30,dy:90,a:win(t,KEY(c,1,.7),T2-1,.6,.6)});
   o.push({pos:V(.05,.05,.25).add(V(.45,-.65,.1)),text:'Haematopoietic stem cell<small>→ all blood cells</small>',dx:-90,dy:-100,a:win(t,T2+1.5,KEY(c,3,.8),.6,.6)});
   o.push({pos:V(-.5,.03,.25).add(V(.45,-.65,.1)),text:'Mesenchymal stem cell<small>→ bone · cartilage · fat</small>',dx:-60,dy:90,a:win(t,T2+3,KEY(c,3,.8),.6,.6)});
   return o;}}}});
// ───────────────────────── s06 potency: development
export function setCut(nx,ny,nz,d){const n=V(nx,ny,nz).normalize();planes[0].normal.copy(n).negate();planes[0].constant=d;}
export function noCut(){planes[0].constant=1e6;}
function packCells(n,R,r,seed){const Rg=rng(seed),pts=[];let tries=0;while(pts.length<n&&tries++<20000){const p=V(Rg()*2-1,Rg()*2-1,Rg()*2-1);if(p.length()>1)continue;p.multiplyScalar(R-r*.9);if(pts.some(q=>q.distanceTo(p)<r*1.55))continue;pts.push(p);}return pts;}
A.push({id:'s06',tab:TAB.POT,bg:['#1d0a10','#3a1218','#100509'],build({g,cam}){
 const Zr=2.55;
 const stages=[];
 const mkStage=(n,r,seed,col)=>{const grp=new THREE.Group();let pts;if(n===1)pts=[V(0,0,0)];else if(n===2)pts=[V(-r*.98,0,0),V(r*.98,0,0)];else if(n===4)pts=[V(-r,-r*.55,0),V(r,-r*.55,0),V(0,r*.9,-r*.45),V(0,r*.2,r*.95)].map(p=>p.multiplyScalar(.95));else if(n===8)pts=onSphere(8,1.3);else pts=onSphere(12,1.72).concat([V(.6,.6,.6),V(-.6,-.6,.6),V(.6,-.6,-.6),V(-.6,.6,-.6)]);
   pts.forEach((p,i)=>{const m=buildCell({r:r*.95,memColor:col,glow:col,glowI:1.2,op:.34,mito:n<=2?7:0,er:n<=2?4:0,nucR:.36,nucColor:'#E9C27B',seed:i+seed,amp:.02});m.position.copy(p);grp.add(m);});g.add(grp);return grp;};
 const S=[mkStage(1,1.7,2,'#F0A090'),mkStage(2,1.25,3,'#F0A090'),mkStage(4,1.0,4,'#F0A090'),mkStage(8,.82,5,'#F0A090'),mkStage(16,.62,6,'#F0A090')];
 const zona=new THREE.Mesh(organicSphere(Zr*1.07,[64,48],.012,5,2),phys('#E6EEF2',{op:.12,rough:.15,clear:1,side:THREE.DoubleSide,env:1.6}));g.add(zona);
 const zg=new THREE.Mesh(new THREE.SphereGeometry(Zr*1.07,48,32),glowMat('#FFD9C4',2.4,.8));g.add(zg);
 const bl=buildBlasto(Zr,{clip:planes,nT:120});g.add(bl);
 // fate markers
 const placenta=new THREE.Mesh(organicSphere(.9,[36,24],.14,2,5),phys('#C9514A',{rough:.4,clear:.5,emis:'#5a1512',emisI:.6,env:1.2}));placenta.scale.set(1,.28,1);placenta.position.set(-5.4,-1.5,0);g.add(placenta);
 const pg=new THREE.Mesh(new THREE.SphereGeometry(.95,24,16),glowMat('#ff8f80',2.4,.7));pg.scale.set(1,.3,1);pg.position.copy(placenta.position);g.add(pg);
 const germ=[['#F2C17A',V(-5.2,2.1,0)],['#EE7F6B',V(-5.2,2.9,0)],['#B7A0F0',V(-5.2,3.7,0)]];
 const gm=germ.map(([col,p])=>{const m=miniCell(.34,col,'#fff0cc',.7,true);m.position.copy(p);g.add(m);return m;});
 const f=dust(600,[18,10,12],.06,'#ffd9c4',.5,4);g.add(f);
 // plane for cut starts disabled
 return{update(t,c){
   const T1=KEY(c,1),T2=KEY(c,2),T3=KEY(c,3),T4=KEY(c,4),T5=KEY(c,5);
   // stage visibility
   const sc=[-1,T2+.6,T2+4.4,T2+8.5,T2+12.2,T3];const alive=i=>t>=sc[i]&&t<sc[i+1];
   S.forEach((s,i)=>{const on=t>=sc[i]&&t<sc[i+1];const f=Math.min(prog(t,sc[i],.7),1-prog(t,sc[i+1]-.7,.7));s.visible=f>.01;fadeObj(s,f);s.rotation.y=t*.12+i;s.rotation.x=.2;});
   const zon=prog(t,T1-.5,1)*(1-prog(t,T3+2.5,1.2)*0);
   zona.visible=zg.visible=true;
   const bf=sm(t,T3-.2,1.6);bl.visible=bf>.01;fadeObj(bl,bf);bl.rotation.y=t*.1+.4;bl.rotation.x=.15;
   zona.scale.setScalar(1);
   // cutaway reveals ICM from line 4
   const cu=sm(t,T3+6,2.2);const pole=bl.userData.pole.clone().applyEuler(bl.rotation);
   if(cu>.01&&t<T5+8)setCut(.5,.22,.83,lerp(Zr*1.3,.1,cu));else noCut();
   zona.material.clippingPlanes=zg.material.clippingPlanes=null;
   // ICM highlight + fate markers
   bl.userData.icm.forEach((m,i)=>{m.userData.glow&&0;});
   const fm=sm(t,T4+2,1.5),fo=1-sm(t,T5+6,1.5);placenta.visible=pg.visible=false;
   const pOn=sm(t,KEY(c,2,.45),1.2)*(1-sm(t,KEY(c,3)-1,1))+sm(t,T5,1.4);placenta.visible=pg.visible=pOn>.01;fadeObj(placenta,pOn);fadeObj(pg,pOn);placenta.rotation.y=t*.3;
   const gOn=sm(t,T4+3,1.4);gm.forEach((m,i)=>{m.visible=gOn>.01;fadeObj(m,gOn);m.position.y=germ[i][1].y+Math.sin(t*1.5+i)*.06;});
   const cx=lerp(0,-.8,gOn*0);
   rig(cam,[K(0,[0,0,14],[0,0,0],32),K(T1,[0,0,12],[0,0,0],32),K(T3-.5,[0,.2,14.5],[0,0,0],32),K(T3+3,[.4,.3,15.5],[0,0,0],32),K(T4,[-1.5,.8,13],[-.4,.2,0],32),K(T5-.5,[-1.2,.4,13],[-1.4,.4,0],32),K(c.dur,[-.6,.3,14],[-1,.2,0],32)],t,.08);},
  beats(c){const G=[{h:'POTENCY',items:['Totipotent','Pluripotent','Multipotent','Oligopotent','Unipotent']}];const dd={groups:G,crumb:'Potency'};
   return[
    {...dd,t:0,eye:'Central idea',title:'What is potency?',body:'Potency asks: <b>how many different cell types can this cell become?</b>',act:'Totipotent',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,1),eye:'Day 0',title:'The zygote',body:'Development begins with a fertilised egg: a single cell.',act:'Totipotent',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,2),eye:'Days 1–4',title:'Totipotent cells',body:'The zygote divides into 2, 4, 8 and 16 cells, a solid ball called the <b>morula</b>. These cells are <b>totipotent</b>: they can form the whole embryo <b>and</b> the placenta.',act:'Totipotent',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,3),eye:'Around day 5',title:'The blastocyst',body:'<ul><li><b>Trophoblast</b> — outer layer, forms the placenta</li><li><b>Blastocoel</b> — fluid-filled cavity</li><li><b>Inner cell mass</b> — the cluster inside</li></ul>',act:'Pluripotent',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,4),eye:'Pluripotent',title:'The inner cell mass',body:'Descendants of totipotent cells: they can form <b>all three germ layers</b>, but can no longer form the placenta.',act:'Pluripotent',sc:['50 µm','700×',70]},
    {...dd,t:KEY(c,5),eye:'Exam rule',title:'Totipotent vs pluripotent',body:'<ul><li><b>Totipotent</b> — embryo plus placenta</li><li><b>Pluripotent</b> — all three germ layers, <b>not</b> the placenta</li></ul>',act:'Pluripotent',sc:['100 µm','350×',80]}];},
  labels(c){const t=c.t,o=[];const T1=KEY(c,1),T2=KEY(c,2),T3=KEY(c,3),T4=KEY(c,4),T5=KEY(c,5);
   o.push({pos:V(0,1.2,0),text:'Zygote<small>1 cell · totipotent</small>',dx:90,dy:-80,a:win(t,T1+.3,T2,.6,.5)});
   [['2-cell',T2+.6,T2+4.4],['4-cell',T2+4.4,T2+8.5],['8-cell',T2+8.5,T2+12.2],['Morula · 16 cells',T2+12.2,T3]].forEach(([tx,a,b],i)=>o.push({pos:V(1.6,1.6,0),text:`${tx}<small>totipotent</small>`,dx:110,dy:-70,a:win(t,a+.2,b,.5,.5)}));
   const bp=bl_pos();
   o.push({pos:V(-2.5,1.6,0),text:'Trophoblast<small>→ placenta</small>',dx:-60,dy:-60,a:win(t,T3+1.2,T4,.6,.6)});
   o.push({pos:V(0,0,0),text:'Blastocoel<small>cavity</small>',dx:60,dy:70,a:win(t,T3+3.5,T4,.6,.6)});
   o.push({pos:V(-1.9,.6,-1.7),text:'Inner cell mass<small>pluripotent</small>',dx:-110,dy:-80,a:win(t,T3+6,T5+8,.6,.6)});
   o.push({pos:V(-5.4,-1.5,0),text:'Placenta<small>✗ not from the ICM</small>',dx:20,dy:80,a:win(t,T5+.5,c.dur,.6,.6)});
   o.push({pos:V(-5.2,2.9,0),text:'All three germ layers<small>endoderm · mesoderm · ectoderm</small>',dx:60,dy:-10,a:win(t,T4+3.4,c.dur,.6,.6)});
   return o;}}}});
function bl_pos(){return V();}
