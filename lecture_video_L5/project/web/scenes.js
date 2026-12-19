import {THREE,TK,W,H,h,svgEl,vis,setOp,clamp,lerp,easeOut,easeIO,prog,sm,mat,sphere,setFade,makeCell,makeHepatocyte,makeCardio,makeNeuron,makeSpindle,makeBlasto,setCut,fib,Lbl,project,projectW} from './lib.js';
export const SCENES=[];
const def=(id,opts,build)=>SCENES.push({id,opts,build});
const fr=(c,i,a)=>c.L[i]+(c.E[i]-c.L[i])*a;   // fraction through line i
const P=(root,css)=>h(root,'div','abs',null,css);
const card=(root,x,y,w,html,extra={})=>h(root,'div','card',html,Object.assign({left:x+'px',top:y+'px',width:w+'px'},extra));
const GERM={endo:TK.gold,meso:TK.coral,ecto:TK.violet};

// ===== S01 intro =====
def('s01',{bg:1},({el,svg,g})=>{
  const k=h(el,'div','kicker','Lecture 5',{position:'absolute',left:'120px',top:'290px'});
  const t=h(el,'div','h1','Introduction to<br>Pluripotent Stem Cells',{position:'absolute',left:'120px',top:'345px',width:'1000px'});
  const s=h(el,'div','p mute','A first encounter, with medical depth',{position:'absolute',left:'124px',top:'610px',fontSize:'38px'});
  const chips=['From first principles','Medical-student depth','Exam-ready'].map((x,i)=>h(el,'div','chip',x,{left:(124+[0,330,700][i])+'px',top:'720px'}));
  const hero=makeCell({r:2.3,color:TK.cyan,org:16,seed:7,op:.3});hero.position.set(4.6,-.2,0);g.add(hero);
  return (t0,c)=>{
    vis(k,t0,.6);vis(t,t0,.9,{d:1.2,dy:30});vis(s,t0,2.2,{d:1});
    chips.forEach((x,i)=>vis(x,t0,c.L[1]+i*.5,{d:.6}));
    hero.rotation.y=t0*.25;hero.rotation.x=.3+Math.sin(t0*.3)*.1;hero.position.y=-.2+Math.sin(t0*.7)*.12;setFade(hero,easeOut(prog(t0,.4,1.8)));
    hero.scale.setScalar(1+.015*Math.sin(t0*1.4));
    GL_cam(c,t0,14-t0*.04);
  };
});
function GL_cam(c,t,z,x=0,y=0){const cam=window.__cam;if(cam){cam.position.set(x,y,z);cam.lookAt(x,y,0);}}

// ===== S02 roadmap =====
def('s02',{bg:.55},({el})=>{
  const rows=[['1','What is a stem cell, and what does it do?'],['2','Where do we find stem cells?'],['3','Classification: potency and source<br><span class="mute" style="font-size:27px">embryonic · adult · induced pluripotent</span>'],['4','Isolating pluripotent stem cells<br><span class="mute" style="font-size:27px">including cloning</span>'],['5','The promise of the technology, and its obstacles']];
  const hd=h(el,'div','h2','Road map',{position:'absolute',left:'120px',top:'110px'});
  const els=rows.map((r,i)=>card(el,120,230+i*125,1080,`<div style="display:flex;align-items:center"><span class="num">${r[0]}</span><div class="h3" style="font-weight:600">${r[1]}</div></div>`,{padding:'16px 26px',height:'104px',display:'flex',alignItems:'center'}));
  const q=card(el,1280,330,540,`<div class="kicker" style="font-size:22px;margin-bottom:14px">Keep in mind</div><div class="h3" style="font-size:44px;line-height:1.2">How can we help the body repair what it cannot repair by itself?</div>`,{borderColor:'rgba(232,196,119,.6)'});
  return (t,c)=>{
    vis(hd,t,.5);
    const T=[c.L[0]+.1,fr(c,0,.55),c.L[1],c.L[2],fr(c,2,.6)];
    els.forEach((e,i)=>vis(e,t,T[i],{dx:-40,dy:0}));
    vis(q,t,c.L[3],{d:.9,dy:20});
  };
});

// ===== S03 definition (3D) =====
def('s03',{bg:.35},({el,svg,g})=>{
  const hd=h(el,'div','h2','What is a stem cell?',{position:'absolute',left:'100px',top:'105px'});
  const A=card(el,100,250,700,`<div class="h3"><span class="cy">①</span> Self-renewal</div><div class="p" style="margin-top:6px">Divides again and again to make a new copy of itself</div>`);
  const B=card(el,100,430,700,`<div class="h3"><span class="cy">②</span> Differentiation</div><div class="p" style="margin-top:6px">Turns into specialised cells, each with a specific job</div>`);
  const trio=[['Endoderm',GERM.endo],['Mesoderm',GERM.meso],['Ectoderm',GERM.ecto]].map((x,i)=>{const e=h(el,'div','chip',x[0],{left:(100+i*235)+'px',top:'668px',borderColor:x[1],background:x[1]+'22',color:x[1]});return e;});
  const trioT=h(el,'div','p mute','The three germ layers',{position:'absolute',left:'100px',top:'612px',fontSize:'26px'});
  const fn=card(el,100,780,1000,`<span class="gold" style="font-weight:700">Function</span> &nbsp;continuous repair of defective cells · regeneration of tissues`,{fontSize:'30px',borderColor:'rgba(131,199,154,.6)'});
  const stem=makeCell({r:1.25,color:TK.cyan,org:9,seed:2,op:.3}),d1=makeCell({r:1.25,color:TK.cyan,org:9,seed:2,op:.3}),d2=makeCell({r:1.25,color:TK.cyan,org:9,seed:2,op:.3});
  const hep=makeHepatocyte(.95),car=makeCardio(.8),neu=makeNeuron(.85);
  g.add(stem,d1,d2,hep,car,neu);
  const cx=4.2,cy=2.1;
  const labs=[new Lbl(el,svg,'<span class="endo">Endoderm</span><small>hepatocyte · liver</small>',GERM.endo),new Lbl(el,svg,'<span class="meso">Mesoderm</span><small>cardiomyocyte · heart</small>',GERM.meso),new Lbl(el,svg,'<span class="ecto">Ectoderm</span><small>neuron · brain</small>',GERM.ecto)];
  const stemLab=new Lbl(el,svg,'Stem cell<small>self-renews + differentiates</small>',TK.cyan);
  const arrows=[0,1,2].map(()=>svgEl(svg,'line',{stroke:'#A9B7C7','stroke-width':3,'stroke-dasharray':'8 8','stroke-linecap':'round'}));
  const hp=[new THREE.Vector3(1.9,-.9,0),new THREE.Vector3(4.4,-1.4,0),new THREE.Vector3(6.3,-.8,0)];
  return (t,c)=>{
    vis(hd,t,.4);vis(A,t,c.L[1]-.2);vis(B,t,c.L[2]-.2);
    trio.forEach((e,i)=>vis(e,t,c.L[3]+(c.E[3]-c.L[3])*(.25+.25*i),{dy:10}));vis(trioT,t,c.L[3]+(c.E[3]-c.L[3])*.2,{dy:0});
    vis(fn,t,c.L[5]+.3);
    // self-renewal: division L1..
    const dv=sm(t,c.L[1]+1.2,2.6), back=sm(t,c.L[2]+.2,1.2);
    const sIn=easeOut(prog(t,.3,1.0));
    stem.position.set(cx,cy,0);d1.position.set(cx-1.25*dv,cy,0);d2.position.set(cx+1.25*dv,cy,0);
    const pinch=dv<1?Math.sin(dv*Math.PI)*.0:0;
    const dividing=dv>0&&back<1;
    const split=dv>0.02&&back<.5;
    setFade(stem,sIn*(split?0:1));setFade(d1,sIn*(split?1:0));setFade(d2,sIn*(split?1:0));
    d1.scale.setScalar(.82);d2.scale.setScalar(.82);stem.scale.setScalar(1);
    stem.rotation.y=t*.3;d1.rotation.y=t*.3;d2.rotation.y=-t*.3;
    const tp=t<c.L[1]+1?1:1;
    // labels
    const sp=project(g,stem.position);
    stemLab.place(sp[0],sp[1]-60,sp[0]-150,sp[1]-200,(t>.8&&t<c.L[3]+.4?easeOut(prog(t,.8,.6)):0)*(1-prog(t,c.L[3],.4)),'l');
    // differentiation: stem moves up to center and three cells emerge
    const hs=[easeOut(prog(t,c.L[3]+.2,.9)),easeOut(prog(t,fr(c,3,.38),.9)),easeOut(prog(t,fr(c,3,.68),.9))];
    [hep,car,neu].forEach((o,i)=>{o.position.copy(hp[i]);setFade(o,hs[i]);o.scale.setScalar(.4+.6*hs[i]);o.rotation.y=t*.35+i;});
    car.rotation.z=.25;
    hp.forEach((p,i)=>{const a=project(g,new THREE.Vector3(cx,cy-1.2,0)),b=project(g,p.clone().add(new THREE.Vector3(0,1.2,0)));
      const q=hs[i];arrows[i].setAttribute('x1',a[0]);arrows[i].setAttribute('y1',a[1]);arrows[i].setAttribute('x2',lerp(a[0],b[0],q));arrows[i].setAttribute('y2',lerp(a[1],b[1],q));arrows[i].style.opacity=q*.9;
      const lp=project(g,p.clone().add(new THREE.Vector3(0,-1.25,0)));labs[i].place(lp[0],lp[1]-18,lp[0]-(i===2?95:90),lp[1]+22,hs[i],'l');});
  };
});

// ===== S04 signals + homeostasis =====
def('s04',{bg:.3},({el,svg})=>{
  const hd=h(el,'div','h2','What decides a stem cell\'s fate?',{position:'absolute',left:'100px',top:'105px'});
  const A=card(el,100,250,760,`<div class="h3 cy">Internal signals</div><div class="p">Specific genes switched on inside the cell</div>`);
  const B=card(el,100,430,760,`<div class="h3 gold">External signals</div><div class="p">Growth factors and cytokines from the surroundings, such as <b>TGF-β</b> and <b>FGF</b></div>`,{borderColor:'rgba(232,196,119,.5)'});
  const C=card(el,100,650,760,`<div class="h3 good">Tissue homeostasis</div><div class="p">The balance between self-renewal and differentiation</div>`,{borderColor:'rgba(131,199,154,.7)'});
  // seesaw
  const cx=1390,py=640;
  const gp=svgEl(svg,'g',{});
  svgEl(gp,'polygon',{points:`${cx-60},${py+150} ${cx+60},${py+150} ${cx},${py+20}`,fill:'#2b415a',stroke:'#57C7D9','stroke-width':2});
  const plank=svgEl(gp,'g',{});
  svgEl(plank,'rect',{x:cx-390,y:py-8,width:780,height:16,rx:8,fill:'#A9B7C7'});
  const oc=[],gc=[];
  for(let i=0;i<7;i++){const a=svgEl(plank,'circle',{cx:cx-330+((i%3)-1)*0+ (i%3)*44-40,cy:py-34-Math.floor(i/3)*44,r:21,fill:'#F2A65A',stroke:'#7a4a1a','stroke-width':2});oc.push(a);}
  for(let i=0;i<7;i++){const a=svgEl(plank,'circle',{cx:cx+260+(i%3)*44-40,cy:py-34-Math.floor(i/3)*44,r:21,fill:'#83C79A',stroke:'#2d5d41','stroke-width':2});gc.push(a);}
  const tL=h(el,'div','p','',{position:'absolute',left:'985px',top:'300px',width:'400px',textAlign:'center',fontSize:'31px',fontWeight:'650',lineHeight:'1.2'});
  tL.innerHTML='<span class="bad">Too much self-renewal</span><br><span class="mute" style="font-size:28px">cells pile up → tumours</span>';
  const tR=h(el,'div','p','',{position:'absolute',left:'1410px',top:'300px',width:'420px',textAlign:'center',fontSize:'31px',fontWeight:'650',lineHeight:'1.2'});
  tR.innerHTML='<span class="vio">Too much differentiation</span><br><span class="mute" style="font-size:28px">pool used up → ageing / degeneration</span>';
  const mid=h(el,'div','chip','Health lives in the middle',{left:cx-200+'px',top:'800px',borderColor:TK.green,background:'#83C79A22'});
  return (t,c)=>{
    vis(hd,t,.4);vis(A,t,c.L[1]);vis(B,t,fr(c,1,.45));vis(C,t,c.L[2]);
    const a1=sm(t,c.L[3]+.4,1.2),a2=sm(t,fr(c,3,.52),1.2),a3=sm(t,c.L[4],1.4);
    let ang=-13*a1*(1-a2)+13*a2; if(t>=c.L[4]) ang=lerp(13,0,a3);
    plank.setAttribute('transform',`rotate(${ang} ${cx} ${py})`);
    const left=Math.max(0,-ang)/13,right=Math.max(0,ang)/13;
    oc.forEach((e,i)=>e.style.opacity=i<2?1:left);gc.forEach((e,i)=>e.style.opacity=i<2?1:right);
    const on=t>c.L[2]-.2?easeOut(prog(t,c.L[2]-.2,.8)):0;gp.style.opacity=on;
    vis(tL,t,c.L[3]+.6,{out:fr(c,3,.5),dy:10});vis(tR,t,fr(c,3,.55),{out:c.L[4],dy:10});vis(mid,t,fr(c,4,.5));
  };
});

// ===== S05 where =====
def('s05',{bg:.25},({el,svg})=>{
  const hd=h(el,'div','h2','Where do we find stem cells?',{position:'absolute',left:'100px',top:'105px'});
  const b=svgEl(svg,'g',{});
  svgEl(b,'circle',{cx:430,cy:310,r:52,fill:'rgba(87,199,217,.12)',stroke:'#57C7D9','stroke-width':3});
  svgEl(b,'rect',{x:365,y:372,width:130,height:270,rx:46,fill:'rgba(87,199,217,.12)',stroke:'#57C7D9','stroke-width':3});
  [[372,400,305,590],[488,400,555,590],[405,630,392,900],[455,630,470,900]].forEach(p=>svgEl(b,'line',{x1:p[0],y1:p[1],x2:p[2],y2:p[3],stroke:'rgba(87,199,217,.5)','stroke-width':38,'stroke-linecap':'round'}));
  const hot=svgEl(svg,'circle',{cx:392,cy:760,r:26,fill:'#F08A78',opacity:0});
  const hot2=svgEl(svg,'circle',{cx:430,cy:640,r:20,fill:'#F08A78',opacity:0});
  const ln=svgEl(svg,'line',{x1:430,y1:760,x2:900,y2:520,stroke:'#F08A78','stroke-width':2,'stroke-dasharray':'6 6',opacity:0});
  const icon=(k)=>{const s=`<svg width="74" height="74" viewBox="0 0 74 74">`;
    if(k==='emb')return s+`<circle cx="37" cy="37" r="30" fill="none" stroke="#57C7D9" stroke-width="3"/><g fill="#A99BEA"><circle cx="26" cy="28" r="7"/><circle cx="38" cy="24" r="7"/><circle cx="31" cy="38" r="7"/></g></svg>`;
    if(k==='bm')return s+`<rect x="30" y="6" width="14" height="62" rx="7" fill="#E8DDC8"/><rect x="34" y="16" width="6" height="42" fill="#F08A78"/></svg>`;
    return s+`<path d="M12 56 C20 20 38 62 46 28 S60 10 64 18" fill="none" stroke="#E8C477" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="52" r="10" fill="#F08A78" opacity=".8"/></svg>`;};
  const row=(y,k,tit,sub,col)=>card(el,860,y,940,`<div style="display:flex;gap:22px;align-items:center"><div>${icon(k)}</div><div><div class="h3" style="color:${col}">${tit}</div><div class="p" style="font-size:28px">${sub}</div></div></div>`,{borderColor:col+'88'});
  const c1=row(210,'emb','Early embryo','Inner cell mass → embryonic stem cells',TK.violet);
  const c2=row(375,'bm','Mature tissues','e.g. bone marrow → adult (tissue-specific) stem cells',TK.cyan);
  const c3=row(540,'cord','Umbilical cord and placenta','after birth',TK.gold);
  const c4=card(el,860,705,940,`<div class="p" style="font-size:29px"><b class="cy">Haematopoietic</b> stem cells → every blood cell<br><b class="vio">Mesenchymal</b> stem cells → bone, cartilage, fat</div>`);
  const bd=h(el,'div','chip','Established therapy: bone marrow transplantation',{left:'860px',top:'850px',borderColor:TK.green,background:'#83C79A22',fontSize:'27px'});
  return (t,c)=>{
    vis(hd,t,.4);b.style.opacity=easeOut(prog(t,.4,1));
    vis(c1,t,fr(c,1,.0),{dx:40,dy:0});vis(c2,t,fr(c,1,.3),{dx:40,dy:0});vis(c3,t,fr(c,1,.62),{dx:40,dy:0});
    const pulse=.6+.4*Math.sin(t*4);const hv=t>fr(c,1,.3)?1:0;
    hot.setAttribute('opacity',hv*pulse*.85);hot2.setAttribute('opacity',hv*pulse*.6);ln.setAttribute('opacity',hv*.8);
    vis(c4,t,c.L[2]);vis(bd,t,c.L[3]+.2);
  };
});

// ===== S06 embryo: totipotent -> pluripotent (3D) =====
def('s06',{bg:.15},({el,svg,g})=>{
  const hd=h(el,'div','h2','Potency in real development',{position:'absolute',left:'100px',top:'105px'});
  const stages=[['Zygote','day 1'],['2 cells',''],['4 cells',''],['8 cells',''],['16 cells · morula','day 3–4'],['Blastocyst','day 5']];
  const rows=stages.map((s,i)=>h(el,'div','card',`<b>${s[0]}</b> <span class="mute" style="font-size:24px">${s[1]}</span>`,{left:'100px',top:(210+i*92)+'px',width:'470px',padding:'14px 22px',fontSize:'30px'}));
  const toti=card(el,620,300,360,`<div class="h3 gold">TOTIPOTENT</div><div class="p" style="font-size:26px">embryo + extra-embryonic tissue (placenta, cord)</div>`,{borderColor:TK.gold});
  const pluri=card(el,620,640,360,`<div class="h3 vio">PLURIPOTENT</div><div class="p" style="font-size:26px">inner cell mass · all 3 germ layers · not placenta</div>`,{borderColor:TK.violet});
  const rule=card(el,100,770,500,`<span class="gold"><b>Totipotent</b></span>: embryo + placenta &nbsp;|&nbsp; <span class="vio"><b>Pluripotent</b></span>: 3 germ layers, no placenta`,{fontSize:'28px',borderColor:'rgba(255,255,255,.4)'});
  // cleavage
  const R0=2.6,kk=[0,1,2,3,4];
  const rK=kk.map(k=>R0/Math.pow(2,k/3)*.98);
  const axes=[[1,0,0],[0,1,0],[0,0,1],[.7,.7,0]].map(a=>new THREE.Vector3(...a).normalize());
  const Pk=[[new THREE.Vector3()]];
  for(let k=1;k<=4;k++){const prev=Pk[k-1],out=[];prev.forEach(p=>{out.push(p.clone().addScaledVector(axes[k-1],rK[k]*.92),p.clone().addScaledVector(axes[k-1],-rK[k]*.92));});Pk.push(out);}
  // fit last stage inside R0
  const maxr=Math.max(...Pk[4].map(p=>p.length()))+rK[4];const fit=Math.min(1,R0*1.08/maxr);Pk.forEach(a=>a.forEach(p=>p.multiplyScalar(fit)));
  const cells=[];const morula=new THREE.Group();g.add(morula);
  const zona=new THREE.Mesh(new THREE.SphereGeometry(R0*1.3,40,28),mat('#CFE8F2',{op:.07,rim:.8,side:THREE.DoubleSide}));morula.add(zona);
  for(let i=0;i<16;i++){const c=makeCell({r:1,color:i%2?TK.cyan:'#7FD0E0',nucCol:TK.gold,nuc:.4,org:2,seed:i+9,op:.34});morula.add(c);cells.push(c);}
  const bl=makeBlasto(3,{cut:true});g.add(bl);setCut(bl,true,[.5,.38,.78],0);
  g.position.set(3.1,-.25,0);
  const lbT=new Lbl(el,svg,'Trophoblast<small>→ placenta</small>',TK.cyan),lbB=new Lbl(el,svg,'Blastocoel<small>fluid-filled cavity</small>','#9fd4ff'),lbI=new Lbl(el,svg,'Inner cell mass<small>pluripotent</small>',TK.violet);
  return (t,c)=>{
    vis(hd,t,.4);
    rows.forEach((r,i)=>{const T=[c.L[1]+.3,fr(c,2,.05),fr(c,2,.2),fr(c,2,.35),fr(c,2,.55),c.L[3]+.3][i];vis(r,t,T,{dx:-30,dy:0});
      const cur=i===5?(t>=T):(t>=T&&t<[c.L[1]+.3,fr(c,2,.05),fr(c,2,.2),fr(c,2,.35),fr(c,2,.55),c.L[3]+.3][i+1]);r.style.borderColor=cur?(i<5?TK.gold:TK.violet):'rgba(87,199,217,.28)';});
    vis(toti,t,fr(c,2,.55),{out:c.L[4]+.01,od:.01});setOp(toti,Math.max(0,easeOut(prog(t,fr(c,2,.55),.6)))*1);
    vis(pluri,t,c.L[4]+.3);vis(rule,t,c.L[5]);
    // stage float
    const zIn=easeOut(prog(t,c.L[1]-.5,1.2));
    const ds=[prog(t,fr(c,2,.05),1.0),prog(t,fr(c,2,.2),1.0),prog(t,fr(c,2,.35),1.0),prog(t,fr(c,2,.55),1.0)];
    const s=ds.reduce((a,b)=>a+easeIO(b),0);
    const k=Math.min(3,Math.floor(s)),e=s>=4?1:s-k;
    cells.forEach((cl,j)=>{let pos,r,v;
      if(s>=4){pos=Pk[4][j];r=rK[4];v=1;}
      else{ if(j>=Math.pow(2,k+1)){v=0;pos=Pk[k+1][0];r=1;} else {v=1;const par=Pk[k][j>>1],chi=Pk[k+1][j];pos=par.clone().lerp(chi,e);r=lerp(rK[k],rK[k+1],e);} }
      cl.position.copy(pos);cl.scale.setScalar(Math.max(r,.01));cl.visible=v>0;cl.rotation.y=t*.2;});
    const mf=1-easeIO(prog(t,c.L[3]-.3,1.2));
    setFade(morula,zIn*mf);morula.rotation.y=t*.2;morula.scale.setScalar(.8);
    const bf=easeIO(prog(t,c.L[3]-.1,1.4));
    setFade(bl,bf);bl.scale.setScalar(.85*(.7+.3*bf));bl.rotation.y=-.1+.18*Math.sin(t*.4);bl.rotation.x=.1;
    const ub=bf>.6?1:0;
    const a=fr(c,3,.38),b=fr(c,3,.62),ic=fr(c,3,.8);
    const pT=project(bl,new THREE.Vector3(1.8,-1.4,-1.7)),pB=project(bl,new THREE.Vector3(.3,.3,-1.3)),pI=project(bl,bl.userData.pole);
    lbT.place(pT[0],pT[1],pT[0]+120,pT[1]+60,easeOut(prog(t,a,.6))*ub,'l');
    lbB.place(pB[0],pB[1],pB[0]+250,pB[1]-120,easeOut(prog(t,b,.6))*ub,'l');
    lbI.place(pI[0],pI[1],pI[0]-60,pI[1]-250,easeOut(prog(t,ic,.6))*ub,'l');
    const pu=t>c.L[4]?1+.07*Math.sin(t*4):1;bl.userData.icm.forEach(m=>m.scale.setScalar(pu));
  };
});

// ===== S07 narrowing potency =====
def('s07',{bg:.2},({el,svg})=>{
  const hd=h(el,'div','h2','Potency narrows, like a tree',{position:'absolute',left:'100px',top:'105px'});
  const lv=[['Totipotent','embryo + placenta',TK.gold],['Pluripotent','all 3 germ layers',TK.violet],['Multipotent','a closely related family',TK.cyan],['Oligopotent','only a few cell types','#7FD0E0'],['Unipotent','one cell type',TK.green]];
  const rows=lv.map((l,i)=>h(el,'div','card',`<div style="display:flex;justify-content:space-between;align-items:baseline"><span class="h3" style="color:${l[2]}">${l[0]}</span><span class="p" style="font-size:27px;opacity:0" id="kw${i}">${l[1]}</span></div>`,{left:'100px',top:(220+i*118)+'px',width:'680px',padding:'18px 26px',borderColor:l[2]+'88'}));
  const kws=rows.map((r,i)=>r.querySelector('#kw'+i));
  const g=svgEl(svg,'g',{});
  const node=(x,y,w,txt,sub,col)=>{ const two=Array.isArray(txt);const n=svgEl(g,'g',{});svgEl(n,'rect',{x:x-w/2,y:y-44,width:w,height:88,rx:18,fill:'rgba(25,40,58,.9)',stroke:col,'stroke-width':2.5});
    const t=svgEl(n,'text',{x,y:two?y-8:y-4,'text-anchor':'middle','font-size':two?25:27,'font-weight':650,fill:'#F3F6FA','font-family':'Inter'});if(two){t.textContent=txt[0];const t2=svgEl(n,'text',{x,y:y+24,'text-anchor':'middle','font-size':25,'font-weight':650,fill:'#F3F6FA','font-family':'Inter'});t2.textContent=txt[1];}else t.textContent=txt;
    const u=svgEl(n,'text',{x,y:y+28,'text-anchor':'middle','font-size':22,fill:col,'font-family':'Inter'});u.textContent=sub;return n;};
  const edge=(x1,y1,x2,y2)=>{const l=svgEl(g,'path',{d:`M${x1} ${y1} C ${x1} ${(y1+y2)/2}, ${x2} ${(y1+y2)/2}, ${x2} ${y2}`,fill:'none',stroke:'#A9B7C7','stroke-width':3,'stroke-linecap':'round'});const L=l.getTotalLength();l.style.strokeDasharray=L;l.userData={L};return l;};
  const N={hsc:node(1360,270,520,'Haematopoietic stem cell','multipotent',TK.cyan),
    mye:node(1150,480,330,'Myeloid progenitor','oligopotent','#7FD0E0'),lym:node(1600,480,330,'Lymphoid progenitor','oligopotent','#7FD0E0'),
    my2:node(1150,660,350,['red cells · platelets','granulocytes · monocytes'],'','#A9B7C7'),ly2:node(1600,660,250,['T · B · NK','lymphocytes'],'','#A9B7C7'),
    msc:node(1230,850,380,'Muscle stem cell','unipotent',TK.green),mus:node(1600,850,260,'Muscle fibres','',"#A9B7C7")};
  const E={a:edge(1360,314,1150,436),b:edge(1360,314,1600,436),c:edge(1150,524,1150,616),d:edge(1600,524,1600,616),e:edge(1420,850,1470,850)};
  Object.values(N).forEach(n=>n.style.opacity=0);Object.values(E).forEach(e=>e.style.strokeDashoffset=e.userData.L);
  const show=(n,t,t0)=>{n.style.opacity=easeOut(prog(t,t0,.6));};
  const draw=(e,t,t0)=>{e.style.strokeDashoffset=e.userData.L*(1-easeIO(prog(t,t0,.9)));};
  return (t,c)=>{
    vis(hd,t,.4);
    rows.forEach((r,i)=>{const T=i<2?c.L[0]+.3+i*.4:i===2?c.L[1]:i===3?c.L[2]:c.L[3];vis(r,t,T,{dx:-30,dy:0});
      const hi=(i===2&&t>=c.L[1]&&t<c.L[2])||(i===3&&t>=c.L[2]&&t<c.L[3])||(i===4&&t>=c.L[3]&&t<c.L[4]);r.style.background=hi?'rgba(87,199,217,.2)':'rgba(25,40,58,.82)';});
    show(N.hsc,t,c.L[1]+.3);
    show(N.mye,t,c.L[2]+.6);show(N.lym,t,fr(c,2,.55));draw(E.a,t,c.L[2]+.3);draw(E.b,t,fr(c,2,.4));
    show(N.my2,t,fr(c,2,.62));show(N.ly2,t,fr(c,2,.72));draw(E.c,t,fr(c,2,.55));draw(E.d,t,fr(c,2,.65));
    show(N.msc,t,c.L[3]+.5);show(N.mus,t,fr(c,3,.6));draw(E.e,t,fr(c,3,.55));
    kws.forEach((k,i)=>{k.style.opacity=easeOut(prog(t,fr(c,4,.12+.17*i),.5));});
  };
});

// ===== S08 sources table =====
def('s08',{bg:.15},({el})=>{
  const hd=h(el,'div','h2','Classification by source',{position:'absolute',left:'100px',top:'105px'});
  const rowsL=['Potency','Numbers','Immune rejection','Ethical concerns','Sources'];
  const cols=[
   {n:'Adult (tissue-specific)',col:TK.cyan,x:560,c:['Multipotent','<span class="bad">Few</span> · hard to isolate','<span class="good">None</span> (patient\'s own cells)','<span class="good">None</span>','Bone marrow · placenta / cord · mesenchymal']},
   {n:'Embryonic (ESC)',col:TK.violet,x:990,c:['Pluripotent','<span class="good">Large numbers</span>','<span class="bad">May occur</span>','<span class="bad">Yes</span>','IVF · aborted · cloned embryos']},
   {n:'Induced pluripotent (iPS)',col:TK.gold,x:1420,c:['Pluripotent','Made from adult cells','<span class="good">Very low</span> (autologous)','<span class="good">No embryo needed</span>','Reprogrammed fibroblasts']}];
  const y0=330,rh=108;
  const lab=rowsL.map((r,i)=>h(el,'div','h3 mute',r,{position:'absolute',left:'100px',top:(y0+i*rh+22)+'px',fontSize:'30px',width:'440px'}));
  const heads=cols.map(cc=>h(el,'div','card',`<b style="color:${cc.col};font-size:30px">${cc.n}</b>`,{left:cc.x+'px',top:'210px',width:'380px',padding:'20px 18px',textAlign:'center',borderColor:cc.col}));
  const cells=cols.map(cc=>cc.c.map((tx,i)=>h(el,'div','p','<div>'+tx+'</div>',{position:'absolute',left:cc.x+'px',top:(y0+i*rh)+'px',width:'380px',height:(rh-14)+'px',display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:'27px',lineHeight:'1.2',background:cc.col+'14',border:'1px solid '+cc.col+'44',borderRadius:'14px',padding:'6px 12px'})));
  return (t,c)=>{
    vis(hd,t,.4);vis(heads[0],t,c.L[1]-.2);vis(heads[1],t,c.L[2]-.2);vis(heads[2],t,c.L[3]-.2);
    lab.forEach((l,i)=>vis(l,t,c.L[0]+.5+i*.2,{dx:-20,dy:0}));
    cells.forEach((col,k)=>col.forEach((e,i)=>{const L=[c.L[1],c.L[2],c.L[3]][k],D=[c.E[1],c.E[2],c.E[3]][k];vis(e,t,L+(D-L)*(.08+.17*i),{dy:10});}));
  };
});

// ===== S09 generating ESC lines (3D) =====
def('s09',{bg:.1},({el,svg,g})=>{
  const hd=h(el,'div','h2','Making an embryonic stem cell line',{position:'absolute',left:'100px',top:'105px'});
  const steps=[['1','Blastocyst, day 4–5'],['2','Isolate the inner cell mass → culture dish<br><span class="mute" style="font-size:24px">medium · 37 °C · 5% CO₂</span>'],['3','Feeder layer: inactivated mouse embryonic fibroblasts<br><span class="mute" style="font-size:24px">sticky surface + nutrients</span>'],['4','Cells divide and spread over the dish'],['5','Gently removed and replated into several dishes']];
  const cards=steps.map((s,i)=>card(el,100,205+i*112,610,`<div style="display:flex;align-items:center"><span class="num">${s[0]}</span><div class="p" style="font-size:27px;line-height:1.2;color:#F3F6FA">${s[1]}</div></div>`,{padding:'14px 20px'}));
  const note=card(el,100,790,780,`<span class="gold"><b>Dates:</b></span> human ESCs — Thomson, <b>1998</b> &nbsp;·&nbsp; rhesus-monkey ESCs — 1995`,{fontSize:'27px',borderColor:'rgba(232,196,119,.6)'});
  const bl=makeBlasto(3,{cut:true});setCut(bl,true,[.5,.38,.78],0);bl.position.set(3.1,-.25,0);g.add(bl);
  // dish
  const dishG=new THREE.Group();g.add(dishG);
  const mkDish=()=>{const d=new THREE.Group();
    d.add(new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,.2,64),mat('#7FB8D8',{op:.35,rim:1.4})));
    const wall=new THREE.Mesh(new THREE.CylinderGeometry(3.65,3.65,.9,64,1,true),mat('#CFE8F2',{op:.16,rim:1.5,side:THREE.DoubleSide}));wall.position.y=.35;d.add(wall);
    const med=new THREE.Mesh(new THREE.CylinderGeometry(3.5,3.5,.5,64),mat('#F08A78',{op:.16,rim:.8}));med.position.y=.3;d.add(med);return d;};
  const main=mkDish();dishG.add(main);
  const feeders=new THREE.Group();main.add(feeders);let sd=3;const rn=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
  for(let i=0;i<300;i++){const a=rn()*6.28,r=Math.sqrt(rn())*3.35;const f=sphere('#9FB2CC',1,{op:.5,rim:.8});f.scale.set(.36,.08,.12);f.position.set(Math.cos(a)*r,.18,Math.sin(a)*r);f.rotation.y=rn()*3.14;feeders.add(f);}
  const colony=[];const colG=new THREE.Group();main.add(colG);
  for(let i=0;i<110;i++){const a=i*2.399,r=Math.sqrt(i)*.19,cl=makeCell({r:.24,color:TK.violet,nucCol:TK.gold,nuc:.55,org:0,op:.5,seed:i+1});cl.position.set(Math.cos(a)*r,.3+Math.max(0,.4-r*.22),Math.sin(a)*r);colG.add(cl);colony.push(cl);}
  const icmDrop=[];for(let i=0;i<14;i++)icmDrop.push(colony[i]);
  const small=[[5.6,-1.9],[6.5,.8],[4.9,2.7]].map(p=>{const d=mkDish();d.position.set(p[0],0,p[1]);d.scale.setScalar(.4);const cg=new THREE.Group();d.add(cg);
    for(let i=0;i<30;i++){const a=i*2.399,r=Math.sqrt(i)*.22,cl=makeCell({r:.24,color:TK.violet,nucCol:TK.gold,nuc:.55,org:0,op:.5,seed:i+3});cl.position.set(Math.cos(a)*r,.32,Math.sin(a)*r);cg.add(cl);}
    dishG.add(d);return d;});
  dishG.position.set(0,-.7,0);main.position.set(1.4,0,0);
  const lbF=new Lbl(el,svg,'Feeder layer<small>inactivated mouse fibroblasts</small>','#9FB2CC');
  const chip=h(el,'div','chip','37 °C · 5% CO₂ · culture medium',{left:'1060px',top:'160px',borderColor:TK.coral,background:'#F08A7822',fontSize:'26px'});
  const lbI=new Lbl(el,svg,'Inner cell mass<small>transferred to the dish</small>',TK.violet);
  return (t,c)=>{
    vis(hd,t,.4);
    const T=[c.L[1]-.5,c.L[2]+.2,c.L[3]+.2,fr(c,4,.0),fr(c,4,.5)];cards.forEach((cd,i)=>{vis(cd,t,T[i],{dx:-30,dy:0});const cur=t>=T[i]&&(i===4||t<T[i+1]);cd.style.borderColor=cur?TK.cyan:'rgba(87,199,217,.28)';});
    vis(note,t,fr(c,1,.55));
    const mv=sm(t,c.L[2]-.4,1.2); // blasto->dish
    const cam=window.__cam;
    cam.position.set(lerp(0,2.1,mv),lerp(0,7.6,mv),lerp(14,11.2,mv));cam.lookAt(lerp(0,2.3,mv),lerp(0,-.7,mv),0);
    const bf=easeIO(prog(t,.3,1.2))*(1-easeIO(prog(t,c.L[2]+.3,1.0)));
    setFade(bl,bf);bl.rotation.y=-.1+.18*Math.sin(t*.4);bl.scale.setScalar(.85);bl.rotation.x=.1;
    const df=easeIO(prog(t,c.L[2]-.2,1.2));setFade(main,df);
    const ff=easeIO(prog(t,c.L[3]+.3,1.5));setFade(feeders,df*ff);
    // colony growth
    const drop=easeOut(prog(t,c.L[2]+.6,1.6));
    const grow=sm(t,fr(c,4,.0),(c.E[4]-c.L[4])*.4);
    colony.forEach((cl,i)=>{const n=i<14?1:grow*(i/110<grow?1:0);const vf=i<14?drop:(i/110<grow?1:0);
      setFade(cl,vf*df);const base=cl.userData.base||(cl.userData.base=cl.position.clone());
      cl.position.y=base.y+(i<14?(1-drop)*3.2:0);cl.rotation.y=t*.4;});
    colG.position.y=0;
    const sf=sm(t,fr(c,4,.62),1.2);small.forEach((d,i)=>{setFade(d,sf*easeOut(prog(t,fr(c,4,.62)+i*.5,.9)));});
    // labels
    const pF=project(g,new THREE.Vector3(1.4+3.0,-.5,.9));
    lbF.place(pF[0],pF[1],pF[0]+80,pF[1]+110,easeOut(prog(t,c.L[3]+1.2,.6))*(t<fr(c,4,.3)?1:Math.max(0,1-prog(t,fr(c,4,.3),.5))),'l');
    const pI=project(g,new THREE.Vector3(1.4,.1,0));
    lbI.place(pI[0],pI[1],pI[0]-80,pI[1]-190,easeOut(prog(t,c.L[2]+1.8,.6))*Math.max(0,1-prog(t,c.L[3]+.5,.5)),'c');
    vis(chip,t,c.L[2]+.5);
  };
});

// ===== S10 proving pluripotency (lecture micrographs) =====
def('s10',{bg:0},({el})=>{
  const hd=h(el,'div','h2','How do we prove pluripotency?',{position:'absolute',left:'100px',top:'105px'});
  const A=h(el,'div','abs',null,{left:'0',top:'0',width:'1920px',height:'1080px'});
  const B=h(el,'div','abs',null,{left:'0',top:'0',width:'1920px',height:'1080px'});
  const im=(par,src,x,y,w,hh)=>{const i=h(par,'img','fig');i.src='img/'+src+'.png';Object.assign(i.style,{left:x+'px',top:y+'px',width:w+'px',height:hh+'px'});return i;};
  const lab=(par,x,y,w,html,col)=>h(par,'div','p',html,{position:'absolute',left:x+'px',top:y+'px',width:w+'px',fontSize:'25px',lineHeight:'1.15',color:col||'#D7E0EA',textAlign:'center'});
  // stage A
  const col=im(A,'fig_colony',100,260,400,290);const colL=lab(A,100,560,400,'Human pluripotent stem-cell colony<br><span class="mute" style="font-size:22px">phase contrast, grown on feeder cells</span>');
  const k1=h(A,'div','kicker','1 · Pluripotency markers',{position:'absolute',left:'560px',top:'195px',fontSize:'22px'});
  const st=[['fig_ssea4','SSEA-4','surface marker'],['fig_sox2','Sox2','nuclear transcription factor'],['fig_oct4','Oct4','nuclear transcription factor']].map((s,i)=>({i:im(A,s[0],560+i*420,235,390,250),l:lab(A,560+i*420,492,390,`<b>${s[1]}</b> · ${s[2]}`)}));
  const k2=h(A,'div','kicker','2 · All three germ layers',{position:'absolute',left:'560px',top:'570px',fontSize:'22px'});
  const gl=[['fig_sox17','Sox17','Endoderm',TK.gold],['fig_sox9','Sox9','Mesoderm',TK.coral],['fig_tubb3','β-III tubulin','Ectoderm',TK.violet]].map((s,i)=>({i:im(A,s[0],560+i*420,610,390,230),l:lab(A,560+i*420,848,390,`${s[1]} → <b>${s[2]}</b>`,s[3])}));
  const k3=lab(A,100,700,400,'Cells proven pluripotent by staining and by differentiation','#A9B7C7');k3.style.textAlign='left';
  // stage B
  const tk=im(B,'fig_teratoma_kidney',100,200,610,527);const tt=im(B,'fig_teratoma_tissues',750,200,560,349);
  const tcap=h(B,'div','chip','Teratoma ≈ 2× kidney size, compressing it',{left:'100px',top:'745px',borderColor:TK.coral,background:'#F08A7822',fontSize:'25px'});
  const list=card(B,1350,200,470,`<div class="kicker" style="font-size:20px;margin-bottom:10px">Mixed tissues in one tumour</div><div class="p" style="font-size:27px;line-height:1.5"><span class="endo">●</span> skin with keratin<br><span class="ecto">●</span> brain tissue<br><span class="meso">●</span> striated &amp; smooth muscle<br><span class="meso">●</span> lymphoid tissue</div>`);
  const items=list.querySelectorAll('span.p, .p');
  const clin=card(B,750,590,1070,`<span class="cy"><b>Beyond the slides</b></span> · in patients, teratomas are germ-cell tumours: <b>ovarian dermoid cysts</b>, <b>sacrococcygeal teratoma</b> in newborns`,{fontSize:'27px'});
  const ban=card(B,100,800,1720,`<div style="display:flex;justify-content:space-around;font-size:34px;font-weight:650"><span class="good">Best proof of pluripotency</span><span style="color:#A9B7C7">⇄</span><span class="bad">Biggest danger in a patient</span></div>`,{padding:'16px',borderColor:'rgba(232,196,119,.6)'});
  const cr=h(el,'div','p mute','Micrographs: figures from the lecture slides',{position:'absolute',right:'60px',top:'918px',fontSize:'20px'});
  return (t,c)=>{
    vis(hd,t,.4);
    const aOut=c.L[3]-.3;
    A.style.opacity=(easeOut(prog(t,.4,.6))*(1-prog(t,aOut,.5))).toFixed(3);A.style.visibility=t>aOut+.6?'hidden':'visible';
    vis(col,t,c.L[0]+.3,{dy:0});vis(colL,t,c.L[0]+.6,{dy:0});vis(k3,t,c.L[0]+1,{dy:0});
    vis(k1,t,c.L[1]-.2,{dy:0});st.forEach((s,i)=>{const T=fr(c,1,.35+.2*i);vis(s.i,t,T,{dy:14});vis(s.l,t,T+.2,{dy:6});});
    vis(k2,t,c.L[2]-.2,{dy:0});gl.forEach((s,i)=>{const T=fr(c,2,.2+.28*i);vis(s.i,t,T,{dy:14});vis(s.l,t,T+.2,{dy:6});});
    B.style.opacity=(easeOut(prog(t,c.L[3]-.1,.7))).toFixed(3);B.style.visibility=t>c.L[3]-.2?'visible':'hidden';
    const bT=c.L[3]-.1;vis(tk,t,bT,{dy:0});vis(tt,t,fr(c,3,.4),{dy:0});vis(tcap,t,fr(c,3,.75),{dy:0});vis(list,t,fr(c,3,.45),{dy:0});vis(clin,t,c.L[4]+.2,{dy:0});vis(ban,t,c.L[5]+.3,{dy:0});
    vis(cr,t,.8,{dy:0});
  };
});

// ===== S11 challenges =====
def('s11',{bg:.1},({el})=>{
  const hd=h(el,'div','h2','Challenges of embryonic stem cells',{position:'absolute',left:'100px',top:'105px'});
  const items=[['Chromosomal abnormalities in number and structure found in some hESC lines','Genomic stability'],['Must be differentiated into the right cell type before clinical use','Differentiation'],['Growth must be controlled in the patient: <b class="gold">risk of teratoma</b>','Safety'],['Mouse feeder cells: xenotransplantation problem, hard to separate later','Xeno-contamination'],['Very high risk of <b class="gold">immune rejection</b>: foreign tissue','Immunology']];
  const cs=items.map((x,i)=>card(el,100,200+i*118,1320,`<div style="display:flex;align-items:center;justify-content:space-between"><div style="display:flex;align-items:center"><span class="num">${i+1}</span><div class="p" style="font-size:30px;line-height:1.2;color:#F3F6FA;width:900px">${x[0]}</div></div><div class="chip" style="position:static;font-size:22px;border-color:rgba(255,255,255,.3);background:rgba(255,255,255,.06)">${x[1]}</div></div>`,{padding:'14px 24px'}));
  const pair=card(el,1480,330,340,`<div class="kicker" style="font-size:20px">Classic short answer</div><div class="h3 gold" style="margin-top:12px">Teratoma</div><div class="h3 gold">+ Immune rejection</div>`,{borderColor:TK.gold});
  return (t,c)=>{
    vis(hd,t,.4);
    const T=[c.L[1],c.L[2],c.L[3],c.L[4],c.L[5]];cs.forEach((e,i)=>{vis(e,t,T[i],{dx:-40,dy:0});
      const hi=t>c.L[6]&&(i===2||i===4);e.style.borderColor=hi?TK.gold:'rgba(87,199,217,.28)';e.style.boxShadow=hi?'0 0 30px rgba(232,196,119,.35)':'0 10px 40px rgba(0,0,0,.35)';});
    vis(pair,t,c.L[6]+.2,{dx:30,dy:0});
  };
});

// ===== S12 cloning =====
def('s12',{bg:.1},({el})=>{
  const hd=h(el,'div','h2','Cloning: three meanings',{position:'absolute',left:'100px',top:'105px'});
  const b0=card(el,100,205,1720,`<span class="gold"><b>Goal:</b></span> embryonic stem cells that are <b>genetically matched</b> to the patient`,{fontSize:'33px',borderColor:'rgba(232,196,119,.6)'});
  const b1=card(el,100,205,1720,`<span class="cy"><b>Cloning</b></span> = creating an exact genetic replica of a cell, tissue or organism. The copy is a <b>clone</b>.`,{fontSize:'33px'});
  const dna=`<svg width="200" height="96" viewBox="0 0 200 96"><rect x="6" y="20" width="76" height="26" rx="6" fill="#F2A65A"/><rect x="118" y="20" width="76" height="26" rx="6" fill="#57C7D9"/><rect x="62" y="58" width="76" height="26" rx="6" fill="#A99BEA"/><path d="M100 4 L100 54" stroke="#F08A78" stroke-width="3" stroke-dasharray="5 5"/><text x="44" y="39" font-size="16" text-anchor="middle" fill="#0b121c" font-family="Inter" font-weight="700">gene 1</text><text x="156" y="39" font-size="16" text-anchor="middle" fill="#0b121c" font-family="Inter" font-weight="700">gene 2</text><text x="100" y="77" font-size="16" text-anchor="middle" fill="#0b121c" font-family="Inter" font-weight="700">insert</text></svg>`;
  const two=`<svg width="200" height="96" viewBox="0 0 200 96"><g fill="#F3F6FA"><ellipse cx="52" cy="48" rx="34" ry="22"/><circle cx="26" cy="38" r="12"/><ellipse cx="148" cy="48" rx="34" ry="22"/><circle cx="122" cy="38" r="12"/></g><g stroke="#F3F6FA" stroke-width="5" stroke-linecap="round"><path d="M36 66v16M68 66v16M132 66v16M164 66v16"/></g><text x="100" y="54" font-size="30" text-anchor="middle" fill="#57C7D9" font-family="Inter" font-weight="800">=</text></svg>`;
  const ther=`<svg width="200" height="96" viewBox="0 0 200 96"><circle cx="30" cy="30" r="12" fill="#F3F6FA"/><rect x="18" y="46" width="24" height="36" rx="10" fill="#F3F6FA"/><path d="M58 52 H120" stroke="#A9B7C7" stroke-width="3"/><path d="M114 44 l10 8 l-10 8" fill="none" stroke="#A9B7C7" stroke-width="3"/><ellipse cx="156" cy="56" rx="34" ry="12" fill="none" stroke="#57C7D9" stroke-width="3"/><g fill="#A99BEA"><circle cx="146" cy="52" r="7"/><circle cx="158" cy="48" r="7"/><circle cx="166" cy="56" r="7"/></g></svg>`;
  const defs=[['Reproductive cloning',two,['Makes two identical individuals','Very difficult','<span class="bad"><b>Illegal on humans</b></span>'],TK.coral],['Molecular cloning',dna,['Studies what a gene does','Routine in biology labs','“Cut and paste”'],TK.cyan],['Therapeutic cloning',ther,['Same technique as reproductive cloning','Does <b>not</b> make a person','Aim: patient-matched embryonic stem cells'],TK.violet]];
  const cs=defs.map((d,i)=>card(el,100+i*590,320,540,`<div class="h3" style="color:${d[3]}">${d[0]}</div><div style="margin:14px 0">${d[1]}</div><div class="p" style="font-size:28px;line-height:1.35">${d[2].map(x=>'• '+x).join('<br>')}</div>`,{height:'440px',borderColor:d[3]+'88'}));
  const bn=card(el,100,800,1720,`Reproductive and therapeutic cloning both rely on <b class="cy">somatic cell nuclear transfer (SCNT)</b> · the Dolly experiment`,{fontSize:'32px',borderColor:TK.cyan,textAlign:'center'});
  return (t,c)=>{
    vis(hd,t,.4);
    setOp(b0,easeOut(prog(t,c.L[0]+.3,.6))*(1-prog(t,c.L[1],.4)));vis(b1,t,c.L[1]+.2,{dy:10});
    cs.forEach((e,i)=>vis(e,t,[c.L[2],c.L[3],c.L[4]][i],{dy:24}));
    vis(bn,t,c.L[5]+.2);
  };
});

// ===== S13 SCNT (3D then 2D) =====
def('s13',{bg:.05},({el,svg,g})=>{
  const hd=h(el,'div','h2','Somatic cell nuclear transfer',{position:'absolute',left:'100px',top:'105px'});
  const stepChips=['Step 1 · Somatic donor cell','Step 2 · Enucleation','Step 3 · Nuclear transfer + activation'].map(x=>h(el,'div','chip',x,{left:'100px',top:'205px',fontSize:'28px'}));
  const donor=makeCell({r:1.15,color:'#B7A6D8',nucCol:TK.gold,nuc:.42,org:6,seed:5,op:.34});donor.position.set(-4.4,.6,0);
  const egg=makeCell({r:1.9,color:'#F2B8A8',nucCol:TK.violet,nuc:.2,org:10,seed:8,op:.3});egg.position.set(1.8,.2,0);
  const zona=new THREE.Mesh(new THREE.SphereGeometry(2.35,40,28),mat('#CFE8F2',{op:.07,rim:.9,side:THREE.DoubleSide}));zona.position.copy(egg.position);
  const dn=sphere(TK.gold,.42,{op:1,rim:.5}),en=sphere(TK.violet,.38,{op:1,rim:.5});
  const pip=new THREE.Group();const pb=new THREE.Mesh(new THREE.CylinderGeometry(.2,.07,5,20),mat('#CFE8F2',{op:.35,rim:1.4,side:THREE.DoubleSide}));pb.rotation.z=Math.PI/2;pb.position.x=2.5;pip.add(pb);
  const two=[makeCell({r:1.3,color:'#F2B8A8',nucCol:TK.gold,nuc:.3,org:3,seed:2,op:.34}),makeCell({r:1.3,color:'#F2B8A8',nucCol:TK.gold,nuc:.3,org:3,seed:3,op:.34})];
  g.add(donor,egg,zona,dn,en,pip,...two);
  const sparks=svgEl(svg,'g',{});const sp=[...Array(7)].map(()=>svgEl(sparks,'polyline',{fill:'none',stroke:'#E8C477','stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round'}));
  const lbD=new Lbl(el,svg,'Sheep A · mammary cell<small>somatic · full chromosome number</small>',TK.violet);
  const lbE=new Lbl(el,svg,'Sheep B · egg<small>nucleus removed = enucleation</small>',TK.coral);
  // 2D panels
  const mk=(x,y,w,html,col)=>card(el,x,y,w,html,{borderColor:col||'rgba(87,199,217,.28)',textAlign:'center'});
  const A=h(el,'div','abs',null,{left:'0',top:'0',width:'1920px',height:'1080px'});
  const a1=mk(100,260,480,'<div class="h3 cy">Blastocyst</div><div class="p" style="font-size:26px">from the cloned embryo</div>');
  const a2=mk(720,260,560,'<div class="h3 gold">Surrogate · sheep C</div><div class="p" style="font-size:26px">carries the pregnancy<br>provides <b>no</b> genetic material</div>');
  const a3=mk(1420,260,400,'<div class="h3 good">Dolly</div><div class="p" style="font-size:26px">born July 1996</div>',TK.green);
  [a1,a2,a3].forEach(x=>A.appendChild(x));
  const ar=h(A,'div','h2','→',{position:'absolute',left:'610px',top:'285px',color:'#A9B7C7'});const ar2=h(A,'div','h2','→',{position:'absolute',left:'1310px',top:'285px',color:'#A9B7C7'});
  const gen=card(A,100,520,1720,`<div style="display:flex;justify-content:space-around;align-items:center;font-size:30px">
    <div style="text-align:center"><div style="width:120px;height:120px;border-radius:50%;border:10px solid ${TK.violet};margin:0 auto 10px"></div><b style="color:${TK.violet}">Nuclear DNA</b><br>from sheep A (donor nucleus)</div>
    <div style="text-align:center"><div style="width:44px;height:44px;border-radius:50%;background:${TK.gold};margin:38px auto 46px"></div><b class="gold">Mitochondrial DNA</b><br>from the egg donor (sheep B)</div>
    <div style="text-align:center;max-width:520px"><div class="h3 good" style="font-size:44px">Dolly = identical to sheep A</div><div class="p" style="font-size:25px">in nuclear DNA · not to the surrogate · not to the egg donor</div></div></div>`,{padding:'26px'});
  const B=h(el,'div','abs',null,{left:'0',top:'0',width:'1920px',height:'1080px'});
  const flow=[['Blastocyst','never implanted',TK.cyan],['Inner cell mass','harvested',TK.violet],['Embryonic stem cells','patient\'s own nuclear genome',TK.violet],['Neurons · heart cells · islet cells','differentiated',TK.coral],['Transplant back','rejection largely avoided',TK.green]];
  const fc=flow.map((f,i)=>h(B,'div','card',`<div class="h3" style="color:${f[2]};font-size:30px">${f[0]}</div><div class="p" style="font-size:23px">${f[1]}</div>`,{left:(100+i*350)+'px',top:'260px',width:'310px',height:'190px',textAlign:'center',padding:'20px 12px',borderColor:f[2]+'88'}));
  const fa=[0,1,2,3].map(i=>h(B,'div','h3','→',{position:'absolute',left:(100+i*350+312)+'px',top:'330px',width:'40px',color:'#A9B7C7'}));
  const tr=card(B,100,560,1720,`<div style="display:flex;justify-content:space-around;align-items:center;font-size:34px;font-weight:650"><span class="good">Stem cells obtained</span><span style="color:#A9B7C7">⇄</span><span class="bad">Human embryo destroyed</span></div><div class="p" style="text-align:center;margin-top:14px;font-size:30px">Key limitation of cloned ESCs: <b class="gold">destruction of human embryos</b> · also needs human eggs · technically very hard</div>`,{borderColor:TK.coral});
  const SP=(t,a,b)=>sm(t,a,b);
  return (t,c)=>{
    vis(hd,t,.4);
    const l3=c.L[3]-.3;
    const in3d=t<l3+.6;g.visible=in3d;
    stepChips.forEach((e,i)=>vis(e,t,[c.L[0]+.2,c.L[1]+.2,c.L[2]+.2][i],{dy:0,out:[c.L[1],c.L[2],l3][i],od:.3}));
    const f3=1-prog(t,l3,.6);
    // donor
    const dIn=easeOut(prog(t,c.L[0]+.3,1));setFade(donor,dIn*f3*(t>fr(c,2,.55)?.0+Math.max(.25,1-prog(t,fr(c,2,.5),1.4)):1));donor.rotation.y=t*.3;
    donor.userData.nuc.visible=t<fr(c,2,.12);
    const eIn=easeOut(prog(t,c.L[1]+.2,1));
    const hasEgg=t<fr(c,2,.8);
    setFade(egg,eIn*f3*(hasEgg?1:0));setFade(zona,eIn*f3*(hasEgg?1:0));egg.rotation.y=t*.15;
    egg.userData.nuc.visible=t<fr(c,1,.45);
    // pipette: approach, aspirate egg nucleus
    const pa=sm(t,fr(c,1,.3),1.2),pr=sm(t,fr(c,1,.62),1.2);
    const pOut=(pa-pr);
    pip.position.set(1.8+3.9-pOut*3.0+(1-Math.max(pa,0))*0,.2,0);pip.rotation.z=0;pip.position.x=egg.position.x+1.9+0.4+(1-pOut)*3.2;
    // pipette body extends to +x; tip at its left end (x=-0) of body: tip pos = pip.x
    setFade(pip,Math.max(0,Math.min(1,pOut*2))*f3*(t<fr(c,2,.1)?1:0));
    en.visible=false;
    const enp=sm(t,fr(c,1,.42),1.3);
    if(t>=fr(c,1,.42)&&t<fr(c,1,.75)){en.visible=true;en.position.set(egg.position.x+.2+enp*2.2+(pOut>0?enp*2.0:0),.2,0);setFade(en,f3*(1-prog(t,fr(c,1,.65),.6)));en.position.x=lerp(egg.position.x+.3,pip.position.x+1.6,enp);}
    // donor nucleus transfers
    const dp=sm(t,fr(c,2,.12),1.6);dn.visible=t>=fr(c,2,.12)&&t<fr(c,2,.8);
    if(dn.visible){const a=donor.position,b=egg.position;dn.position.set(lerp(a.x,b.x,dp),lerp(a.y,b.y,dp)+Math.sin(dp*Math.PI)*1.2,0);setFade(dn,f3);}
    // sparks
    const sk=prog(t,fr(c,2,.52),1.2);const sOn=sk>0&&sk<1;
    sp.forEach((p,i)=>{if(!sOn||!hasEgg){p.setAttribute('opacity',0);return;}const a=i/7*6.283+t*3,c0=project(g,egg.position);const pts=[];for(let k=0;k<5;k++){const rr=(2.3+.0)*55*(1+k*.0)+k*10;const aa=a+k*.04;pts.push((c0[0]+Math.cos(aa)*(150+k*22+((i*37+Math.floor(t*30)*13)%25)))+','+(c0[1]+Math.sin(aa)*(150+k*22+((i*53+Math.floor(t*30)*7)%25))));}
      p.setAttribute('points',pts.join(' '));p.setAttribute('opacity',(.5+.5*Math.sin(t*40+i))*(1-Math.abs(sk-.5)*1.5));});
    // cleavage
    const cl=sm(t,fr(c,2,.82),1.2);
    two.forEach((e,i)=>{e.position.set(egg.position.x+(i?1:-1)*1.25*cl,egg.position.y,0);setFade(e,cl*f3);e.rotation.y=t*.3;});
    // labels
    const pD=project(g,donor.position.clone().add(new THREE.Vector3(0,-1.1,0))),pE=project(g,egg.position.clone().add(new THREE.Vector3(.8,-1.9,0)));
    lbD.place(pD[0],pD[1],pD[0]-110,pD[1]+140,easeOut(prog(t,c.L[0]+1.2,.6))*f3*(1-prog(t,fr(c,2,.4),.5)),'l');
    lbE.place(pE[0],pE[1],pE[0]-40,pE[1]+100,easeOut(prog(t,c.L[1]+1.4,.6))*f3*(1-prog(t,fr(c,2,.4),.5)),'l');
    // 2D
    A.style.opacity=(easeOut(prog(t,c.L[3]+.1,.6))*(1-prog(t,c.L[5]-.4,.5))).toFixed(3);A.style.visibility=(t<c.L[3]||t>c.L[5]+.2)?'hidden':'visible';
    vis(a1,t,c.L[3]+.1,{dy:10});vis(ar,t,fr(c,3,.3),{dy:0});vis(a2,t,fr(c,3,.35),{dy:10});vis(ar2,t,c.L[4]-.1,{dy:0});vis(a3,t,c.L[4]+.1,{dy:10});vis(gen,t,fr(c,4,.35),{dy:12});
    B.style.opacity=easeOut(prog(t,c.L[5]-.1,.6)).toFixed(3);B.style.visibility=t<c.L[5]-.2?'hidden':'visible';
    fc.forEach((e,i)=>vis(e,t,fr(c,5,.08+.2*i),{dy:12}));fa.forEach((e,i)=>vis(e,t,fr(c,5,.2+.2*i),{dy:0}));
    vis(tr,t,c.L[6]+.2,{dy:12});
  };
});

// ===== S14 iPSC (3D) =====
def('s14',{bg:.08},({el,svg,g})=>{
  const hd=h(el,'div','h2','Induced pluripotent stem cells',{position:'absolute',left:'100px',top:'105px'});
  const mkP=(html,x=100,y=235,w=860)=>card(el,x,y,w,html);
  const P0=h(el,'div','h2','What if we could skip the embryo entirely?',{position:'absolute',left:'100px',top:'380px',width:'800px',fontSize:'64px'});
  const P1=mkP(`<div class="kicker" style="font-size:22px">2006 · Kyoto University</div><div class="h3" style="margin:8px 0">Takahashi &amp; Yamanaka</div><div class="p">Mouse skin fibroblasts + <b>four genes</b> → embryonic-like state: <b class="gold">induced pluripotent stem cells</b> (iPS)</div>`);
  const fac=[['Oct4',TK.coral],['Sox2',TK.cyan],['Klf4',TK.green],['c-Myc',TK.violet]];
  const P2=mkP(`<div class="h3">The Yamanaka factors</div><div style="margin:14px 0">${fac.map(f=>`<span class="chip" style="position:static;margin:0 10px 10px 0;border-color:${f[1]};background:${f[1]}22;color:${f[1]}">${f[0]}</span>`).join('')}</div><div class="p" style="font-size:28px">Transcription factors switch whole gene programs on and off: they <b>erase the fibroblast program</b> and <b>switch on pluripotency</b></div>`);
  const P3=mkP(`<div class="h3">A second recipe: Thomson</div><div style="margin:14px 0"><span class="chip" style="position:static;margin-right:10px">Oct4</span><span class="chip" style="position:static;margin-right:10px">Sox2</span><span class="chip" style="position:static;margin-right:10px;border-color:#E8C477;color:#E8C477">Nanog</span><span class="chip" style="position:static;border-color:#E8C477;color:#E8C477">Lin28</span></div><div class="p" style="font-size:28px">Nanog and Lin28 increase reprogramming efficiency</div>`);
  const P4=mkP(`<div class="h3">Safer delivery over time</div><div class="p" style="font-size:29px;line-height:1.6;margin:10px 0"><b class="cy">2006</b> retroviruses<br><b class="cy">2008</b> adenoviruses<br><b class="cy">2009</b> no viral factors at all</div><div class="p" style="font-size:25px;color:#F08A78">Retroviruses insert into the genome (mutation risk) · c-Myc is an oncogene</div>`);
  const P5=mkP(`<div class="kicker" style="font-size:22px">2012 · Nobel Prize in Physiology or Medicine</div><div class="h3" style="margin:8px 0">Sir John Gurdon · Shinya Yamanaka</div><div class="p" style="font-size:28px">Gurdon showed, in frogs, that the nucleus of a specialised cell can be reprogrammed</div>`,100,235,860);
  const panels=[P1,P2,P3,P4,P5];
  const fib=makeSpindle(1);fib.position.set(4.2,-.2,0);
  const facM=fac.map((f,i)=>sphere(f[1],.34,{op:1,rim:.8}));
  const fl=fac.map((f,i)=>new Lbl(el,svg,`<span style="color:${f[1]}">${f[0]}</span>`,f[1]));
  const cols=[];for(let i=0;i<16;i++){const a=i*2.399,r=Math.sqrt(i)*.5;const cc=makeCell({r:.42,color:TK.violet,nucCol:TK.gold,nuc:.62,org:0,op:.45,seed:i+11});cc.position.set(4.2+Math.cos(a)*r*1.1,-.2+Math.sin(a)*r*.9,Math.sin(i)*.3);g.add(cc);cols.push(cc);}
  g.add(fib,...facM);
  const lbF=new Lbl(el,svg,'Fibroblast<small>specialised skin cell</small>',TK.violet);
  const lbI=new Lbl(el,svg,'iPS cells<small>embryonic-like, pluripotent</small>',TK.gold);
  const starts=[[-3.2,2.8],[11,3.2],[11.2,-3.0],[-2.4,-3.2]];
  return (t,c)=>{
    vis(hd,t,.4);
    setOp(P0,easeOut(prog(t,c.L[0]+.3,.7))*(1-prog(t,c.L[1]-.2,.4)));
    const wins=[[c.L[1],c.L[2]],[c.L[2],c.L[3]],[c.L[3],c.L[4]],[c.L[4],c.L[5]],[c.L[5],c.dur]];
    panels.forEach((p,i)=>{const a=wins[i][0],b=wins[i][1];const o=easeOut(prog(t,a,.6))*(i===4?1:1-prog(t,b-.3,.4));p.style.opacity=o.toFixed(3);p.style.visibility=o<=.001?'hidden':'visible';p.style.transform=`translateY(${(1-easeOut(prog(t,a,.6)))*16}px)`;});
    // fibroblast
    const fIn=easeOut(prog(t,c.L[1]-.3,1.0));
    const rnd=sm(t,fr(c,2,.5),(c.E[2]-fr(c,2,.5)));
    fib.scale.set(1-.6*rnd,1+.9*rnd,1+.9*rnd);
    const toColony=sm(t,c.L[3]-.5,1.6);
    setFade(fib,fIn*(1-toColony));fib.rotation.y=t*.15;fib.rotation.z=.2*(1-rnd);
    const pF=project(g,fib.position.clone().add(new THREE.Vector3(0,-1.2,0)));
    lbF.place(pF[0],pF[1],pF[0]-90,pF[1]+85,easeOut(prog(t,c.L[1]+.6,.6))*(1-prog(t,fr(c,2,.55),.5)),'l');
    // factors fly in
    facM.forEach((m,i)=>{const T=fr(c,2,.08+.12*i);const a=sm(t,T,1.5);const s0=starts[i];
      m.position.set(lerp(s0[0]+4.2*.0+ (i%2?0:0),4.2+(i-1.5)*.18,a),lerp(s0[1],-.2+(i-1.5)*.1,a),.4);
      const vv=prog(t,T-.2,.4)*(1-prog(t,T+1.5,.35));setFade(m,vv);
      const q=project(g,m.position);fl[i].place(q[0],q[1],q[0]+(s0[0]<0?-70:70),q[1]-60,vv,s0[0]<0?'r':'l');});
    // colony
    const cs=sm(t,c.L[3]-.3,2.2);
    cols.forEach((cc,i)=>{const vi=clamp(cs*18-i,0,1);setFade(cc,vi);cc.scale.setScalar(.4+.6*easeOut(vi));cc.rotation.y=t*.3+i;
      cc.position.y=-.2+Math.sin(i*2.399)*Math.sqrt(i)*.45+Math.sin(t*.8+i)*.03;});
    const pI=project(g,new THREE.Vector3(4.2,-2.3,0));
    lbI.place(pI[0],pI[1]-18,pI[0]-130,pI[1]+55,easeOut(prog(t,c.L[3]+.5,.6)),'l');
  };
});

// ===== S15 mouse experiment + disease modelling =====
def('s15',{bg:.1},({el})=>{
  const hd=h(el,'div','h2','From mouse to medicine',{position:'absolute',left:'100px',top:'105px'});
  const box=(x,y,w,t1,t2,col)=>card(el,x,y,w,`<div class="h3" style="color:${col};font-size:32px">${t1}</div><div class="p" style="font-size:26px;line-height:1.2;margin-top:6px">${t2}</div>`,{height:'200px',padding:'18px 18px',textAlign:'center',borderColor:col+'99'});
  const k1=h(el,'div','kicker','Experiment · sickle cell anaemia mouse',{position:'absolute',left:'100px',top:'180px',fontSize:'21px'});
  const r1=[['Skin cells','from the tail tip of the sick mouse',TK.mute||'#A9B7C7'],['iPS cells','reprogrammed (Oct4, Sox2, Klf4, c-Myc)',TK.gold],['Mutation corrected','genetically corrected iPS cells',TK.cyan],['Haematopoietic cells','differentiated blood-forming cells',TK.coral],['Transfused back','the mouse recovers',TK.green]].map((b,i)=>box(100+i*348,212,320,b[0],b[1],b[2]));
  const ar1=[0,1,2,3].map(i=>h(el,'div','h3','→',{position:'absolute',left:(100+i*348+322)+'px',top:'290px',width:'30px',color:'#A9B7C7'}));
  const auto=h(el,'div','chip','Autologous: very low chance of rejection (the cells are the mouse\'s own)',{left:'100px',top:'432px',borderColor:TK.green,background:'#83C79A22',fontSize:'26px'});
  const k2=h(el,'div','kicker','Disease in a dish · disease-specific stem cell lines',{position:'absolute',left:'100px',top:'515px',fontSize:'21px'});
  const r2=[['Patient\'s skin cells','genetic disease','#A9B7C7'],['iPS cells','patient-specific',TK.gold],['Affected tissue','differentiated in the dish',TK.coral],['Study + test drugs','mechanism and therapy',TK.cyan]].map((b,i)=>box(100+i*348,550,320,b[0],b[1],b[2]));
  const ar2=[0,1,2].map(i=>h(el,'div','h3','→',{position:'absolute',left:(100+i*348+322)+'px',top:'630px',width:'30px',color:'#A9B7C7'}));
  const pit=card(el,100,780,1720,`<b class="bad">Pitfalls</b> &nbsp; several difficulties remain before patient-specific therapy · iPS cells can form <b>teratomas</b> · reprogramming can leave <b>genetic abnormalities</b> · human iPS lines must be carefully characterised`,{fontSize:'28px',borderColor:'rgba(240,138,120,.6)'});
  return (t,c)=>{
    vis(hd,t,.4);vis(k1,t,c.L[0]+.5,{dy:0});
    const T1=[fr(c,1,.0),fr(c,1,.3),fr(c,1,.38),fr(c,1,.5),fr(c,1,.78)];r1.forEach((e,i)=>vis(e,t,T1[i],{dy:14}));ar1.forEach((e,i)=>vis(e,t,T1[i+1]-.2,{dy:0}));
    vis(auto,t,c.L[2]+.3,{dy:6});
    vis(k2,t,c.L[3]+.1,{dy:0});r2.forEach((e,i)=>vis(e,t,fr(c,3,.12+.22*i),{dy:14}));ar2.forEach((e,i)=>vis(e,t,fr(c,3,.2+.22*i),{dy:0}));
    vis(pit,t,c.L[4]+.2,{dy:12});
  };
});

// ===== S16 timeline =====
def('s16',{bg:.05},({el,svg})=>{
  const hd=h(el,'div','h2','A timeline of stem cell science',{position:'absolute',left:'100px',top:'105px'});
  const ev=[['1981','Martin Evans, Cambridge','first embryonic stem cells, in mice',TK.violet],['1997','Wilmut et al., Roslin Institute','Dolly: first mammal cloned from an adult cell',TK.cyan],['1998','Thomson · Gearhart','human embryonic stem cells isolated and grown',TK.violet],['2001','Bush controversy','US federal funding restricted','#A9B7C7'],['2006','Yamanaka, Kyoto','induced pluripotent stem cells',TK.gold],['2009','Obama','restrictions eased','#A9B7C7'],['2010','hESC therapy','spinal cord injury',TK.violet],['2012','hESC therapy','blindness',TK.violet],['2014','First human trials','with iPS cells',TK.gold],['2026','Beyond the slides','Japan: first conditional approvals of iPS products (Parkinson\'s, heart failure)',TK.green]];
  const y=540;const line=svgEl(svg,'line',{x1:120,y1:y,x2:1800,y2:y,stroke:'#A9B7C7','stroke-width':3,'stroke-linecap':'round'});
  const items=ev.map((e,i)=>{const x=210+i*170;const up=i%2===0;
    const dot=svgEl(svg,'circle',{cx:x,cy:y,r:11,fill:e[3],stroke:'#101A28','stroke-width':4});
    const st=svgEl(svg,'line',{x1:x,y1:y,x2:x,y2:up?y-70:y+70,stroke:e[3],'stroke-width':2.5});
    const cd=card(el,x-155,up?y-300:y+80,310,`<div class="h3" style="color:${e[3]};font-size:40px">${e[0]}</div><div class="p" style="font-size:25px;line-height:1.2;color:#F3F6FA;margin-top:4px"><b>${e[1]}</b><br><span style="color:#A9B7C7">${e[2]}</span></div>`,{height:'230px',padding:'16px 16px',borderColor:e[3]+'99',borderStyle:i===9?'dashed':'solid'});
    if(up)cd.style.top=(y-70-230)+'px';else cd.style.top=(y+70)+'px';
    return {dot,st,cd};});
  const q=card(el,420,850,1080,`<div class="h3 gold" style="text-align:center;font-size:36px">When does research actually become technology?</div>`,{borderColor:TK.gold});
  return (t,c)=>{
    vis(hd,t,.4);line.style.opacity=easeOut(prog(t,c.L[0]+.3,1));
    const T=[fr(c,1,.08),fr(c,1,.42),fr(c,1,.75),fr(c,2,.12),fr(c,2,.4),fr(c,2,.78),fr(c,3,.12),fr(c,3,.4),fr(c,3,.72),fr(c,4,.12)];
    items.forEach((it,i)=>{const o=easeOut(prog(t,T[i],.6));it.dot.style.opacity=o;it.st.style.opacity=o;vis(it.cd,t,T[i],{dy:i%2?14:-14});});
    vis(q,t,fr(c,4,.75),{dy:10});
  };
});

// ===== S17 promise and obstacles =====
def('s17',{bg:.1},({el})=>{
  const hd=h(el,'div','h2','The goal of stem cell therapy',{position:'absolute',left:'100px',top:'105px'});
  const goal=card(el,100,205,1720,`To promote <b class="cy">cell replacement</b> in organs that are damaged and <b>cannot repair themselves</b>`,{fontSize:'35px',borderColor:TK.cyan,textAlign:'center'});
  const pr=['Replacement of tissues and organs','Repair of defective cell types','Study of cell differentiation','Toxicity testing','Birth defects: prevention and treatment','Development and gene control','Therapeutic potential of drugs'];
  const ob=['How to find the right type of stem cell?','How to completely differentiate it into the desired cell type?','How to put the cells in the right place?','Will they perform the desired function in the body?','Differentiation protocols for many cell types are not yet developed'];
  const L=card(el,100,330,860,`<div class="h3 good" style="margin-bottom:14px;font-size:42px">The promise</div>`,{height:'560px',borderColor:'rgba(131,199,154,.6)'});
  const R=card(el,1000,330,820,`<div class="h3 bad" style="margin-bottom:14px;font-size:42px">The obstacles</div>`,{height:'560px',borderColor:'rgba(240,138,120,.6)'});
  const pi=pr.map((x,i)=>h(L,'div','p',`<span style="color:${i>=2?TK.violet:TK.green}">●</span> ${x}`,{fontSize:'33px',lineHeight:'1.2',margin:'15px 0'}));
  const oi=ob.map((x,i)=>h(R,'div','p',`<span class="bad">●</span> ${x}`,{fontSize:'33px',lineHeight:'1.2',margin:'20px 0'}));
  const leg=h(L,'div','p',`<span style="color:${TK.violet}">●</span> research tools, not transplants`,{fontSize:'25px',position:'absolute',left:'28px',bottom:'14px',color:'#A9B7C7'});
  return (t,c)=>{
    vis(hd,t,.4);vis(goal,t,c.L[0]+.2,{dy:12});
    vis(L,t,c.L[1]-.2,{dy:10});pi.forEach((e,i)=>vis(e,t,fr(c,1,.0+.12*i),{dy:8}));vis(leg,t,fr(c,1,.9),{dy:0});
    vis(R,t,c.L[2]-.2,{dy:10});oi.forEach((e,i)=>vis(e,t,fr(c,2,.0+.17*i),{dy:8}));
  };
});

// ===== S18 quiz =====
def('s18',{bg:.1},({el,svg})=>{
  const hd=h(el,'div','h2','Test yourself',{position:'absolute',left:'100px',top:'105px'});
  const sub=h(el,'div','p mute','Pause the video whenever you like',{position:'absolute',left:'100px',top:'210px',fontSize:'36px'});
  const Q=[
   ['Which of the following are pluripotent stem cells?',['Can differentiate into any adult cell type, forming an entire organism','Limited potential: forms only multiple adult cell types','Cells without the ability for self-renewal','Can form all differentiated cell types except placenta'],3,'A = totipotent · B = multipotent · C = not a stem cell',1,2],
   ['An important limitation of using cloned ESCs (SCNT-ESCs) clinically:',['Immune rejection','Produces a limited number of cell types','Destruction of human embryos','Difficult to grow and culture in the laboratory'],2,'Cloned cells match the patient: rejection is not the main problem',3,4],
   ['What are the Yamanaka factors?',['Oct3/4, Sox2, Klf4, c-Myc','Growth factors','Cytokines','Oct3/4, Sox2, Nanog'],0,'D is the Thomson combination (which also uses Lin28)',5,6],
   ['Mesenchymal stem cells are examples of:',['Pluripotent stem cells','Multipotent stem cells','Totipotent stem cells','Induced pluripotent stem cells (iPS)'],1,'Multipotent: bone, cartilage, fat',7,8]];
  const blocks=Q.map((q,qi)=>{
    const d=h(el,'div','abs',null,{left:'0',top:'0',width:'1920px',height:'1080px'});
    h(d,'div','kicker',`Question ${qi+1} of 4`,{position:'absolute',left:'100px',top:'182px',fontSize:'22px'});
    card(d,100,225,1720,`<div class="h3" style="font-size:42px">${q[0]}</div>`,{padding:'22px 32px'});
    const opts=q[1].map((o,i)=>card(d,100+(i%2)*875,395+Math.floor(i/2)*165,845,`<div style="display:flex;align-items:center"><span class="num" style="background:#A9B7C7">${'ABCD'[i]}</span><div class="p" style="font-size:29px;line-height:1.2;color:#F3F6FA">${o}</div></div>`,{height:'140px',display:'flex',alignItems:'center',padding:'14px 22px'}));
    const ex=card(d,100,730,1720,`<b class="good">Answer: ${'ABCD'[q[2]]}</b> &nbsp;·&nbsp; ${q[3]}`,{fontSize:'32px',borderColor:TK.green,textAlign:'center'});
    return {d,opts,ex};});
  const ring=svgEl(svg,'g',{});svgEl(ring,'circle',{cx:1740,cy:130,r:44,fill:'none',stroke:'rgba(255,255,255,.15)','stroke-width':8});
  const arc=svgEl(ring,'circle',{cx:1740,cy:130,r:44,fill:'none',stroke:TK.cyan,'stroke-width':8,'stroke-linecap':'round','transform':'rotate(-90 1740 130)'});const circ=2*Math.PI*44;arc.style.strokeDasharray=circ;
  const rl=svgEl(ring,'text',{x:1740,y:140,'text-anchor':'middle','font-size':28,'font-weight':700,fill:'#F3F6FA','font-family':'Inter'});rl.textContent='think';
  return (t,c)=>{
    vis(hd,t,.4);vis(sub,t,c.L[0]+.5,{dy:0,out:c.L[1]-.3});
    let on=-1;Q.forEach((q,qi)=>{const a=c.L[q[4]]-.2,b=qi<3?c.L[Q[qi+1][4]]-.15:c.dur+1;
      const o=easeOut(prog(t,a,.5))*(1-prog(t,b-.3,.3));const B=blocks[qi];B.d.style.opacity=o.toFixed(3);B.d.style.visibility=o<=.001?'hidden':'visible';
      B.opts.forEach((e,i)=>{vis(e,t,c.L[q[4]]+.4+i*.05,{dy:0,d:.3});});
      const ans=t>=c.L[q[5]];
      B.opts.forEach((e,i)=>{if(ans){const ok=i===q[2];e.style.borderColor=ok?TK.green:'rgba(87,199,217,.15)';e.style.background=ok?'rgba(131,199,154,.22)':'rgba(25,40,58,.5)';e.style.opacity=ok?1:.45;}else{e.style.borderColor='rgba(87,199,217,.28)';e.style.background='rgba(25,40,58,.82)';}});
      setOp(B.ex,easeOut(prog(t,c.L[q[5]]+.5,.5)));
      const ts=c.E[q[4]],te=c.L[q[5]];if(t>=ts&&t<te){on=qi;const p=(t-ts)/(te-ts);arc.style.strokeDashoffset=circ*p;}
    });
    ring.style.opacity=on>=0?1:0;
  };
});

// ===== S19 short answers + recap =====
def('s19',{bg:.35},({el,svg})=>{
  const A=h(el,'div','abs',null,{left:'0',top:'0',width:'1920px',height:'1080px'});
  const hd=h(A,'div','h2','Short answers',{position:'absolute',left:'100px',top:'105px'});
  const s1=card(A,100,220,850,`<div class="kicker" style="font-size:20px">Sources of adult stem cells</div><div class="h3" style="margin-top:8px;font-size:33px">Bone marrow · placenta / umbilical cord · mesenchymal stem cells</div>`,{height:'210px'});
  const s2=card(A,970,220,850,`<div class="kicker" style="font-size:20px">Sources of embryonic stem cells</div><div class="h3" style="margin-top:8px;font-size:33px">IVF embryos · aborted embryos · cloned embryos</div>`,{height:'210px',borderColor:TK.violet+'99'});
  const s3=card(A,100,470,1720,`<div class="kicker" style="font-size:20px">Two challenges of embryonic stem cells</div><div class="h3" style="margin:8px 0;font-size:36px"><span class="gold">Teratoma risk</span> · <span class="gold">Immune rejection</span></div><div class="p mute" style="font-size:26px">also: chromosomal abnormalities · xenotransplantation (mouse feeder cells) · need for controlled differentiation</div>`,{borderColor:TK.gold+'99'});
  const B=h(el,'div','abs',null,{left:'0',top:'0',width:'1920px',height:'1080px'});
  const hd2=h(B,'div','h2','The whole lecture, in a few sentences',{position:'absolute',left:'100px',top:'105px'});
  const rc=[['Stem cell','Self-renewal + differentiation · balance = tissue homeostasis',TK.cyan],['Potency','Totipotent → pluripotent → multipotent → oligopotent → unipotent',TK.gold],['Embryonic','Plentiful, pluripotent · rejection, ethics, teratoma risk',TK.violet],['Adult','No rejection, no ethical issue · few cells, limited potential',TK.cyan],['Nuclear transfer','Patient-matched ESCs · but destroys an embryo',TK.coral],['iPS cells','Oct4 · Sox2 · Klf4 · c-Myc: pluripotency without embryos',TK.gold]].map((x,i)=>card(B,100+(i%3)*590,215+Math.floor(i/3)*255,540,`<div class="h3" style="color:${x[2]};font-size:34px">${x[0]}</div><div class="p" style="font-size:27px;line-height:1.3;margin-top:8px">${x[1]}</div>`,{height:'225px',borderColor:x[2]+'99'}));
  const goal=card(B,100,750,1720,`<div class="h3" style="text-align:center;font-size:44px"><span class="good">Goal:</span> replace what the body cannot repair</div>`,{borderColor:TK.green});
  const end=h(el,'div','abs',null,{left:'0',top:'330px',width:'1920px',textAlign:'center'});
  h(end,'div','h1','Thank you',{fontSize:'110px'});
  h(end,'div','p mute','Now go back to your slides and read them again.',{marginTop:'20px',fontSize:'38px'});
  h(end,'div','p mute','Source: Lecture 5 · Introduction to pluripotent stem cells (Anatomy Team 445, GNT block)',{marginTop:'60px',fontSize:'24px'});
  return (t,c)=>{
    const aO=(1-prog(t,c.L[2]-.3,.5));A.style.opacity=aO.toFixed(3);A.style.visibility=aO<=.001?'hidden':'visible';
    vis(hd,t,.4);vis(s1,t,fr(c,0,.08),{dy:12});vis(s2,t,fr(c,0,.5),{dy:12});vis(s3,t,c.L[1]+.1,{dy:12});
    const bo=easeOut(prog(t,c.L[2]+.5,.6))*(1-prog(t,c.L[7]-.4,.6));B.style.opacity=bo.toFixed(3);B.style.visibility=bo<=.001?'hidden':'visible';
    vis(hd2,t,c.L[2]+.5,{dy:0});
    const T=[c.L[3]+.1,fr(c,3,.55),c.L[4]+.1,fr(c,4,.5),c.L[5]+.1,fr(c,5,.5)];
    rc.forEach((e,i)=>vis(e,t,T[i],{dy:14}));vis(goal,t,c.L[6]+.1,{dy:12});
    setOp(end,easeOut(prog(t,c.L[7]-.2,1.0))*(1-prog(t,c.dur-1.6,1.3)));
  };
});
