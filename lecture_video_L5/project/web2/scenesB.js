import {THREE,clamp,lerp,easeIO,prog,sm,V,rng,fadeObj,KEY,rig,K,win,worldOf,lerpV,bez,TAB} from './h.js';
import {buildCell,miniCell,dust,glowMat,phys,spark,TEX,C,cuboidSphere,organicSphere,addNeurites,rbc,tube,instanced,mx,onSphere,buildBlasto,dnaHelix,lipidSheet,ribbonProtein,ballStick,planes,quatTo,Y,plate,fbm} from './kit.js';
import {cellField,driftField,setCut,noCut} from './scenesA.js';
export const B=[];
const line=(a,b,col='#F2B69A',op=.55)=>{const geo=tube([a,a.clone().lerp(b,.5).add(V(0,0,0)),b],.022,24,6);const m=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});m.userData.base=op;return new THREE.Mesh(geo,m);};
// ───────────────────────── s07 potency tree
B.push({id:'s07',tab:TAB.POT,bg:['#190a13','#2d1020','#0d050a'],build({g,cam}){
 const N={};const mkN=(k,p,col,r,big=false)=>{const c=big?buildCell({r,memColor:col,glow:col,glowI:1.4,mito:5,er:2,seed:r*10,op:.36}):miniCell(r,col,'#E9C27B',.6,true);c.position.copy(p);g.add(c);N[k]=c;return c;};
 mkN('root',V(0,-3.2,0),'#B7A0F0',.62,true);mkN('multi',V(0,-1.1,0),'#7FE0EE',.52,true);
 mkN('lymph',V(-1.9,.9,0),'#8ACB9A',.4);mkN('myel',V(1.9,.9,0),'#F2C17A',.4);
 mkN('b',V(-2.7,2.9,0),'#C8E8CE',.26);mkN('t',V(-1.1,2.9,0),'#C8E8CE',.26);mkN('rbc',V(1.1,2.9,0),'#E4706A',.26);mkN('gran',V(2.7,2.9,0),'#F7DFA8',.26);
 mkN('msc',V(-3.4,-1.1,0),'#EE7F6B',.4);mkN('mus',V(-3.4,1.1,0),'#EE7F6B',.28);
 const E=[['root','multi'],['multi','lymph'],['multi','myel'],['lymph','b'],['lymph','t'],['myel','rbc'],['myel','gran'],['root','msc'],['msc','mus']];
 const ed=E.map(([a,b])=>{const l=line(N[a].position,N[b].position);g.add(l);return {l,a,b};});
 const f=cellField(g,12,13,[20,10,6],-4);const d=dust(400,[18,10,12],.06,'#ffd9c4',.5,8);g.add(d);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.02,8,64),new THREE.MeshBasicMaterial({color:'#F2B69A',transparent:true,opacity:.9,blending:THREE.AdditiveBlending}));g.add(ring);
 return{update(t,c){
   const sh=(k,a)=>{const u=sm(t,a,1.2);N[k].visible=u>.01;N[k].scale.setScalar(.01+u);N[k].rotation.y=c.T*.2;fadeObj(N[k],u);return u;};
   sh('root',0);sh('multi',KEY(c,1,.0));const a1=KEY(c,1,.35);sh('lymph',KEY(c,2));sh('myel',KEY(c,2,.4));sh('b',KEY(c,2,.8));sh('t',KEY(c,2,.8));sh('rbc',KEY(c,2,.9));sh('gran',KEY(c,2,.9));sh('msc',KEY(c,3));sh('mus',KEY(c,3,.5));
   ed.forEach(e=>{const u=Math.min(N[e.a].visible?1:0,N[e.b].scale.x>.5?1:0);fadeObj(e.l,u*.9);});
   const tgt=[N.root,N.multi,N.lymph,N.msc,N.root][Math.min(4,[0,1,2,3,4].filter(i=>t>=KEY(c,i)).length-1)];
   const hi=t<KEY(c,1)?N.root:t<KEY(c,2)?N.multi:t<KEY(c,3)?N.lymph:t<KEY(c,4)?N.mus:N.root;ring.position.lerp(hi.position,.2);ring.scale.setScalar(t<KEY(c,4)?(hi===N.root?1:.9):3.6);ring.rotation.x=1.2;ring.rotation.y=c.T*.4;ring.visible=true;
   rig(cam,[K(0,[0,-.2,14],[0,0,0],32),K(c.dur,[.4,.3,13.4],[-.2,.1,0],32)],t,.2);driftField(f,c.T);},
  beats(c){const G=[{h:'POTENCY',items:['Pluripotent','Multipotent','Oligopotent','Unipotent']}];const dd={groups:G,crumb:'Potency narrows'};
   return[{...dd,t:0,eye:'Like a tree',title:'Potency narrows',body:'As development continues, potency narrows. The trunk is the stem cell; the branches are the cell types it can reach.',act:'Pluripotent',sc:['30 µm','900×',70]},
    {...dd,t:KEY(c,1),eye:'Multipotent',title:'A related family',body:'Produces a closely related family of cells. Example: the <b>haematopoietic stem cell</b> gives every blood cell type.',act:'Multipotent',sc:['30 µm','900×',70]},
    {...dd,t:KEY(c,2),eye:'Oligopotent',title:'Only a few types',body:'Gives a few cell types, e.g. the <b>lymphoid</b> or the <b>myeloid</b> stem cell.',act:'Oligopotent',sc:['30 µm','900×',70]},
    {...dd,t:KEY(c,3),eye:'Unipotent',title:'Just one',body:'Makes only one cell type. The lecture’s example: the <b>muscle stem cell</b>.',act:'Unipotent',sc:['30 µm','900×',70]},
    {...dd,t:KEY(c,4),eye:'Broad to narrow',title:'Say it in order',body:'<ul><li><b>Totipotent</b> — everything</li><li><b>Pluripotent</b> — three germ layers</li><li><b>Multipotent</b> — a family</li><li><b>Oligopotent</b> — a few</li><li><b>Unipotent</b> — one</li></ul>',act:'Pluripotent',sc:['30 µm','900×',70]}];},
  labels(c){const t=c.t,o=[];const P=(k)=>N[k].position;
   o.push({pos:P('root').clone().add(V(.5,.3,0)),text:'Stem cell<small>trunk</small>',dx:80,dy:30,a:win(t,.5,KEY(c,4),.6,.5)});
   o.push({pos:P('multi').clone().add(V(.45,.2,0)),text:'Haematopoietic stem cell<small>multipotent</small>',dx:80,dy:30,a:win(t,KEY(c,1,.3),KEY(c,4),.6,.5)});
   o.push({pos:P('lymph').clone().add(V(-.3,.3,0)),text:'Lymphoid<small>oligopotent</small>',dx:-30,dy:-40,a:win(t,KEY(c,2,.2),KEY(c,4),.6,.5)});
   o.push({pos:P('myel').clone().add(V(.3,.3,0)),text:'Myeloid<small>oligopotent</small>',dx:30,dy:-40,a:win(t,KEY(c,2,.5),KEY(c,4),.6,.5)});
   o.push({pos:P('mus').clone().add(V(-.2,.2,0)),text:'Muscle stem cell<small>unipotent</small>',dx:-40,dy:-40,a:win(t,KEY(c,3,.5),KEY(c,4),.6,.5)});
   o.push({pos:P('rbc').clone().add(V(0,.35,0)),text:'Blood cells',dx:40,dy:-60,a:win(t,KEY(c,2,.9),KEY(c,3),.6,.5)});
   return o;}}}});
// ───────────────────────── s08 sources
B.push({id:'s08',tab:TAB.SRC,bg:['#190c12','#33141c','#0e060a'],build({g,cam}){
 const ped=(x)=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.7,.22,64),phys('#2a1218',{rough:.25,metal:.6,clear:1,env:1.4}));p.position.set(x,-2.1,0);g.add(p);const r=new THREE.Mesh(new THREE.TorusGeometry(1.52,.025,8,80),new THREE.MeshBasicMaterial({color:'#F2B69A',transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));r.rotation.x=Math.PI/2;r.position.set(x,-1.98,0);g.add(r);};
 [-6.4,0,6.4].forEach(ped);
 const emb=buildBlasto(1.0,{nT:70});emb.position.set(-6.4,-.4,0);g.add(emb);
 const ad=buildCell({r:.95,memColor:'#7FE0EE',glow:'#63D2E0',glowI:1.5,mito:7,er:4,seed:41,op:.34});ad.position.set(0,-.4,0);g.add(ad);
 const col=new THREE.Group();col.position.set(6.4,-.5,0);g.add(col);const R=rng(3);[[0,0,0],[.7,.15,.2],[-.65,.2,-.1],[.15,.8,.1],[.1,-.65,.15],[-.55,-.55,0],[.65,-.6,.05],[-.2,.1,.65]].forEach((p,i)=>{const m=miniCell(.38,'#B7A0F0','#F2C17A',.55,true);m.position.set(p[0]*1.05,p[1]*1.05,p[2]*1.05);col.add(m);});
 const f=cellField(g,10,14,[22,10,6],-4);const d=dust(400,[20,10,12],.06,'#ffd9c4',.5,9);g.add(d);
 return{update(t,c){
   const a=[0,KEY(c,1),KEY(c,2),KEY(c,3)];
   const cx=t<KEY(c,1)?0:t<KEY(c,2)?lerp(0,0,1):0;
   rig(cam,[K(0,[0,.4,17],[0,-.5,0],32),K(KEY(c,1)-.5,[0,.2,17],[0,-.5,0],32),K(KEY(c,1)+1.5,[0,.1,9.5],[0,-.4,0],32),K(KEY(c,2)-.6,[0,.1,9.5],[0,-.4,0],32),K(KEY(c,2)+1.5,[-6.4,.2,9.5],[-6.4,-.4,0],32),K(KEY(c,3)-.6,[-6.4,.2,9.5],[-6.4,-.4,0],32),K(KEY(c,3)+1.5,[6.4,.2,9.5],[6.4,-.4,0],32),K(c.dur,[6.4,.2,9.5],[6.4,-.4,0],32)],t,.1);
   emb.rotation.y=t*.25;emb.rotation.x=.2;ad.rotation.y=t*.2;col.rotation.y=t*.22;
   const cut=sm(t,KEY(c,2)+3,1.6);if(cut>.01&&t<KEY(c,3)-.5)setCut(.5,.22,.83,lerp(3,0.0,cut)+emb.position.x*0.0);else noCut();
   driftField(f,c.T);},
  beats(c){const G=[{h:'SOURCE',items:['Adult (tissue-specific)','Embryonic','Induced (iPS)']}];const dd={groups:G,crumb:'Classification by source'};
   return[{...dd,t:0,eye:'Source',title:'Where did the cell come from?',body:'Potency tells us <b>what</b> a cell can become. Source tells us <b>where</b> it came from: embryonic, adult, or induced pluripotent.',act:'Embryonic',sc:['50 µm','700×',70]},
    {...dd,t:KEY(c,1),eye:'Multipotent',title:'Adult stem cells',body:'<ul><li>Few in number, harder to isolate</li><li><b>No</b> immune rejection (autologous)</li><li><b>No</b> ethical concerns</li><li>Found in mature tissues, umbilical cord, placenta</li></ul>',act:'Adult (tissue-specific)',sc:['10 µm','2k×',60]},
    {...dd,t:KEY(c,2),eye:'Pluripotent',title:'Embryonic stem cells',body:'<ul><li>A large number can be harvested</li><li>Possible <b>immune rejection</b> (someone else’s genome)</li><li><b>Ethical concerns</b>: embryo destruction</li></ul>',act:'Embryonic',sc:['50 µm','700×',70]},
    {...dd,t:KEY(c,3),eye:'Pluripotent',title:'iPS cells',body:'Take an ordinary adult cell and <b>reprogram</b> it back to an embryonic-like state. Pluripotency — without an embryo.',act:'Induced (iPS)',sc:['20 µm','1.4k×',70]}];},
  labels(c){const t=c.t,o=[];
   o.push({pos:V(-6.4,1.5,0),text:'Embryonic<small>pluripotent</small>',dx:-20,dy:-70,a:win(t,KEY(c,0,.5),KEY(c,1)-.4,.5,.5)});
   o.push({pos:V(0,1.4,0),text:'Adult<small>multipotent</small>',dx:60,dy:-60,a:win(t,KEY(c,1,.1),KEY(c,2)-.4,.5,.5)});
   o.push({pos:V(-6.4,1.3,0),text:'Embryonic stem cells<small>pluripotent</small>',dx:-30,dy:-80,a:win(t,KEY(c,2,.2),KEY(c,3)-.4,.5,.5)});
   o.push({pos:V(6.4,.9,0),text:'iPS cells<small>reprogrammed adult cells</small>',dx:-20,dy:-90,a:win(t,KEY(c,3,.1),c.dur,.5,.5)});
   return o;}}}});
// ───────────────────────── s09 ESC culture
function makeDish(nFeeder,seed){const g=new THREE.Group();const R=rng(seed);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,.16,80),phys('#cbd6de',{op:.28,rough:.08,clear:1,env:2,side:THREE.DoubleSide}));g.add(base);
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(3.25,3.25,.55,80,1,true),phys('#dfe9ef',{op:.2,rough:.08,clear:1,env:2,side:THREE.DoubleSide}));wall.position.y=.3;g.add(wall);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(3.25,.025,8,100),new THREE.MeshBasicMaterial({color:'#ffd9c4',transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));rim.rotation.x=Math.PI/2;rim.position.y=.56;g.add(rim);
 const med=new THREE.Mesh(new THREE.CylinderGeometry(3.15,3.15,.28,80),phys('#E36A82',{op:.2,rough:.1,clear:1,env:1.6,emis:'#8a1f3a',emisI:.55,side:THREE.DoubleSide}));med.position.y=.2;g.add(med);
 const fg=new THREE.CapsuleGeometry(.07,.32,6,10);const fm=[];const rq=new THREE.Quaternion();
 for(let i=0;i<nFeeder;i++){const a=R()*6.28,rr=Math.sqrt(R())*3.0;const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Math.PI/2)).premultiply(new THREE.Quaternion().setFromAxisAngle(Y,R()*6.28));fm.push(mx(V(Math.cos(a)*rr,.13+R()*.02,Math.sin(a)*rr),[1,1.1+R()*.5,1],q));}
 const feeder=instanced(fg,phys('#9c8fb0',{rough:.45,clear:.7,emis:'#403055',emisI:.35}),fm);g.add(feeder);g.userData={feeder,med,base,wall,rim};return g;}
B.push({id:'s09',tab:TAB.ISO,bg:['#1a0b14','#331221','#0e050b'],build({g,cam}){
 const dish=makeDish(520,5);dish.position.set(0,-1.2,0);dish.rotation.x=.0;g.add(dish);
 dish.userData.feeder.visible=false;
 const bl=buildBlasto(.95,{clip:planes,nT:80});bl.position.set(-3.6,2.2,1);g.add(bl);
 // ICM extracted
 const icm=[];const R=rng(6);for(let i=0;i<48;i++){const m=buildCell({r:.26,memColor:'#B7A0F0',glow:'#9b8cff',glowI:1.6,op:.5,mito:0,er:0,nucR:.4,nucColor:'#E9C27B',seed:i+2});m.userData.p=V((R()-.5)*1.5,.18+R()*.0,(R()-.5)*1.5);m.userData.o=i;g.add(m);icm.push(m);}
 // colony cells: grow outward
 const dishes2=[0,1].map(i=>{const d=makeDish(260,i+9);d.scale.setScalar(.5);d.position.set(i?4.4:-4.4,-2.6,1.2);g.add(d);const cs=[];for(let k=0;k<18;k++){const m=miniCell(.1,'#B7A0F0','#E9C27B',.6,true);m.position.set((R()-.5)*1.8,.55+(R()-.5)*.02,(R()-.5)*1.8);d.add(m);cs.push(m);}d.userData.cs=cs;return d;});
 const sp=spark('#ffd9a0',1);g.add(sp);
 const mist=dust(300,[10,6,8],.05,'#ffd9c4',.4,10);g.add(mist);
 return{update(t,c){
   const T1=KEY(c,1),T2=KEY(c,2),T3=KEY(c,3),T4=KEY(c,4);
   rig(cam,[K(0,[0,6.5,17],[0,-.2,0],32),K(T1,[-1.2,4.6,15],[-2,.4,0],32),K(T2-.5,[-.5,7,14.5],[-.6,-.6,.4],32),K(T3,[2.4,5,11.5],[0,-1,0],32),K(T4,[0,8.5,14.5],[0,-1.2,0],32),K(KEY(c,4,.55),[0,6.8,19],[0,-1.8,0],32),K(c.dur,[0,6.3,20],[0,-1.8,0],32)],t,.07);
   dish.userData.feeder.visible=t>=T3;const fu=sm(t,T3,2);fadeObj(dish.userData.feeder,fu);
   bl.rotation.y=t*.2;const ou=1-sm(t,T2-1.2,1.2);bl.visible=ou>.01||t<T2;fadeObj(bl,t<T1-1?sm(t,.5,1.2):ou);
   const cu=sm(t,T1+5,2);if(cu>.01&&t<T2)setCut(.4,.3,.86,lerp(2.5,0,cu));else noCut();
   // ICM transfer path: from blastocyst to dish centre
   icm.forEach((m,i)=>{const u=sm(t,T2-1.2,2.4);const grow=sm(t,T4,Math.min(10,c.dur-T4-1));const n=4+Math.floor(grow*44);const on=i<n&&t>=T2-1.3;m.visible=on;
     const start=V(-3.6+(m.userData.p.x*.3),2.2+(m.userData.p.z*.3),1),cl=icm.length;const a=i*2.4,rr=Math.sqrt(i/48)*(.5+grow*2.1);const tgt=V(Math.cos(a)*rr,-.95+.05,Math.sin(a)*rr);
     if(on){m.position.lerpVectors(start,tgt,u);m.position.y+=Math.sin(u*Math.PI)*1.2;m.scale.setScalar(lerp(1,1.0,u)+grow*.2);m.rotation.y=c.T*.2+i;}
     fadeObj(m,on?Math.min(1,prog(t,T2-1.3+ (i<4?0:(i-4)*.12*0),.6)):0);});
   const rp=sm(t,KEY(c,4,.55),1.8);dishes2.forEach((d,i)=>{d.visible=rp>.01;fadeObj(d,rp);d.position.y=-2.6-(1-rp)*1;d.userData.cs.forEach((m,k)=>{m.scale.setScalar(.3+rp*(.8+.2*Math.sin(c.T+k)));});d.userData.feeder.visible=true;});
   sp.visible=false;driftField([],c.T);},
  beats(c){const G=[{h:'STEPS',items:['1  Blastocyst','2  Isolate the inner cell mass','3  Feeder layer','4  Divide and spread','5  Replate']}];const dd={groups:G,crumb:'Generating ESC lines'};
   return[{...dd,t:0,eye:'In the laboratory',title:'Making an embryonic stem cell line',body:'Let’s walk through the dish, step by step.',act:'1  Blastocyst',sc:['10 cm','—',70]},
    {...dd,t:KEY(c,1),eye:'Step 1',title:'Start with a blastocyst',body:'A 4–5-day-old embryo. Human embryonic stem cells were first isolated by <b>James Thomson</b>.',link:'Slide gives 1995 and 1998 — see the note',act:'1  Blastocyst',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,2),eye:'Step 2',title:'Isolate the inner cell mass',body:'Transfer it into a culture dish with medium at <b>37 °C and 5% CO₂</b>.',act:'2  Isolate the inner cell mass',sc:['10 cm','—',70]},
    {...dd,t:KEY(c,3),eye:'Step 3',title:'The feeder layer',body:'The dish is coated with <b>inactivated mouse embryonic fibroblasts</b>. They provide a sticky surface for attachment and release nutrients.',act:'3  Feeder layer',sc:['2 mm','45×',60]},
    {...dd,t:KEY(c,4),eye:'Steps 4 and 5',title:'Divide, spread, replate',body:'Cells divide and spread across the dish. They are removed gently and plated into several new dishes. Repeat — and one line becomes many.',act:'5  Replate',sc:['10 cm','—',70]}];},
  labels(c){const t=c.t,o=[];
   o.push({pos:V(-3.6,3.2,1),text:'Blastocyst<small>4–5 days old</small>',dx:70,dy:-30,a:win(t,KEY(c,1,.2),KEY(c,2)-.5,.5,.5)});
   o.push({pos:V(-3.4,2.0,1),text:'Inner cell mass',dx:-80,dy:70,a:win(t,KEY(c,1,.55),KEY(c,2)-.5,.5,.5)});
   o.push({pos:V(.3,-.9,.4),text:'Medium · 37 °C · 5% CO₂',dx:60,dy:70,a:win(t,KEY(c,2,.4),KEY(c,3),.5,.5)});
   o.push({pos:V(-1.9,-1.1,1.5),text:'Feeder layer<small>inactivated mouse embryonic fibroblasts</small>',dx:-30,dy:80,a:win(t,KEY(c,3,.15),KEY(c,4),.5,.5)});
   o.push({pos:V(0,-.85,0),text:'Growing colony',dx:60,dy:-70,a:win(t,KEY(c,4,.1),KEY(c,4,.5),.5,.5)});
   o.push({pos:V(4.4,-2.2,1.2),text:'New dishes<small>one line → many</small>',dx:-60,dy:-60,a:win(t,KEY(c,4,.75),c.dur,.5,.5)});
   return o;}}}});
// ───────────────────────── s10 proving pluripotency
B.push({id:'s10',tab:TAB.ISO,bg:['#150a14','#2a1226','#0b050c'],build({g,cam}){
 const mk=(u,x,y,tint,r=1.25,z=0)=>{const p=plate(u,{r,tint});p.position.set(x,y,z);g.add(p);return p;};
 const m1=[mk('img/fig_ssea4.png',-3.2,.9,'#F2B69A'),mk('img/fig_sox2.png',0,.9,'#F2B69A'),mk('img/fig_oct4.png',3.2,.9,'#F2B69A')];
 const m2=[mk('img/fig_sox17.png',-3.2,.5,'#F2C17A'),mk('img/fig_sox9.png',0,.5,'#EE7F6B'),mk('img/fig_tubb3.png',3.2,.5,'#B7A0F0')];
 const tk=plate('img/fig_teratoma_kidney.png',{round:false,h:2.9,tint:'#ff9a8a'});tk.position.set(-2.3,.3,0);g.add(tk);
 const tt=plate('img/fig_teratoma_tissues.png',{round:false,h:2.3,tint:'#ff9a8a'});tt.position.set(1.7,.3,0);g.add(tt);
 const f=cellField(g,7,15,[24,11,6],-5.5);const d=dust(500,[18,10,12],.05,'#ffd9c4',.5,11);g.add(d);
 // teratoma 3D lump
 const ter=new THREE.Group();const tg=organicSphere(1.2,[80,60],.45,1.4,3);const tm=phys('#E8A89A',{rough:.55,clear:.3,bump:TEX.noise,bumpS:1.4,env:1.1,emis:'#4a1a1a',emisI:.3});ter.add(new THREE.Mesh(tg,tm));
 [['#F4EEE6',V(.6,.7,.5)],['#9A9AA6',V(-.7,.5,.7)],['#C0453B',V(.2,-.8,.8)],['#7C6C9E',V(-.6,-.5,.7)],['#E8D6A0',V(.9,-.3,.6)]].forEach(([col,p])=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.38,24,16),phys(col,{rough:.5,clear:.6,env:1.1}));s.position.copy(p);ter.add(s);});
 ter.position.set(0,-.5,0);g.add(ter);
 return{update(t,c){
   const T1=KEY(c,1),T2=KEY(c,2),T3=KEY(c,3),T4=KEY(c,4),T5=KEY(c,5);
   rig(cam,[K(0,[0,.4,14],[0,.2,0],32),K(T3-.5,[0,.2,14.5],[0,.2,0],32),K(T4,[0,.5,12],[0,-.2,0],32),K(c.dur,[.3,.3,12.5],[0,-.2,0],32)],t,.12);
   m1.forEach((p,i)=>{const u=sm(t,T1+.4+i*.6,1);p.visible=u>.01&&t<T2-.3;fadeObj(p,u*(1-sm(t,T2-1,.8)));p.position.y=.9+Math.sin(c.T*.9+i)*.08;p.rotation.y=Math.sin(c.T*.3+i)*.1;});
   m2.forEach((p,i)=>{const u=sm(t,T2+.6+i*1.6,1);p.visible=u>.01&&t<T3-.3;fadeObj(p,u*(1-sm(t,T3-1,.8)));p.position.y=.5+Math.sin(c.T*.9+i)*.08;});
   [tk,tt].forEach((p,i)=>{const u=sm(t,T3+3+i*3,1.2);p.visible=u>.01&&t<T4-.3;fadeObj(p,u*(1-sm(t,T4-1,.8)));p.position.y=.3+Math.sin(c.T*.7+i)*.06;});
   const lu=sm(t,T4,1.5);ter.visible=lu>.01;ter.scale.setScalar(.2+lu*.8+sm(t,T5,2)*.15);ter.rotation.y=c.T*.3;ter.rotation.x=.3;fadeObj(ter,lu);
   driftField(f,c.T);},
  beats(c){const G=[{h:'PROOF OF PLURIPOTENCY',items:['Markers: SSEA-4 · Sox2 · Oct4','Three germ layers','Teratoma assay']}];const dd={groups:G,crumb:'Proving pluripotency'};
   return[{...dd,t:0,eye:'Evidence',title:'Proving pluripotency',body:'How do we know the cells are truly pluripotent? We have to <b>prove</b> it.',act:'Markers: SSEA-4 · Sox2 · Oct4',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,1),eye:'Proof 1 · Stains',title:'Pluripotency markers',body:'<ul><li><b>SSEA-4</b> — surface marker</li><li><b>Oct4</b> and <b>Sox2</b> — transcription factors in the nucleus</li></ul>',act:'Markers: SSEA-4 · Sox2 · Oct4',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,2),eye:'Proof 2 · Stains',title:'Three germ layers',body:'<ul><li><b>Sox17</b> — endoderm</li><li><b>Sox9</b> — mesoderm</li><li><b>β-III tubulin</b> — ectoderm</li></ul>',act:'Three germ layers',sc:['100 µm','350×',80]},
    {...dd,t:KEY(c,3),eye:'Proof 3 · In vivo',title:'The teratoma',body:'Pluripotent cells injected into an immunodeficient mouse form a tumour with a jumble of tissues: skin with keratin, brain, striated and smooth muscle, lymphoid tissue.',act:'Teratoma assay',sc:['1 cm','—',80]},
    {...dd,t:KEY(c,4),eye:'Beyond the slides',title:'A clinical correlate',body:'In patients, teratomas are <b>germ cell tumours</b>: ovarian dermoid cysts, and sacrococcygeal teratomas in newborns.',act:'Teratoma assay',sc:['1 cm','—',80]},
    {...dd,t:KEY(c,5),eye:'Why it matters',title:'Proof — and danger',body:'A teratoma is both the <b>best proof</b> of pluripotency and the <b>biggest danger</b> of using these cells in a patient.',act:'Teratoma assay',sc:['1 cm','—',80]}];},
  labels(c){const t=c.t,o=[];const T1=KEY(c,1),T2=KEY(c,2),T3=KEY(c,3),T4=KEY(c,4);
   ['SSEA-4<small>surface marker</small>','Sox2<small>nuclear</small>','Oct4<small>nuclear</small>'].forEach((s,i)=>o.push({pos:V(-3.2+i*3.2,-.4+.9*0,0),text:s,dx:0,dy:0+70,a:win(t,T1+.9+i*.6,T2-.5,.5,.5)}));
   ['Sox17<small>endoderm</small>','Sox9<small>mesoderm</small>','β-III tubulin<small>ectoderm</small>'].forEach((s,i)=>o.push({pos:V(-3.2+i*3.2,-.8,0),text:s,dx:0,dy:50,a:win(t,T2+1.2+i*1.6,T3-.5,.5,.5)}));
   o.push({pos:V(-2.3,-1.2,0),text:'Teratoma compressing the kidney',dx:0,dy:70,a:win(t,T3+4,T4-.5,.5,.5)});o.push({pos:V(1.7,-.9,0),text:'Mixed tissues',dx:0,dy:70,a:win(t,T3+7,T4-.5,.5,.5)});
   o.push({pos:V(0,1.3,.5),text:'Teratoma<small>mixed tissue tumour</small>',dx:90,dy:-60,a:win(t,T4+.5,c.dur,.6,.6)});
   return o;}}}});
// ───────────────────────── s11 challenges
function chromosome(col,L=.5){const g=new THREE.Group();const m=phys(col,{rough:.35,clear:.8,emis:col,emisI:.25});[-1,1].forEach(s=>{const c=new THREE.Mesh(new THREE.CapsuleGeometry(.055,L,6,12),m);c.position.set(s*.045,0,0);c.rotation.z=s*.12;g.add(c);});const k=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),m);g.add(k);return g;}
B.push({id:'s11',tab:TAB.ISO,bg:['#1c0b10','#391318','#100507'],build({g,cam}){
 const V1=new THREE.Group(),V2=new THREE.Group(),V3=new THREE.Group(),V4=new THREE.Group(),V5=new THREE.Group();[V1,V2,V3,V4,V5].forEach(x=>g.add(x));
 // 1 chromosomes ring
 const R=rng(2);const cn=buildCell({r:2.0,memColor:'#B7A0F0',glow:'#9b8cff',op:.22,mito:0,er:0,nucR:0,seed:5});V1.add(cn);const chr=[];
 const cols=['#7FE0EE','#F2C17A','#EE7F6B','#8ACB9A','#B7A0F0','#F4ECE6'];for(let i=0;i<13;i++){const ch=chromosome(cols[i%6],.5+R()*.4);const a=i/13*6.28;ch.position.set(Math.cos(a)*1.0,Math.sin(a)*1.0,(R()-.5)*.5);ch.rotation.z=a+1.57;ch.rotation.y=R();V1.add(ch);chr.push(ch);}
 const extra=chromosome('#EE5050',.6);extra.position.set(.1,.0,.5);V1.add(extra);const broken=chromosome('#F4ECE6',.4);broken.position.set(-.3,.15,.4);V1.add(broken);const pieces=chromosome('#F4ECE6',.18);pieces.position.set(.2,-.1,.4);V1.add(pieces);
 // 2 differentiate
 const cl=[];for(let i=0;i<16;i++){const m=miniCell(.34,'#B7A0F0','#F2C17A',.6,true);const a=i/16*6.28,rr=i%2?.9:1.7;m.position.set(Math.cos(a)*rr,Math.sin(a)*rr*.8,0);V2.add(m);cl.push(m);}
 // 3 teratoma
 const tg=organicSphere(1.9,[96,72],.45,1.3,7);const tm=phys('#E8A89A',{rough:.55,clear:.3,bump:TEX.noise,bumpS:1.4,env:1.1,emis:'#4a1a1a',emisI:.3});const ter=new THREE.Mesh(tg,tm);V3.add(ter);
 [['#F4EEE6',V(1,1,1)],['#9A9AA6',V(-1.2,.8,1)],['#C0453B',V(.3,-1.4,1)],['#7C6C9E',V(-1,-.9,1)],['#E8D6A0',V(1.5,-.4,.9)],['#F4EEE6',V(.2,1.7,.4)]].forEach(([col,p])=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.6,24,16),phys(col,{rough:.5,clear:.6,env:1.1}));s.position.copy(p.clone().multiplyScalar(.95));V3.add(s);});
 // 4 xeno: layer of grey mouse feeders + human colony
 const fe=[];for(let i=0;i<40;i++){const m=miniCell(.28,'#8d8590','#605060',.6,false);m.position.set((i%8-3.5)*.75,Math.floor(i/8)*-.5+.2,-.4+R()*.3);m.scale.set(1.3,.6,.8);V4.add(m);fe.push(m);}
 const hc=[];[[0,.9],[.7,1.2],[-.7,1.2],[.2,1.7],[-.4,1.9],[1.1,1.9]].forEach(([x,y])=>{const m=miniCell(.34,'#B7A0F0','#F2C17A',.6,true);m.position.set(x*1.0,y,0);V4.add(m);hc.push(m);});
 // 5 rejection
 const tp=new THREE.Group();[[0,0],[.5,.3],[-.5,.3],[.1,-.5],[.5,-.35],[-.4,-.4]].forEach(([x,y])=>{const m=miniCell(.38,'#B7A0F0','#F2C17A',.6,true);m.position.set(x,y,0);tp.add(m);});V5.add(tp);
 const imm=[];for(let i=0;i<22;i++){const m=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.2,20,14),phys('#D4372C',{rough:.4,clear:.8,emis:'#800',emisI:.5}));m.add(b);for(let k=0;k<10;k++){const s=new THREE.Mesh(new THREE.ConeGeometry(.04,.16,6),phys('#ff9a8a',{rough:.4}));const d=V(R()*2-1,R()*2-1,R()*2-1).normalize();s.position.copy(d.clone().multiplyScalar(.24));s.quaternion.copy(quatTo(d));m.add(s);}V5.add(m);imm.push(m);}
 const f=cellField(g,8,16,[22,10,6],-4,['#8a7080','#B7A0F0']);const d=dust(400,[18,10,12],.06,'#ffd9c4',.45,12);g.add(d);
 return{update(t,c){
   const T=[0,1,2,3,4,5].map(i=>KEY(c,i));
   const vis=(G,a,b)=>{const u=win(t,a,b,.7,.6);G.visible=u>.01;fadeObj(G,u);return u;};
   vis(V1,T[1]-.3,T[2]-.4);vis(V2,T[2]-.3,T[3]-.4);vis(V3,T[3]-.3,T[4]-.4);vis(V4,T[4]-.3,T[5]-.4);vis(V5,T[5]-.3,c.dur+1);
   rig(cam,[K(0,[0,0,13.5],[0,0,0],32),K(c.dur,[.6,.3,13],[0,0,0],32)],t,.12);
   cn.rotation.y=c.T*.2;chr.forEach((ch,i)=>{ch.rotation.x=c.T*.3+i;});extra.position.y=Math.sin(c.T*2)*.05;
   cl.forEach((m,i)=>{const u=sm(t,T[2]+1+(i%4)*.4,3);const col=new THREE.Color('#B7A0F0').lerp(new THREE.Color(i%3==0?'#F2C17A':i%3==1?'#EE7F6B':'#8ACB9A'),u);m.children[0].material.color.copy(col);m.children[0].material.emissive.copy(col);m.children[1].material.uniforms.col.value.copy(col);m.rotation.y=c.T*.3;m.scale.setScalar(1+.12*Math.sin(c.T*2+i));});
   const tgr=sm(t,T[3],5);V3.scale.setScalar(.25+tgr*.75);V3.rotation.y=c.T*.25;V3.rotation.x=.3;
   hc.forEach((m,i)=>{m.position.y=.9+(i%3)*.4+.05*Math.sin(c.T*2+i)+1.0*0;});V4.position.y=-.3;
   const at=sm(t,T[5]+1,3);imm.forEach((m,i)=>{const a=i/22*6.28+c.T*.3*(1-at*.6),rr=lerp(3.6+Math.sin(i)*.6,.8,at);m.position.set(Math.cos(a)*rr,Math.sin(a*1.2)*rr*.8,Math.sin(a)*.8);m.rotation.set(c.T+i,c.T*.7,0);});
   tp.children.forEach((m,i)=>{m.children[0].material.opacity=.6*(1-at*.65);m.scale.setScalar(1-at*.35+.05*Math.sin(c.T*8*at+i));});
   driftField(f,c.T);},
  beats(c){const G=[{h:'CHALLENGES',items:['1  Chromosomal abnormalities','2  Must be differentiated','3  Teratoma risk','4  Xenotransplantation','5  Immune rejection']}];const dd={groups:G,crumb:'Challenges of ESCs'};const mk=(t,i,e,ti,b)=>({...dd,t,eye:e,title:ti,body:b,act:G[0].items[i],sc:['20 µm','1.4k×',70]});
   return[mk(0,0,'Examiners love this list','Challenges of embryonic stem cells','Five problems to remember.'),
    mk(KEY(c,1),0,'Challenge 1','Chromosome abnormalities','Abnormalities in chromosome <b>number and structure</b> were found in some human ESC lines.'),
    mk(KEY(c,2),1,'Challenge 2','Differentiate first','Cells must be differentiated into the <b>appropriate cell type</b> before clinical use.'),
    mk(KEY(c,3),2,'Challenge 3','Control growth','Growth must be controlled once in the patient: risk of <b>teratoma</b> formation.'),
    mk(KEY(c,4),3,'Challenge 4','Xenotransplantation','Mouse feeder cells raise a <b>cross-species transfer</b> problem — and later they are very hard to separate from the stem cells.'),
    mk(KEY(c,5),4,'Challenge 5','Rejection','The recipient sees <b>foreign tissue</b>, so the risk of rejection is very high.'),
    {...dd,t:KEY(c,6),eye:'Classic short-answer pair',title:'Teratoma + rejection',body:'If you remember only two: <b>teratoma</b> and <b>immune rejection</b>.',act:G[0].items[4],sc:['20 µm','1.4k×',70]}];},
  labels(c){const t=c.t,o=[];const T=[0,1,2,3,4,5].map(i=>KEY(c,i));
   o.push({pos:V(.1,0,.5),text:'Extra chromosome',dx:130,dy:-80,a:win(t,T[1]+1.5,T[2]-.5,.5,.5)});o.push({pos:V(-.3,.15,.4),text:'Broken chromosome',dx:-60,dy:-120,a:win(t,T[1]+3.5,T[2]-.5,.5,.5)});
   o.push({pos:V(0,1.1,0),text:'Undifferentiated cells<small>→ the wanted cell type</small>',dx:120,dy:-190,a:win(t,T[2]+.5,T[3]-.5,.5,.5)});
   o.push({pos:V(.3,1.3,1),text:'Teratoma<small>skin · brain · muscle · lymphoid</small>',dx:120,dy:-110,a:win(t,T[3]+2,T[4]-.5,.5,.5)});
   o.push({pos:V(0,1.2,0),text:'Human ESC colony',dx:130,dy:-60,a:win(t,T[4]+.8,T[5]-.5,.5,.5)});o.push({pos:V(-1.5,-.9,0),text:'Mouse feeder cells<small>other species</small>',dx:-60,dy:80,a:win(t,T[4]+3,T[5]-.5,.5,.5)});
   o.push({pos:V(0,0,0),text:'Transplanted cells<small>seen as foreign</small>',dx:60,dy:-120,a:win(t,T[5]+.5,c.dur,.5,.5)});o.push({pos:V(2.2,.8,0),text:'Immune cells',dx:80,dy:-40,a:win(t,T[5]+3,c.dur,.5,.5)});
   return o;}}}});
// ───────────────────────── s12 cloning three meanings
B.push({id:'s12',tab:TAB.ISO,bg:['#16091a','#2a1032','#0b050d'],build({g,cam}){
 const st=(x)=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.2,.2,64),phys('#2a1218',{rough:.25,metal:.6,clear:1,env:1.4}));p.position.set(x,-2.2,0);g.add(p);const r=new THREE.Mesh(new THREE.TorusGeometry(2.02,.025,8,80),new THREE.MeshBasicMaterial({color:'#F2B69A',transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));r.rotation.x=Math.PI/2;r.position.set(x,-2.09,0);g.add(r);};
 [-5.6,0,5.6].forEach(st);
 // 1 reproductive: two identical cells + forbidden ring
 const rA=buildCell({r:.9,memColor:'#E8A68E',glow:'#E8A68E',mito:6,er:3,seed:51,op:.34}),rB=buildCell({r:.9,memColor:'#E8A68E',glow:'#E8A68E',mito:6,er:3,seed:51,op:.34});rA.position.set(-6.5,-.8,0);rB.position.set(-4.7,-.8,0);g.add(rA,rB);
 const forb=new THREE.Mesh(new THREE.TorusGeometry(1.8,.05,10,60),new THREE.MeshBasicMaterial({color:'#EE5050',transparent:true,opacity:.0,blending:THREE.AdditiveBlending}));forb.position.set(-5.6,-.8,0);g.add(forb);
 const bar=new THREE.Mesh(new THREE.BoxGeometry(3.4,.06,.06),forb.material);bar.position.copy(forb.position);bar.rotation.z=.75;g.add(bar);
 // 2 molecular: dna + cut gene + plasmid
 const dn=dnaHelix(4.2,5,.3,C.cyan,C.coral);dn.position.set(-.8,-.2,0);g.add(dn);
 const gene=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.9,28,1,true),new THREE.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));gene.position.set(-.8,.5,0);g.add(gene);
 const gcopy=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.9,8,14),phys('#ffd9a0',{rough:.3,clear:.8,emis:'#ffd9a0',emisI:.7}));gcopy.position.set(-.8,.5,0);g.add(gcopy);
 const pl=new THREE.Mesh(new THREE.TorusGeometry(.8,.05,12,50),phys('#8ACB9A',{rough:.3,clear:.8,emis:'#8ACB9A',emisI:.3}));pl.position.set(1.3,-.5,0);g.add(pl);
 // 3 therapeutic: blastocyst → stem cells
 const tb=buildBlasto(.95,{nT:60});tb.position.set(5.6,.0,0);g.add(tb);const ts=[];for(let i=0;i<7;i++){const m=miniCell(.28,'#B7A0F0','#F2C17A',.6,true);const a=i/7*6.28;m.position.set(5.6+Math.cos(a)*.75,-1.5+Math.sin(a)*.15,Math.sin(a)*.75);g.add(m);ts.push(m);}
 const f=cellField(g,10,17,[26,10,6],-4);const d=dust(400,[24,10,12],.06,'#ffd9c4',.45,13);g.add(d);
 return{update(t,c){
   const T=[0,1,2,3,4,5].map(i=>KEY(c,i));
   rig(cam,[K(0,[0,.4,22],[0,-.5,0],32),K(T[2]-.5,[0,.4,22],[0,-.5,0],32),K(T[2]+1,[-5.6,0,10],[-5.6,-.6,0],32),K(T[3]-.5,[-5.6,0,10],[-5.6,-.6,0],32),K(T[3]+1,[0,0,10],[0,-.3,0],32),K(T[4]-.5,[0,0,10],[0,-.3,0],32),K(T[4]+1,[5.6,0,10.5],[5.6,-.6,0],32),K(T[5]-.5,[5.6,0,10.5],[5.6,-.6,0],32),K(T[5]+1.5,[0,.4,22],[0,-.5,0],32),K(c.dur,[0,.4,22],[0,-.5,0],32)],t,.1);
   const sx=sm(t,T[1]+1,1.5);const s1=sx*(.35+.65*win(t,T[2]-.3,T[3]+.5,.8,.8));rA.visible=rB.visible=s1>.01;fadeObj(rA,s1);fadeObj(rB,s1);rA.rotation.y=c.T*.2;rB.rotation.y=-c.T*.2+1;forb.material.opacity=.85*sm(t,T[2]+4,1.2);forb.visible=bar.visible=forb.material.opacity>.01;
   const s2=sx*(.35+.65*win(t,T[3]-.3,T[4]+.5,.8,.8));[dn,gene,gcopy,pl].forEach(o=>{o.visible=s2>.01;fadeObj(o,s2);});dn.rotation.y=c.T*.3;
   const cut=sm(t,T[3]+4,1.4),mv=sm(t,T[3]+5.5,2.5);gcopy.position.set(lerp(-.8,1.3+.8,mv),lerp(.5,-.5,mv),0);gcopy.rotation.z=lerp(0,1.57,mv);gene.visible=cut<1&&s2>.01||(cut>0&&mv<.2);gene.material.opacity=.5*s2*(1-mv);pl.rotation.y=c.T*.4;
   const s3=sx*(.35+.65*win(t,T[4]-.3,T[5]+1,.8,.8));tb.visible=s3>.01;fadeObj(tb,s3*(1-sm(t,T[4]+5,1.5)));tb.rotation.y=c.T*.25;ts.forEach((m,i)=>{const u=sm(t,T[4]+5.5+i*.2,1.4);m.visible=u>.01;m.scale.setScalar(.01+u);fadeObj(m,u*(1-sm(t,T[5]+1,1.2)));});
   const cu=sm(t,T[4]+2,1.6);if(cu>.01&&t<T[4]+5.5)setCut(.5,.22,.83,lerp(3,.0,cu)+0);else noCut();
   driftField(f,c.T);},
  beats(c){const G=[{h:'CLONING',items:['Reproductive','Molecular','Therapeutic']}];const dd={groups:G,crumb:'Cloning: three meanings'};
   return[{...dd,t:0,eye:'The rejection problem',title:'Match the patient',body:'How could we avoid rejection? By making embryonic stem cells that are <b>genetically matched</b> to the patient. That is where cloning comes in.',act:'Therapeutic',sc:['—','',60]},
    {...dd,t:KEY(c,1),eye:'Definition',title:'Cloning',body:'Creating an <b>exact genetic replica</b> of a cell, tissue or organism. The copy is a clone. There are three kinds.',act:'Reproductive',sc:['—','',60]},
    {...dd,t:KEY(c,2),eye:'Kind 1',title:'Reproductive cloning',body:'Makes two identical individuals. <b>Very difficult</b>, and <b>illegal in humans</b>.',act:'Reproductive',sc:['20 µm','1.4k×',70]},
    {...dd,t:KEY(c,3),eye:'Kind 2',title:'Molecular cloning',body:'Routine in biology labs. Studies what a gene does: <b>cut and paste</b> it somewhere else.',act:'Molecular',sc:['10 nm','1M×',60]},
    {...dd,t:KEY(c,4),eye:'Kind 3',title:'Therapeutic cloning',body:'Same technique as reproductive cloning but <b>does not make a person</b>: it aims to obtain embryonic stem cells that match a patient.',act:'Therapeutic',sc:['50 µm','700×',70]},
    {...dd,t:KEY(c,5),eye:'Next',title:'Nuclear transfer',body:'Both depend on <b>somatic cell nuclear transfer</b>. We’ll see it in the most famous experiment ever: <b>Dolly the sheep</b>.',link:'Next: SCNT',act:'Therapeutic',sc:['—','',60]}];},
  labels(c){const t=c.t,o=[];const T=[0,1,2,3,4,5].map(i=>KEY(c,i));
   o.push({pos:V(-5.6,.3,0),text:'Reproductive<small>two identical individuals</small>',dx:0,dy:-100,a:win(t,T[2]+.6,T[3]-.5,.5,.5)});o.push({pos:V(-5.6,-.8,0),text:'Illegal in humans',dx:0,dy:100,a:win(t,T[2]+5,T[3]-.5,.5,.5)});
   o.push({pos:V(-.8,1.6,0),text:'A gene is cut out…<small>molecular cloning</small>',dx:-30,dy:-60,a:win(t,T[3]+1,T[3]+6,.5,.5)});o.push({pos:V(2.1,-.5,0),text:'…and pasted elsewhere',dx:40,dy:-90,a:win(t,T[3]+7,T[4]-.5,.5,.5)});
   o.push({pos:V(5.6,1.2,0),text:'Blastocyst<small>therapeutic cloning</small>',dx:20,dy:-70,a:win(t,T[4]+.6,T[4]+5,.5,.5)});o.push({pos:V(5.6,-1.5,.8),text:'Embryonic stem cells<small>matched to the patient</small>',dx:30,dy:80,a:win(t,T[4]+7,T[5]+1,.5,.5)});
   return o;}}}});
// ───────────────────────── s13 SCNT
B.push({id:'s13',tab:TAB.ISO,bg:['#150a12','#2b1020','#0c050a'],build({g,cam}){
 const don=buildCell({r:.95,memColor:'#EEDFA8',glow:'#E8C477',glowI:1.4,nucColor:'#B9703B',nucR:.4,mito:8,er:4,seed:61,op:.34});don.position.set(-4.4,.0,0);g.add(don);
 const egg=new THREE.Group();egg.position.set(.3,0,0);g.add(egg);
 const eggC=buildCell({r:1.7,memColor:'#F6D9C4',glow:'#F6D9C4',glowI:1,nucColor:'#8FB8D6',nucR:.26,nucPos:[.15,.1,0],mito:16,er:6,seed:63,op:.3,cytoColor:'#d9a07a'});egg.add(eggC);
 const zona=new THREE.Mesh(new THREE.SphereGeometry(2.25,64,40),phys('#F4E9DF',{op:.16,rough:.2,clear:1,side:THREE.DoubleSide,env:1.5}));egg.add(zona);egg.add(new THREE.Mesh(new THREE.SphereGeometry(2.25,40,28),glowMat('#FFD9C4',2.4,.9)));
 const pbody=miniCell(.16,'#F6D9C4','#8FB8D6',.6,true);pbody.position.set(1.9,1.4,0);egg.add(pbody);
 // pipettes
 const pipM=phys('#dfe9ef',{op:.4,rough:.05,clear:1,env:2,side:THREE.DoubleSide});
 const hold=new THREE.Mesh(new THREE.CylinderGeometry(.55,.3,4.2,32,1,true),pipM);hold.rotation.z=-Math.PI/2;hold.position.set(-3.3-.3+0,0,0);hold.visible=true;
 const holdG=new THREE.Group();holdG.add(hold);g.add(holdG);holdG.position.set(-3.6,-.9,0);holdG.rotation.z=.0;
 const inj=new THREE.Mesh(new THREE.CylinderGeometry(.34,.14,5,28,1,true),pipM);inj.rotation.z=-Math.PI/2;const injG=new THREE.Group();injG.add(inj);injG.position.set(5.2,0,0);g.add(injG);
 // donor nucleus (free)
 const dn=new THREE.Mesh(organicSphere(.34,[32,24],.08,2,3),phys('#B9703B',{rough:.5,clear:.5,emis:'#6a3010',emisI:.4}));g.add(dn);
 const en=new THREE.Mesh(organicSphere(.44,[32,24],.08,2,5),phys('#8FB8D6',{rough:.5,clear:.5,emis:'#2a4a66',emisI:.4}));g.add(en);
 const spk=[];for(let i=0;i<14;i++){const s=spark('#bfe3ff',.5);g.add(s);spk.push(s);}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(2.45,.03,8,80),new THREE.MeshBasicMaterial({color:'#bfe3ff',transparent:true,opacity:0,blending:THREE.AdditiveBlending}));g.add(ring);
 // embryo stages
 const cl=[];for(let i=0;i<4;i++){const m=buildCell({r:.8,memColor:'#F0A090',glow:'#F0A090',op:.34,mito:3,er:0,nucR:.36,nucColor:'#E9C27B',seed:i+70});g.add(m);cl.push(m);}
 const bl=buildBlasto(1.2,{clip:planes,nT:80});g.add(bl);
 // surrogate: uterus
 const ut=new THREE.Group();const um=phys('#C9514A',{op:.34,rough:.25,clear:1,env:1.4,side:THREE.DoubleSide,emis:'#5a1512',emisI:.35});
 const body=new THREE.Mesh(organicSphere(1.9,[48,36],.06,1.5,3),um);body.scale.set(1,1.15,.8);body.position.y=.4;ut.add(body);
 [-1,1].forEach(s=>{const tb=new THREE.Mesh(tube([V(s*1.0,1.5,0),V(s*2.2,2.0,0),V(s*3.3,1.5,0),V(s*3.5,.4,0)],.12,40,10),um);ut.add(tb);const ov=new THREE.Mesh(new THREE.SphereGeometry(.45,24,16),phys('#E8B59A',{rough:.4,clear:.5}));ov.position.set(s*3.6,.0,0);ut.add(ov);});
 ut.position.set(.5,-.3,-.5);g.add(ut);
 // line 4 cell: dolly cell (sheep A nuclear / sheep B mitochondria)
 const dol=buildCell({r:1.5,memColor:'#E9DDC8',glow:'#E9DDC8',nucColor:'#B9703B',nucR:.3,mito:16,er:5,seed:77,op:.3});g.add(dol);dol.userData.mito.forEach(m=>{m.material.emissive.set('#0a5a56');m.material.map=null;m.material.color.set('#2E9E92');});
 // line 5/6 ESC colony from ICM
 const esc=[];const R=rng(4);for(let i=0;i<26;i++){const m=miniCell(.2,'#B7A0F0','#F2C17A',.6,true);const a=R()*6.28,rr=Math.sqrt(R())*1.4;m.position.set(Math.cos(a)*rr,-2.0+.0,Math.sin(a)*rr*.6);g.add(m);esc.push(m);}
 const dish=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.1,60),phys('#cbd6de',{op:.3,rough:.08,clear:1,env:2,side:THREE.DoubleSide}));dish.position.set(0,-2.3,0);g.add(dish);
 const brk=[];for(let i=0;i<24;i++){const s=spark('#ff9a8a',.35);g.add(s);brk.push(s);}
 const f=cellField(g,10,18,[24,10,6],-4);const d=dust(400,[22,10,12],.06,'#ffd9c4',.45,14);g.add(d);
 const grp=[don,egg,holdG,injG,dn,en,ring,...spk,...cl,bl,ut,dol,...esc,dish,...brk];
 return{update(t,c){
   const T=[0,1,2,3,4,5,6].map(i=>KEY(c,i));
   const A=(G,u)=>{G.visible=u>.01;fadeObj(G,u);};
   // phase 0: donor + egg (lines 0-1), phase 2: transfer, 3: cleavage/blastocyst, 4: surrogate, 5: dolly, 6: ESC, 7: destroy
   const pDon=win(t,0.5,T[2]+3,1,1.2),pEgg=win(t,T[1]-.5,T[3]-1.8,1.2,1.2);
   A(don,pDon);A(egg,pEgg);A(holdG,pEgg);A(injG,win(t,T[1]+3.5,T[3]-3,1,1));
   don.position.x=-4.4;
   don.rotation.y=c.T*.2;
   // egg nucleus removal (line 1): en floats out via injector
   const rm=sm(t,T[1]+3,3);egg.userData.n=eggC.userData.nuc;eggC.userData.nuc.visible=rm<.05;eggC.userData.pores.visible=rm<.05;
   en.visible=rm>.001&&t<T[2]-.5;en.position.set(lerp(.45,3.3,rm),lerp(.1,1.8,rm),0);en.scale.setScalar(1-rm*.5);
   // donor nucleus: from donor cell → pipette → egg (line 2)
   const dtr=sm(t,T[2]+.3,4);don.userData.nuc.visible=dtr<.02;don.userData.pores.visible=dtr<.02;dn.visible=t>=T[1]+7&&t<T[3]-2;
   const pth=[V(-4.4,0,0),V(-3.0,-.5,0),V(-.8,-.2,0),V(.45,.1,0)];dn.position.copy(new THREE.CatmullRomCurve3(pth).getPoint(dtr));dn.scale.setScalar(lerp(1,1.15,dtr));
   // spark ring on activation
   const ak=sm(t,T[2]+5,1);const pulse=Math.sin(clamp((t-(T[2]+5.2))/2.8)*Math.PI);ring.visible=pulse>.02;ring.material.opacity=.9*pulse;ring.scale.setScalar(.9+.25*clamp((t-(T[2]+5.2))/2.8));ring.rotation.x=1.2;
   spk.forEach((s,i)=>{const a=i/14*6.28+c.T*2;const rr=2.45*(1+.05*Math.sin(c.T*10+i));s.position.set(.3+Math.cos(a)*rr,Math.sin(a)*rr*.9,.2);s.material.opacity=pulse*(.5+.5*Math.sin(c.T*20+i));s.visible=pulse>.02;});
   // cleavage (line 2 end → line 3)
   const clv=win(t,T[2]+7.8,T[3]-.5,.8,.8);cl.forEach((m,i)=>{m.visible=clv>.01;fadeObj(m,clv);const o=[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]][i];m.position.set(lerp(.3,.3+o[0]*.95,sm(t,T[2]+8.5,1.2)),lerp(0,o[1]*.95,sm(t,T[2]+8.5,1.2)),0);m.scale.setScalar(.9);m.rotation.y=c.T*.2+i;});
   const bu=win(t,T[3]-.6,T[3]+5.2,1.2,1.2);bl.visible=bu>.01;fadeObj(bl,bu*(1+0));bl.position.set(lerp(.3,.5,sm(t,T[3]+1,3)),lerp(0,.9,sm(t,T[3]+1,3)),lerp(0,-.3,sm(t,T[3]+1,3)));bl.scale.setScalar(lerp(1,.45,sm(t,T[3]+1.5,3)));bl.rotation.y=c.T*.3;
   // blastocyst 2 for ICM harvest (line 5): reuse bl via later window
   const bu2=Math.min(prog(t,T[5]+.5,1),1-prog(t,T[6]+1.8,2.4));if(bu2>.01){bl.visible=true;fadeObj(bl,bu2);bl.position.set(0,.3,0);bl.scale.setScalar(1);}
   const cu=sm(t,T[5]+3,1.6);if(bu2>.01&&cu>.01)setCut(.5,.22,.83,lerp(3,0,cu));else noCut();
   A(ut,win(t,T[3]+1.5,T[4]-.3,1,1));
   const dv=win(t,T[4]+.3,T[5]-.5,1,1);A(dol,dv);dol.rotation.y=c.T*.2;
   const ev=win(t,T[5]+8.5,T[6]+.5,.8,1);esc.forEach((m,i)=>{const u=sm(t,T[5]+9+i*.07,1);m.visible=u>.01;m.scale.setScalar(.3+u*.9);fadeObj(m,u*(1-sm(t,T[6]+1.5,1.5)));});A(dish,win(t,T[5]+8.5,T[6]+.5,.8,.8));
   const bk=sm(t,T[6]+1.8,2.6);brk.forEach((s,i)=>{const a=i/24*6.28;s.visible=bk>.01&&bk<1;s.position.set(Math.cos(a)*bk*4,-1.2+Math.sin(a)*bk*3,0);s.material.opacity=(1-bk);});
   rig(cam,[K(0,[-1.8,.3,15.5],[-1.8,0,0],32),K(T[1]-.5,[-1.2,.3,14],[-1.2,0,0],32),K(T[1]+2,[1.2,.2,14.5],[1.2,0,0],32),K(T[2]-.3,[-1.2,.3,13],[-1.2,0,0],32),K(T[2]+7,[.3,.2,11.5],[.3,0,0],32),K(T[3]+1,[.3,.4,13.5],[.3,.3,0],32),K(T[4]-.2,[.5,.6,13],[.5,-.2,0],32),K(T[4]+2,[0,0,12.8],[0,0,0],32),K(T[5],[0,.3,10.5],[0,.3,0],32),K(T[5]+8,[0,-.2,11],[0,-.6,0],32),K(c.dur,[0,-.4,11],[0,-.8,0],32)],t,.08);
   driftField(f,c.T);},
  beats(c){const G=[{h:'STEPS',items:['1  Donor somatic cell (sheep A)','2  Enucleated egg (sheep B)','3  Transfer + activation','4  Surrogate (sheep C)','5  Dolly is born','Therapeutic: stop at the blastocyst']}];const dd={groups:G,crumb:'Somatic cell nuclear transfer'};
   const mk=(t,i,e,ti,b,sc=['20 µm','1.4k×',70])=>({...dd,t,eye:e,title:ti,body:b,act:G[0].items[i],sc});
   return[mk(0,0,'Step 1','Donor somatic cell','From <b>sheep A</b>: a mammary gland cell. A somatic cell is any body cell not involved in reproduction — it carries the <b>full number of chromosomes</b>.'),
    mk(KEY(c,1),1,'Step 2','Enucleation','Take an egg from <b>sheep B</b> and remove its nucleus.',['50 µm','700×',70]),
    mk(KEY(c,2),2,'Step 3','Transfer and activation','Bring the donor nucleus into the empty egg and <b>activate</b> it with an electrical pulse or chemicals. The egg begins to divide.',['50 µm','700×',70]),
    mk(KEY(c,3),3,'Step 4','Surrogate','The blastocyst is implanted into <b>sheep C</b>, who carries the pregnancy but provides <b>no genetic material</b>.',['5 cm','—',70]),
    mk(KEY(c,4),4,'Step 5','Dolly is born','Genetically identical to <b>sheep A</b>. Beyond the slide: that is her <b>nuclear</b> DNA — her <b>mitochondrial</b> DNA comes from the egg donor, sheep B.',['20 µm','1.4k×',70]),
    mk(KEY(c,5),5,'Therapeutic cloning','Stop at the blastocyst','Never implanted. Harvest the <b>inner cell mass</b> and grow embryonic stem cells with the patient’s genetic material.',['50 µm','700×',70]),
    mk(KEY(c,6),5,'The trade-off','The embryo is destroyed','The step that gives us the stem cells <b>destroys the embryo</b>. That is the key limitation of cloned ESCs.',['50 µm','700×',70])];},
  labels(c){const t=c.t,o=[];const T=[0,1,2,3,4,5,6].map(i=>KEY(c,i));
   o.push({pos:V(-4.4,1.0,0),text:'Sheep A · mammary cell<small>diploid · full chromosomes</small>',dx:20,dy:-70,a:win(t,.8,T[1]-.4,.6,.6)});
   o.push({pos:V(2.0,1.6,0),text:'Egg · sheep B<small>zona pellucida</small>',dx:60,dy:-80,a:win(t,T[1]-.2,T[1]+4,.6,.6)});
   o.push({pos:V(3.3,1.8,0),text:'Egg nucleus removed<small>enucleation</small>',dx:-60,dy:-60,a:win(t,T[1]+4.5,T[2]-.3,.6,.6)});
   o.push({pos:V(.3,2.4,0),text:'Electrical pulse<small>activation</small>',dx:60,dy:-30,a:win(t,T[2]+5,T[2]+8.5,.6,.6)});
   o.push({pos:V(.3,.4,0),text:'Surrogate · sheep C<small>no genetic contribution</small>',dx:120,dy:-130,a:win(t,T[3]+2.5,T[4]-.4,.6,.6)});
   o.push({pos:V(-.3,-.4,0),text:'Dolly’s cell<small>nuclear DNA: sheep A</small>',dx:-50,dy:110,a:win(t,T[4]+.8,T[5]-.5,.6,.6)});o.push({pos:V(.9,.6,0),text:'Mitochondria: sheep B<small>egg donor</small>',dx:-60,dy:-130,a:win(t,T[4]+6,T[5]-.5,.6,.6)});
   o.push({pos:V(-1.2,1.0,0),text:'Inner cell mass<small>harvested</small>',dx:-30,dy:-70,a:win(t,T[5]+4.4,T[5]+9,.6,.6)});o.push({pos:V(0,-1.9,0),text:'Patient-matched ES cells',dx:30,dy:60,a:win(t,T[5]+10,T[6]+.5,.6,.6)});
   o.push({pos:V(0,.0,0),text:'Embryo destroyed',dx:60,dy:-100,a:win(t,T[6]+2,c.dur,.6,.6)});
   return o;}}}});
