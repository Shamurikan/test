import {THREE,clamp,lerp,easeIO,prog,sm,V,rng,fadeObj,KEY,rig,K,win,worldOf,lerpV,bez,TAB} from './h.js';
import {buildCell,miniCell,dust,glowMat,phys,spark,TEX,C,cuboidSphere,organicSphere,addNeurites,rbc,tube,instanced,mx,onSphere,buildBlasto,dnaHelix,lipidSheet,ribbonProtein,ballStick,planes,quatTo,Y} from './kit.js';
import {cellField,driftField,setCut,noCut} from './scenesA.js';
export const D=[];
const ROAD=['Definition & function','Where stem cells live','Potency','Source','Isolation & cloning','Induced pluripotency','Promise & obstacles'];
// ───────────────────────── s14 iPSC reprogramming
D.push({id:'s14',tab:TAB.IPS,bg:['#150b1a','#2a1434','#0a050e'],build({g,cam}){
 const fib=buildCell({r:1,scale:[2.0,.78,.78],memColor:'#B8A8D8',cytoColor:'#4a3a6a',nucColor:'#6F86A0',nucR:.34,mito:10,er:5,seed:81,op:.3,glow:'#B8A8D8'});g.add(fib);
 const ips=buildCell({r:1.45,memColor:'#B7A0F0',glow:'#9b8cff',glowI:1.6,cytoColor:'#5a3a8a',nucColor:'#E9C27B',nucR:.4,mito:10,er:5,seed:82,op:.34});g.add(ips);ips.visible=false;
 const facCols=[['Oct4','#EE7F6B'],['Sox2','#63D2E0'],['Klf4','#8ACB9A'],['c-Myc','#B7A0F0']],facs=facCols.map(([n,col],i)=>{const m=ballStick(14,.12,i+20,[col,'#F4ECE6',col,'#8a8f98']);m.add(spark(col,1.8));g.add(m);return m;});
 const fac2=[['Oct4','#EE7F6B'],['Sox2','#63D2E0'],['Nanog','#F2C17A'],['LIN28','#F4ECE6']].map(([n,col],i)=>{const m=ballStick(14,.12,i+30,[col,'#F4ECE6',col,'#8a8f98']);m.add(spark(col,1.8));g.add(m);return m;});
 const col=[];const R=rng(9);for(let i=0;i<9;i++){const m=miniCell(.5,'#B7A0F0','#F2C17A',.55,true);const a=i/9*6.28,rr=i?1.1+.2*R():0;m.position.set(Math.cos(a)*rr-1,Math.sin(a)*rr*.8,Math.sin(a*2)*.4);g.add(m);col.push(m);}
 // delivery objects
 const virus=(c)=>{const v=new THREE.Group();v.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.7,1),phys(c,{rough:.4,clear:.6,emis:c,emisI:.25})));const g2=onSphere(32,.82);g2.forEach(p=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),phys('#F4ECE6',{rough:.4}));s.position.copy(p);v.add(s);});return v;};
 const vr=virus('#EE7F6B'),va=virus('#8ACB9A');const plsm=new THREE.Mesh(new THREE.TorusGeometry(.5,.08,12,40),phys('#63D2E0',{rough:.3,clear:.8,emis:'#63D2E0',emisI:.4}));
 vr.position.set(-3.1,0,0);va.position.set(0,0,0);plsm.position.set(3.1,0,0);[vr,va,plsm].forEach(x=>{g.add(x);x.visible=false;});
 const medal=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,.18,64),phys('#E8C477',{rough:.22,metal:1,clear:.6,env:2.4}));medal.rotation.x=Math.PI/2;medal.position.set(2.4,.2,0);g.add(medal);medal.visible=false;
 const frog=buildCell({r:.8,memColor:'#CFE0A0',glow:'#CFE0A0',nucColor:'#B9703B',nucR:.3,mito:6,seed:91,op:.3});frog.position.set(-2.4,.2,0);g.add(frog);frog.visible=false;
 const f=cellField(g,10,19,[24,10,6],-4);const d=dust(500,[20,10,12],.06,'#ffd9c4',.5,15);g.add(d);
 return{update(t,c){
   const T=[0,1,2,3,4,5].map(i=>KEY(c,i));
   rig(cam,[K(0,[0,.3,14],[0,0,0],32),K(T[1]+3,[0,.3,12.5],[0,0,0],32),K(T[2]+8,[0,.3,13.5],[-.3,0,0],32),K(T[3],[0,.2,15],[0,0,0],32),K(T[4],[0,.2,14],[0,0,0],32),K(c.dur,[0,.3,13],[0,0,0],32)],t,.1);
   const phase=t<T[3]-.5?1:0;
   // fibroblast → iPS
   const rep=sm(t,T[2]+6,5);fib.visible=t<T[3]-.5;fib.rotation.y=Math.sin(c.T*.3)*.3;
   const round=rep;fib.scale.set(lerp(1,.7,round),lerp(1,1.5,round),lerp(1,1.5,round));
   const nuc=fib.userData.nuc;nuc.material.color.set('#6F86A0').lerp(new THREE.Color('#E9C27B'),rep);nuc.material.emissive.set('#E9C27B');nuc.material.emissiveIntensity=rep*.8;
   fadeObj(fib,(1-sm(t,T[2]+10.5,1.5))*(1-sm(t,T[3]-1,1)));fib.visible=fib.visible&&t<T[2]+12.2||fib.visible&&t<T[3]-.5&&false;
   fib.visible=t<T[2]+12.6;
   // factors fly in
   facs.forEach((m,i)=>{const t0=T[2]+.5+i*1.2,u=sm(t,t0,2.6),dock=sm(t,t0+3,1.6);const a=i/4*6.28+.8;const st=V(Math.cos(a)*6,Math.sin(a)*3.2+.3,1.5),mid=V(0,0,0);m.position.lerpVectors(st,V(Math.cos(a)*.3,Math.sin(a)*.2,.0),u);m.scale.setScalar(1-dock*.85);m.visible=t>=t0-.1&&t<T[3]-.5&&dock<.98;m.rotation.y=c.T*.7+i;});
   const dv=sm(t,T[2]+10.3,2.2);ips.visible=dv>.01&&t<T[3]-.5;ips.scale.setScalar(.01+dv*.65);ips.rotation.y=c.T*.2;
   const gr=sm(t,T[2]+12.8,3);col.forEach((m,i)=>{const on=i===0?dv>.2:gr>(i/9)*.9;m.visible=on&&t<T[3]-.5;m.scale.setScalar(.01+(i===0?0:1)*gr*.6+(i===0?.5*dv:0));m.rotation.y=c.T*.3+i;});ips.visible=ips.visible&&gr<.05;
   // second recipe (line 3)
   fac2.forEach((m,i)=>{const u=sm(t,T[3]+.4+i*.5,1.2);m.visible=u>.01&&t<T[4]-.3;m.scale.setScalar(.01+u*1.1);m.position.set((i-1.5)*2.5,Math.sin(c.T+i)*.2,0);m.rotation.y=c.T*.7+i;fadeObj(m,u*(1-sm(t,T[4]-1,.8)));});
   // delivery (line 4)
   [[vr,0],[va,1],[plsm,2]].forEach(([o,i])=>{const u=sm(t,T[4]+1+i*4.2,1.2);o.visible=u>.01&&t<T[5]-.4;o.scale.setScalar(.01+u);o.rotation.y=c.T*.4;fadeObj(o,u*(1-sm(t,T[5]-1.2,.9)));});
   const mu=sm(t,T[5],1.4);medal.visible=frog.visible=mu>.01;fadeObj(medal,mu);fadeObj(frog,mu);medal.rotation.z=c.T*.5;frog.rotation.y=c.T*.2;
   driftField(f,c.T);},
  beats(c){const G=[{h:'REPROGRAMMING',items:['Yamanaka factors','Thomson factors','Delivery methods','Nobel Prize 2012']}];const dd={groups:G,crumb:'Induced pluripotent stem cells'};
   return[{...dd,t:0,eye:'The breakthrough',title:'Skip the embryo',body:'What if we could make pluripotent cells <b>without an embryo</b>?',act:'Yamanaka factors',sc:['20 µm','1.4k×',70]},
    {...dd,t:KEY(c,1),eye:'2006 · Kyoto University',title:'Takahashi & Yamanaka',body:'Ordinary <b>skin cells (fibroblasts)</b> from mice were genetically manipulated and returned to an embryonic-like state: <b>iPS cells</b>.',act:'Yamanaka factors',sc:['20 µm','1.4k×',70]},
    {...dd,t:KEY(c,2),eye:'Four transcription factors',title:'The Yamanaka factors',body:'<ul><li><b>Oct4</b></li><li><b>Sox2</b></li><li><b>Klf4</b></li><li><b>c-Myc</b></li></ul>They switch whole gene programmes on and off: they erase the fibroblast programme and switch on pluripotency.',act:'Yamanaka factors',sc:['10 µm','2.8k×',60]},
    {...dd,t:KEY(c,3),eye:'A second recipe',title:'The Thomson factors',body:'<b>Oct4, Sox2, Nanog, LIN28.</b> Nanog and LIN28 increase reprogramming efficiency.',act:'Thomson factors',sc:['—','',60]},
    {...dd,t:KEY(c,4),eye:'Safer delivery',title:'Fewer viruses',body:'<ul><li><b>2006</b> — retroviruses</li><li><b>2008</b> — adenoviruses</li><li><b>2009</b> — no viral factors at all</li></ul><b>Beyond the slides:</b> retroviral integration and the c-Myc oncogene explain why delivery was improved.',act:'Delivery methods',sc:['—','',60]},
    {...dd,t:KEY(c,5),eye:'Recognition',title:'Nobel Prize 2012',body:'Physiology or Medicine: <b>Shinya Yamanaka</b> and <b>Sir John Gurdon</b>, who showed in frogs that the nucleus of a specialised cell can be reprogrammed.',act:'Nobel Prize 2012',sc:['—','',60]}];},
  labels(c){const t=c.t,o=[];const T=[0,1,2,3,4,5].map(i=>KEY(c,i));
   o.push({pos:V(-1.7,.7,0),text:'Fibroblast<small>specialised skin cell</small>',dx:-30,dy:-90,a:win(t,.5,T[2]+5,.6,.6)});
   ['Oct4','Sox2','Klf4','c-Myc'].forEach((f,i)=>o.push({pos:V(Math.cos(i/4*6.28+.8)*2.0,Math.sin(i/4*6.28+.8)*1.2,1.5),text:f,dx:i<2?60:-60,dy:-40,a:win(t,T[2]+1.4+i*1.2,T[2]+6.5,.5,.6)}));
   o.push({pos:V(-1,.8,0),text:'iPS cell<small>pluripotent</small>',dx:-90,dy:-120,a:win(t,T[2]+13.5,T[3]-.5,.6,.6)});
   ['Oct4','Sox2','Nanog','LIN28'].forEach((s,i)=>o.push({pos:V((i-1.5)*2.5,.0,0),text:s,dx:0,dy:-100,a:win(t,T[3]+.8+i*.5,T[4]-.5,.4,.5)}));
   [['Retrovirus<small>2006</small>',-3.1],['Adenovirus<small>2008</small>',0],['No viral factors<small>2009</small>',3.1]].forEach(([s,x],i)=>o.push({pos:V(x,0,0),text:s,dx:0,dy:-100,a:win(t,T[4]+2+i*4.2,T[5]-.5,.5,.6)}));
   o.push({pos:V(2.4,1.0,0),text:'Nobel Prize 2012<small>Yamanaka · Gurdon</small>',dx:80,dy:-60,a:win(t,T[5]+.8,c.dur,.6,.6)});o.push({pos:V(-2.4,.9,0),text:'Frog egg<small>nucleus reprogrammed</small>',dx:-60,dy:-60,a:win(t,T[5]+5,c.dur,.6,.6)});
   return o;}}}});
// ───────────────────────── s15 mouse to medicine
function buildMouse(){const g=new THREE.Group();const m=phys('#D9C6BC',{op:.32,rough:.3,clear:1,env:1.5,side:THREE.DoubleSide,emis:'#6a5048',emisI:.2});
 const body=new THREE.Mesh(organicSphere(1,[56,40],.04,1.2,3),m);body.scale.set(1.9,1.0,1.0);g.add(body);const head=new THREE.Mesh(organicSphere(.62,[40,28],.03,1.2,2),m);head.position.set(1.9,-.05,0);head.scale.set(1.25,.9,.85);g.add(head);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.CircleGeometry(.4,24),phys('#E8B2AC',{op:.5,side:THREE.DoubleSide,rough:.4}));e.position.set(1.55,.7,s*.4);e.rotation.y=s*.5;g.add(e);const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),phys('#1a0a10',{rough:.2,clear:1}));eye.position.set(2.35,.12,s*.32);g.add(eye);});
 const tail=new THREE.Mesh(tube([V(-1.8,-.1,0),V(-2.6,-.4,.2),V(-3.4,-.2,-.2),V(-4.1,.3,0)],.07,40,8),phys('#E8B2AC',{rough:.4,emis:'#6a2a28',emisI:.2}));g.add(tail);
 g.add(new THREE.Mesh(body.geometry,(()=>{const x=glowMat('#F2B69A',2.6,.9);return x;})())).scale.set(1.9,1.0,1.0);
 const gl=g.children[g.children.length-1];return g;}
D.push({id:'s15',tab:TAB.IPS,bg:['#130a18','#26102e','#0a050d'],build({g,cam}){
 const mouse=buildMouse();mouse.position.set(-2.6,-.3,0);mouse.scale.setScalar(.8);g.add(mouse);
 // sickle + normal blood cells inside mouse
 const rg=rbc(.16),rm=phys('#C2352B',{rough:.35,clear:.8,emis:'#5a0d08',emisI:.4,side:THREE.DoubleSide});const sg=new THREE.TorusGeometry(.17,.045,8,20,3.6);const sm_=phys('#8a1e1a',{rough:.4,clear:.5,emis:'#3a0808',emisI:.4});
 const cells=[];const R=rng(5);for(let i=0;i<18;i++){const sick=i<12;const m=new THREE.Mesh(sick?sg:rg,sick?sm_:rm);m.userData.p=V((R()-.5)*3.6,(R()-.5)*1.0,(R()-.5)*.9);m.userData.sick=sick;mouse.add(m);cells.push(m);}
 const skin=miniCell(.28,'#B8A8D8','#6F86A0',.6,true);skin.position.set(-.2,-.3,0);g.add(skin);const sk2=miniCell(.28,'#B8A8D8','#6F86A0',.6,true);g.add(sk2);
 const colony=[];for(let i=0;i<8;i++){const m=miniCell(.3,'#B7A0F0','#F2C17A',.55,true);const a=i/8*6.28,rr=i?.7:0;m.position.set(Math.cos(a)*rr,Math.sin(a)*rr*.8,0);colony.push(m);}const colG=new THREE.Group();colG.add(...colony);colG.position.set(.8,-.2,0);g.add(colG);
 const dn=dnaHelix(2.6,3.2,.3,C.cyan,C.coral);dn.position.set(3.8,-.2,0);dn.rotation.z=Math.PI/2;g.add(dn);const fix=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),phys('#8ACB9A',{rough:.3,clear:.8,emis:'#8ACB9A',emisI:.8}));g.add(fix);const bad=new THREE.Mesh(new THREE.SphereGeometry(.2,16,12),phys('#EE5050',{rough:.3,clear:.8,emis:'#EE5050',emisI:.8}));g.add(bad);
 const good=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(rg,rm);g.add(m);good.push(m);}
 // disease modelling: neurons from patient iPS
 const neu=buildCell({r:.7,memColor:'#B7A0F0',cytoColor:'#4a2a7a',nucColor:'#6C58B5',nucR:.38,mito:5,er:3,seed:92,op:.5,glow:'#B7A0F0'});addNeurites(neu,.56,'#B7A0F0');neu.position.set(0,0,0);g.add(neu);
 const drop=spark('#8ACB9A',.6);g.add(drop);
 const warn=new THREE.Mesh(new THREE.TorusGeometry(1.5,.03,8,60),new THREE.MeshBasicMaterial({color:'#EE5050',transparent:true,opacity:0,blending:THREE.AdditiveBlending}));g.add(warn);
 const f=cellField(g,10,20,[24,10,6],-4);const d=dust(500,[22,10,12],.06,'#ffd9c4',.5,16);g.add(d);
 return{update(t,c){
   const T=[0,1,2,3,4].map(i=>KEY(c,i));
   const A=(G,u)=>{G.visible=u>.01;fadeObj(G,u);};
   // one chain on a horizontal bench; camera pans
   rig(cam,[K(0,[-1.8,.3,14.5],[-1.8,0,0],32),K(T[1]+3,[-1.2,.3,13.5],[-1.2,0,0],32),K(T[1]+8,[1.2,.2,12.5],[1.2,0,0],32),K(T[1]+13,[3.2,.2,12.5],[3.2,0,0],32),K(T[2]-.5,[0,.2,15],[0,0,0],32),K(T[3],[0,.3,11.5],[0,0,0],32),K(T[4],[0,.2,12],[0,0,0],32),K(c.dur,[0,.2,12],[0,0,0],32)],t,.08);
   const pm=1-sm(t,T[3]-.8,1);const mv=win(t,0,T[3]-.5,.8,.8);A(mouse,mv);mouse.rotation.y=Math.sin(c.T*.3)*.15;
   cells.forEach((m,i)=>{const heal=sm(t,T[2]+.2,3);const isG=m.userData.sick&&heal>(i/12);const q=m.userData.p;m.position.set(q.x+Math.sin(c.T*.6+i)*.15,q.y,q.z);m.rotation.set(c.T*.5+i,c.T*.4,i);m.scale.setScalar(1);m.visible=true;
     if(m.userData.sick){m.material=heal>(i/12)?rm:sm_;m.geometry=heal>(i/12)?rg:sg;}});
   // step chain
   const s1=sm(t,T[1]+.5,1.2);skin.visible=s1>.01&&t<T[3];skin.position.set(lerp(-2.3,-1.4,sm(t,T[1]+4,2)),lerp(-.4,0,sm(t,T[1]+4,2)),0);skin.scale.setScalar(.01+s1);fadeObj(skin,s1*(1-sm(t,T[1]+6,1)));
   const s2=sm(t,T[1]+6,1.2);colG.visible=s2>.01&&t<T[3];colG.scale.setScalar(.01+s2);colG.position.x=.4;fadeObj(colG,s2*(1-sm(t,T[1]+10.5,1)));colG.rotation.y=c.T*.3;
   const s3=sm(t,T[1]+9.6,1.2);dn.visible=s3>.01&&t<T[3];dn.scale.setScalar(.01+s3);fadeObj(dn,s3*(1-sm(t,T[1]+14.5,1)));dn.position.x=2.6;dn.rotation.x=c.T*.4;
   const fx=sm(t,T[1]+12,1.2);bad.visible=s3>.01&&fx<1&&t<T[3];fix.visible=fx>.01&&t<T[3]&&s3>.01;[bad,fix].forEach(o=>{o.position.set(2.6,.55,.1);});bad.scale.setScalar(1-fx);fix.scale.setScalar(fx);
   const s4=sm(t,T[1]+15,1.2);good.forEach((m,i)=>{m.visible=s4>.01&&t<T[2]+1;const u=((c.T*.15+i/10)%1);m.position.set(lerp(3.4,-1.0,sm(t,T[2]-4+u*3,2.5)*1),Math.sin(i*2+c.T)*.5,Math.cos(i*3)*.4);m.rotation.set(c.T+i,c.T*.6,0);m.scale.setScalar(s4*(.8+.2*u));});
   // line 3: disease modelling neuron + drug
   const dm=win(t,T[3]-.4,T[4]-.5,1,1);A(neu,dm);neu.rotation.y=c.T*.2;drop.visible=dm>.01;drop.position.set(1.6+Math.sin(c.T)*.2,1.4,0);drop.material.opacity=.9*sm(t,T[3]+6,1);
   const wg=win(t,T[4]+3,c.dur,1,1);warn.material.opacity=.7*wg*(.7+.3*Math.sin(c.T*4));warn.visible=wg>.01;warn.position.set(0,0,0);warn.rotation.x=1.2;
   driftField(f,c.T);},
  beats(c){const G=[{h:'MOUSE MODEL',items:['1  Skin cells from the tail tip','2  Reprogram + correct the mutation','3  Differentiate → transfuse','Disease modelling','Pitfalls']}];const dd={groups:G,crumb:'From mouse to medicine'};
   return[{...dd,t:0,eye:'Experiment from the lecture',title:'Sickle cell anaemia in mice',body:'Does iPS technology work as a <b>therapy</b>? Here is the lecture’s experiment.',act:G[0].items[0],sc:['5 cm','—',70]},
    {...dd,t:KEY(c,1),eye:'Steps 1–3',title:'Cure from its own cells',body:'<ul><li>Skin cells from the <b>tail tip</b> of the sick mouse</li><li>Reprogrammed to iPS cells; the mutation was <b>corrected</b></li><li>Differentiated into haematopoietic cells and <b>transfused back</b> — the mouse recovered</li></ul>',act:G[0].items[1],sc:['20 µm','1.4k×',70]},
    {...dd,t:KEY(c,2),eye:'Why it works',title:'Autologous therapy',body:'Rejection has a <b>very low chance</b>: the genetic material came from the mouse itself. The dream of patient-specific therapy.',act:G[0].items[2],sc:['5 cm','—',70]},
    {...dd,t:KEY(c,3),eye:'Another gift',title:'Disease modelling',body:'Take skin cells from a patient with a genetic disease, make iPS cells, differentiate them into the affected tissue — then <b>study the disease and test drugs</b> in a dish.',act:G[0].items[3],sc:['20 µm','1.4k×',70]},
    {...dd,t:KEY(c,4),eye:'Honest limits',title:'The pitfalls',body:'Several difficulties must be overcome. Like embryonic cells, iPS cells must be <b>fully characterised</b> before they can be a patient-specific therapy.',act:G[0].items[4],sc:['20 µm','1.4k×',70]}];},
  labels(c){const t=c.t,o=[];const T=[0,1,2,3,4].map(i=>KEY(c,i));
   o.push({pos:V(-2.6,.8,0),text:'Sickle-cell mouse<small>sickled red cells</small>',dx:60,dy:-90,a:win(t,.6,T[1]+.1,.6,.6)});
   o.push({pos:V(-1.4,0,0),text:'Skin cell<small>tail tip</small>',dx:-60,dy:-80,a:win(t,T[1]+1,T[1]+6,.5,.5)});o.push({pos:V(.8,.2,0),text:'iPS cells<small>patient’s own</small>',dx:20,dy:-90,a:win(t,T[1]+6.6,T[1]+10,.5,.5)});
   o.push({pos:V(2.6,.55,.1),text:'Mutation corrected',dx:60,dy:-80,a:win(t,T[1]+12.2,T[2]-.5,.5,.5)});
   o.push({pos:V(-2.6,.8,0),text:'Healthy red cells<small>mouse recovers</small>',dx:60,dy:-90,a:win(t,T[2]+2,T[3]-.5,.6,.6)});
   o.push({pos:V(0,1.4,0),text:'Patient-derived neuron<small>disease in a dish</small>',dx:90,dy:-60,a:win(t,T[3]+.8,T[4]-.5,.6,.6)});o.push({pos:V(1.6,1.4,0),text:'Test a drug',dx:70,dy:-30,a:win(t,T[3]+6,T[4]-.5,.6,.6)});
   return o;}}}});
// ───────────────────────── s16 timeline
const EV=[['1981','Embryonic stem cells identified in mice','Martin Evans · Cambridge'],['1997','Dolly the sheep','Ian Wilmut and colleagues · Roslin Institute'],['1998','Human ES cells isolated','James Thomson · John Gearhart'],['2001','US federal funding restricted','The “Bush controversy”'],['2006','Induced pluripotent stem cells','Shinya Yamanaka · Kyoto University'],['2009','Restrictions eased','Under President Obama'],['2010','Spinal cord injury treated with hESCs','First clinical use'],['2012','Blindness treated with hESCs','—'],['2014','First human trials with iPS cells','—'],['2026','First conditional iPS approvals, Japan','Beyond your slides']];
D.push({id:'s16',tab:TAB.HIS,bg:['#140a14','#27102a','#0a050c'],build({g,cam}){
 const pts=EV.map((e,i)=>V((i-4.5)*2.2,Math.sin(i*.9)*1.1,Math.cos(i*.7)*.8));const curve=new THREE.CatmullRomCurve3(pts);
 g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,200,.03,8),new THREE.MeshBasicMaterial({color:'#F2B69A',transparent:true,opacity:.55,blending:THREE.AdditiveBlending})));
 const nodes=pts.map((p,i)=>{const gr=new THREE.Group();gr.position.copy(p);const col=[C.membrane,'#E8C477','#B7A0F0','#EE7F6B','#8ACB9A','#F2B69A','#63D2E0','#F2C17A','#B7A0F0','#E8C477'][i];
  const core=miniCell(.38,col,'#fff0cc',.5,true);gr.add(core);const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.015,8,48),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,blending:THREE.AdditiveBlending}));ring.rotation.x=1.2;gr.add(ring);g.add(gr);return gr;});
 const f=cellField(g,12,21,[26,10,6],-4);const d=dust(600,[26,12,12],.06,'#ffd9c4',.5,17);g.add(d);
 const T=null;
 return{update(t,c){
   const ev=[KEY(c,1),KEY(c,1,.45),KEY(c,1,.75),KEY(c,2),KEY(c,2,.7),KEY(c,2,.88),KEY(c,3),KEY(c,3,.4),KEY(c,3,.8),KEY(c,4)];
   const k=ev.filter(x=>t>=x).length-1;const kk=Math.max(0,k);
   const camT=[];for(let i=0;i<ev.length;i++)camT.push(K(ev[i]-.8,[pts[i].x,pts[i].y+.2,9.5],[pts[i].x+.4,pts[i].y,0],32));
   rig(cam,[K(0,[-5,.6,15],[-3,0,0],32),...camT,K(c.dur,[pts[9].x,pts[9].y+.2,9.5],[pts[9].x+.4,pts[9].y,0],32)],t,.06);
   nodes.forEach((n,i)=>{const on=sm(t,i===0?.2:ev[i]-1.2,1.2);const act=i===kk?1:0;n.scale.setScalar(.4+on*.6+(act?.18+.04*Math.sin(c.T*3):0));n.children[0].rotation.y=c.T*.3+i;n.children[1].rotation.z=c.T*.4;fadeObj(n,.25+.75*on);});
   driftField(f,c.T);},
  beats(c){const ev=[KEY(c,1),KEY(c,1,.45),KEY(c,1,.75),KEY(c,2),KEY(c,2,.7),KEY(c,2,.88),KEY(c,3),KEY(c,3,.4),KEY(c,3,.8),KEY(c,4)];const G=[{h:'TIMELINE',items:EV.map(e=>e[0])}];
   const b=[{t:0,eye:'History',title:'The story on a timeline',body:'A little over four decades, from mouse embryos to the clinic.',groups:G,act:'1981',crumb:'Timeline',sc:['—','',60]}];
   EV.forEach((e,i)=>b.push({t:ev[i],eye:e[0],title:e[1],body:e[2]==='—'?'':e[2]+(i===3?'. A reminder that this science is as much about ethics and policy as about biology.':''),link:i===9?'When does research become technology? Slowly, and with confirmatory evidence.':'',groups:G,act:e[0],crumb:'Timeline',sc:['—','',60]}));
   return b;},
  labels(c){const o=[];const ev=[KEY(c,1),KEY(c,1,.45),KEY(c,1,.75),KEY(c,2),KEY(c,2,.7),KEY(c,2,.88),KEY(c,3),KEY(c,3,.4),KEY(c,3,.8),KEY(c,4)];
   EV.forEach((e,i)=>{const nxt=i<9?ev[i+1]:c.dur;o.push({pos:V((i-4.5)*2.2,Math.sin(i*.9)*1.1+.9,Math.cos(i*.7)*.8),text:e[0],dx:0,dy:-40,a:win(c.t,ev[i]-.5,nxt+1.5,.5,.8)});});return o;}}}});
// ───────────────────────── s17 promise & obstacles
D.push({id:'s17',tab:TAB.HIS,bg:['#190b12','#34131c','#0f060a'],build({g,cam}){
 // tissue sheet of hex cells with a damaged hole
 const sheet=new THREE.Group();sheet.scale.setScalar(.56);sheet.position.set(-.5,0,0);const R=rng(4);const cells=[];const hole=(x,y)=>Math.hypot(x+.4,y-.1)<1.35;
 for(let j=-5;j<=5;j++)for(let i=-8;i<=8;i++){const x=i*.62+(j%2?.31:0),y=j*.54;if(Math.hypot(x,y)>4.6)continue;const h=hole(x,y);const col=['#E8A68E','#EE7F6B','#F2B69A'][(i+j+9)%3];const m=miniCell(.27,col,'#F2C17A',.5,false);m.position.set(x,y,(R()-.5)*.1);m.userData.h=h;sheet.add(m);cells.push(m);
   if(h)m.visible=false;}
 g.add(sheet);sheet.rotation.x=-.25;
 const newc=[];for(let k=0;k<26;k++){const a=R()*6.28,rr=Math.sqrt(R())*1.1;const m=miniCell(.25,'#B7A0F0','#F2C17A',.6,true);m.userData.t=V(-.4+Math.cos(a)*rr,.1+Math.sin(a)*rr*.9,0);m.userData.s=V((R()-.5)*14,5+R()*3,3+R()*3);sheet.add(m);newc.push(m);}
 const qs=[0,1,2,3].map(i=>{const s=spark('#F2B69A',1.2);g.add(s);return s;});
 const f=cellField(g,8,22,[24,10,6],-4);const d=dust(500,[20,10,12],.06,'#ffd9c4',.5,18);g.add(d);
 return{update(t,c){
   rig(cam,[K(0,[0,.5,14],[0,0,0],32),K(c.dur,[.4,.2,12.5],[0,0,0],32)],t,.1);
   const fill=sm(t,KEY(c,1,.1),9);newc.forEach((m,i)=>{const u=clamp(fill*1.3-(i/26)*.3);m.position.lerpVectors(m.userData.s,m.userData.t,easeIO(u));m.scale.setScalar(.3+u*.7);const col=new THREE.Color('#B7A0F0').lerp(new THREE.Color('#EE7F6B'),clamp(u*1.4-.4));m.children[0].material.color.copy(col);m.children[0].material.emissive.copy(col);m.children[1].material.uniforms.col.value.copy(col);fadeObj(m,t>KEY(c,0)?Math.min(1,u*5):0);});
   sheet.rotation.y=Math.sin(c.T*.2)*.12;
   const q=sm(t,KEY(c,2),1.5);qs.forEach((s,i)=>{const a=i/4*6.28+.4;s.position.set([2.6,-2.6,-2.6,2.6][i],[2.0,2.0,-2.0,-2.0][i],1.2);s.visible=q*(sm(t,KEY(c,2,.15)+i*3,1)>.01?1:0)>.01;s.material.opacity=.9*sm(t,KEY(c,2,.1)+i*2.6,1)*q;});
   driftField(f,c.T);},
  beats(c){const G=[{h:'THE GOAL',items:['Cell replacement','The promise','The obstacles']}];const dd={groups:G,crumb:'Promise & obstacles'};
   return[{...dd,t:0,eye:'The goal',title:'Replace what cannot self-repair',body:'Promote <b>cell replacement</b> in organs that are damaged and cannot repair themselves.',act:'Cell replacement',sc:['2 mm','45×',60]},
    {...dd,t:KEY(c,1),eye:'The promise',title:'A wide range of uses',body:'<ul><li>Replace tissues and organs</li><li>Repair defective cell types</li><li>Study differentiation, development and gene control</li><li>Toxicity testing and drug testing</li><li>Understand and prevent birth defects</li></ul>Most of these are <b>research tools</b>, not transplants.',act:'The promise',sc:['2 mm','45×',60]},
    {...dd,t:KEY(c,2),eye:'The obstacles',title:'Four open questions',body:'<ul><li>Finding the <b>right type</b> of stem cell</li><li>Fully <b>differentiating</b> it into the desired cell</li><li>Putting it in the <b>right place</b></li><li>Will it <b>perform the function</b>?</li></ul>For many cell types, differentiation protocols have not even been developed.',act:'The obstacles',sc:['2 mm','45×',60]}];},
  labels(c){const o=[];const t=c.t;o.push({pos:V(-.9,.04,0),text:'Damaged tissue<small>cannot repair itself</small>',dx:-80,dy:-90,a:win(t,.8,KEY(c,1,.3),.6,.8)});
   o.push({pos:V(-.9,.45,0),text:'Replacement cells<small>from stem cells</small>',dx:90,dy:-100,a:win(t,KEY(c,1,.4),KEY(c,2),.6,.8)});
   [['Right cell type?',0],['Complete differentiation?',1],['Right place?',2],['Right function?',3]].forEach(([s,i])=>o.push({pos:V([2.6,-2.6,-2.6,2.6][i],[2.0,2.0,-2.0,-2.0][i],1.2),text:s,dx:[-60,60,60,-60][i],dy:[-30,-30,30,30][i],a:win(t,KEY(c,2,.1)+i*2.6,c.dur,.5,.6)}));return o;}}}});
// ───────────────────────── s18 quiz
const OPT=(arr,ok)=>arr.map((x,i)=>`<div class="opt${ok===null?'':(i===ok?' ok':' dim')}"><b>${'ABCD'[i]}</b><span>${x}</span></div>`).join('');
const Q=[
 {q:'Which of the following are pluripotent stem cells?',o:['Cells that can become any adult cell type, forming an entire organism','Cells with limited potential, forming only multiple adult cell types','Cells without the ability for self-renewal','Cells that can form all differentiated cell types except placenta'],a:3,why:'A is totipotent, B multipotent, C is not a stem cell.'},
 {q:'An important limitation of using cloned ESCs clinically?',o:['Immune rejection','Produce a limited number of cell types','Destruction of human embryos','Difficult to grow in the laboratory'],a:2,why:'Cloned cells match the patient, so rejection is not the main problem.'},
 {q:'What are the Yamanaka factors?',o:['Oct3/4, Sox2, Klf4, c-Myc','Growth factors','Cytokines','Oct3/4, Sox2, Nanog'],a:0,why:'D is the Thomson combination, missing LIN28.'},
 {q:'Mesenchymal stem cells are examples of:',o:['Pluripotent stem cells','Multipotent stem cells','Totipotent stem cells','Induced pluripotent stem cells (iPS)'],a:1,why:'Multipotent.'}];
D.push({id:'s18',tab:TAB.REV,bg:['#170a12','#2e1120','#0c050a'],build({g,cam}){
 const hero=[new THREE.Group(),new THREE.Group(),new THREE.Group(),new THREE.Group()];hero.forEach(h=>g.add(h));
 const bl=buildBlasto(1.6,{clip:planes,nT:90});hero[0].add(bl);
 const egg=buildCell({r:1.7,memColor:'#F6D9C4',glow:'#F6D9C4',nucColor:'#B9703B',nucR:.28,mito:14,er:6,seed:63,op:.3,cytoColor:'#d9a07a'});hero[1].add(egg);const dest=[];for(let i=0;i<30;i++){const s=spark('#ff9a8a',.35);hero[1].add(s);dest.push(s);}
 const dn=dnaHelix(5,4.2,.5,C.cyan,C.coral);hero[2].add(dn);const fc=[['#EE7F6B'],['#63D2E0'],['#8ACB9A'],['#B7A0F0']].map(([col],i)=>{const m=ballStick(14,.13,i+40,[col,'#F4ECE6',col,'#8a8f98']);m.add(spark(col,1.8));hero[2].add(m);return m;});
 const msc=buildCell({r:1.2,memColor:'#EEDFA8',glow:'#E8C477',glowI:1.4,mito:9,er:4,seed:30,op:.36});hero[3].add(msc);const kids=[['#F4ECE6',V(-2.6,1.2,0)],['#7BB8E6',V(-2.8,0,0)],['#F2D06A',V(-2.6,-1.2,0)]].map(([col,p])=>{const m=miniCell(.38,col,'#fff0cc',.7,true);m.position.copy(p);hero[3].add(m);return m;});
 const f=cellField(g,10,23,[24,10,6],-4);const d=dust(500,[20,10,12],.06,'#ffd9c4',.5,19);g.add(d);
 return{update(t,c){
   const q=[[1,2],[3,4],[5,6],[7,8]];
   hero.forEach((h,i)=>{const a=KEY(c,q[i][0]),b=i<3?KEY(c,q[i+1][0]):c.dur+1;const u=win(t,a-.3,b-.2,1,1);h.visible=u>.01;fadeObj(h,u);h.position.x=-.4;});
   rig(cam,[K(0,[0,.2,15],[0,0,0],32),K(c.dur,[.4,.4,14],[0,0,0],32)],t,.12);
   bl.rotation.y=c.T*.25;bl.rotation.x=.25;const cu=sm(t,KEY(c,2),1.5);if(cu>.01&&t<KEY(c,3))setCut(.5,.22,.83,lerp(4,.0,cu));else noCut();
   egg.rotation.y=c.T*.2;const bk=sm(t,KEY(c,4),3);dest.forEach((s,i)=>{const a=i/30*6.28;s.visible=bk>.01;s.position.set(Math.cos(a)*(1.8+bk*2.5),Math.sin(a*1.7)*(1.8+bk*2),Math.sin(a*2.3)*1.5);s.material.opacity=(1-bk)*.9*(bk>0?1:0);});
   dn.rotation.y=c.T*.3;fc.forEach((m,i)=>{const a=c.T*.5+i/4*6.28;const on=sm(t,KEY(c,6)-.2,1.2);m.position.set(Math.cos(a)*(2.8-.0*on),Math.sin(a*.7)*1.0+(i-1.5)*.5,Math.sin(a)*1.6);m.scale.setScalar(.8+on*.3);m.rotation.y=c.T+i;});
   msc.rotation.y=c.T*.2;kids.forEach((k,i)=>{const on=sm(t,KEY(c,8)-.2+i*.3,1.2);k.scale.setScalar(.01+on);});
   driftField(f,c.T);},
  beats(c){const G=[{h:'QUESTIONS',items:['Question 1','Question 2','Question 3','Question 4']}];const dd=(i)=>({groups:G,crumb:'Test yourself',act:G[0].items[i],sc:['—','',60]});
   const b=[{...dd(0),t:0,eye:'Review',title:'Test yourself',body:'Four multiple-choice questions from your lecture. <b>Pause the video</b> whenever you like.'}];
   Q.forEach((x,i)=>{const L=[1,3,5,7][i];b.push({...dd(i),small:1,t:KEY(c,L),eye:'Question '+(i+1),title:x.q,body:OPT(x.o,null)});b.push({...dd(i),small:1,t:KEY(c,L+1)-.1,eye:'Answer '+'ABCD'[x.a],title:x.q,body:OPT(x.o,x.a)+`<div style="margin-top:10px;font-size:21px;color:#F2B69A">${x.why}</div>`});});
   b.forEach(x=>{if(x.title&&x.title.length>40)x.title2=1;});return b;},
  labels(c){const o=[];const t=c.t;
   o.push({pos:V(-1.0,1.2,-1),text:'Inner cell mass<small>pluripotent: not the placenta</small>',dx:-30,dy:-110,a:win(t,KEY(c,2),KEY(c,3)-.3,.6,.6)});
   o.push({pos:V(-.4,-2.2,0),text:'Cloned embryo<small>destroyed to obtain the cells</small>',dx:60,dy:30,a:win(t,KEY(c,4),KEY(c,5)-.3,.6,.6)});
   o.push({pos:V(0,2.6,0),text:'Oct4 · Sox2 · Klf4 · c-Myc',dx:80,dy:-60,a:win(t,KEY(c,6),KEY(c,7)-.3,.6,.6)});
   o.push({pos:V(-.4,1.6,0),text:'Mesenchymal stem cell<small>multipotent</small>',dx:100,dy:-80,a:win(t,KEY(c,8),c.dur,.6,.6)});return o;}}}});
// ───────────────────────── s19 recap
D.push({id:'s19',tab:TAB.REV,bg:['#150a12','#2b1020','#0c050a'],build({g,cam}){
 const ring=new THREE.Group();g.add(ring);const items=[];
 const add=(o,a,r)=>{o.userData.a=a;o.userData.r=r;ring.add(o);items.push(o);};
 const hero=buildCell({r:1.5,memColor:'#9FB9CF',seed:3,mito:12});hero.position.set(0,0,0);g.add(hero);
 add(buildBlasto(.7,{nT:50}),0,4.1);const a1=buildCell({r:.6,memColor:'#7FE0EE',glow:'#63D2E0',glowI:1.4,mito:5,er:2,seed:22,op:.36});add(a1,1,4.1);
 const dn=dnaHelix(2.2,2.4,.3,C.cyan,C.coral);dn.rotation.z=.6;add(dn,2,4.1);const ip=new THREE.Group();[[0,0],[.5,.2],[-.5,.2],[.1,.6],[.1,-.5]].forEach(([x,y])=>{const m=miniCell(.28,'#B7A0F0','#F2C17A',.55,true);m.position.set(x,y,0);ip.add(m);});add(ip,3,4.1);
 const egg=buildCell({r:.7,memColor:'#F6D9C4',glow:'#F6D9C4',nucColor:'#B9703B',nucR:.3,mito:6,seed:63,op:.3});add(egg,4,4.1);const ba=buildCell({r:.55,memColor:'#EEDFA8',glow:'#E8C477',mito:4,seed:5,op:.36});add(ba,5,4.1);
 const f=cellField(g,12,24,[24,10,8],-5);const d=dust(700,[22,12,14],.07,'#ffd9c4',.6,20);g.add(d);
 return{update(t,c){
   rig(cam,[K(0,[0,.4,15],[0,0,0],32),K(KEY(c,3),[2,1.2,15],[0,0,0],32),K(KEY(c,6),[0,.6,13.5],[0,0,0],32),K(KEY(c,7),[0,.2,11],[0,0,0],32),K(c.dur,[0,0,16],[0,0,0],32)],t,.1);
   const k=sm(t,KEY(c,2)-.5,1.5);hero.rotation.y=c.T*.2;
   items.forEach((o,i)=>{const a=c.T*.18+i/6*6.28;o.position.set(Math.cos(a)*o.userData.r*1.0,Math.sin(a*1.0)*.9,Math.sin(a)*2.2-1);o.rotation.y=c.T*.3+i;o.scale.setScalar(k*(.5+.5*Math.sin(c.T*.6+i)*.1+.5));});
   driftField(f,c.T);},
  beats(c){const dd={groups:[{h:'RECAP',items:['Self-renewal + differentiation','Potency','Sources','Nuclear transfer & iPS','The goal']}],crumb:'Recap'};
   const mk=(t,i,eye,title,body)=>({...dd,t,eye,title,body,act:dd.groups[0].items[i],sc:['—','',60]});
   return[mk(0,2,'Short answers','Sources of stem cells','<ul><li><b>Adult</b>: bone marrow · placenta / umbilical cord · mesenchymal stem cells</li><li><b>Embryonic</b>: IVF embryos · aborted embryos · cloned embryos</li></ul>'),
    mk(KEY(c,1),2,'Short answer','Challenges of ESCs','<ul><li>Teratoma risk</li><li>Immune rejection</li></ul>Plus: chromosomal abnormalities, xenotransplantation risk from mouse feeders, and the need for controlled differentiation.'),
    mk(KEY(c,2),0,'The whole lecture','In a few sentences',''),
    mk(KEY(c,3),1,'Recap 1','Balance and potency','A stem cell <b>renews itself and differentiates</b>; the balance is tissue homeostasis. Potency narrows: <b>totipotent → pluripotent → multipotent → oligopotent → unipotent</b>.'),
    mk(KEY(c,4),2,'Recap 2','Embryonic vs adult','<ul><li><b>Embryonic</b>: plentiful, pluripotent — but rejection, ethics, teratoma</li><li><b>Adult</b>: no rejection, no ethical problems — but few, and limited</li></ul>'),
    mk(KEY(c,5),3,'Recap 3','Nuclear transfer and iPS','<ul><li><b>Nuclear transfer</b>: patient-matched ES cells, but destroys an embryo</li><li><b>iPS cells</b>: Oct4, Sox2, Klf4, c-Myc — pluripotency without embryos</li></ul>'),
    mk(KEY(c,6),4,'The goal','Replace what the body cannot repair',''),
    mk(KEY(c,7),4,'Thank you','Good luck','Go back to your slides now, and you will see every page in a new light.')];},
  labels(c){return[]}}}});
