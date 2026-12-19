// Luminate Atlas — 3D kit: materials, textures, procedural biology builders
import * as THREE from './three.module.js';
export { THREE };
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const easeIO=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const easeO=x=>1-Math.pow(1-x,3);
export const prog=(t,a,d)=>clamp((t-a)/Math.max(d,1e-6));
export const sm=(t,a,d)=>easeIO(prog(t,a,d));
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export function rng(seed=1){let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280;};}
// ---- value noise ----
const P=new Uint8Array(512);{const r=rng(7);const a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}for(let i=0;i<512;i++)P[i]=a[i&255];}
const fade=t=>t*t*t*(t*(t*6-15)+10);
function grad(h,x,y,z){h&=15;const u=h<8?x:y,v=h<4?y:(h===12||h===14?x:z);return((h&1)?-u:u)+((h&2)?-v:v);}
export function noise3(x,y,z){const X=Math.floor(x)&255,Y=Math.floor(y)&255,Z=Math.floor(z)&255;x-=Math.floor(x);y-=Math.floor(y);z-=Math.floor(z);
 const u=fade(x),v=fade(y),w=fade(z),A=P[X]+Y,AA=P[A]+Z,AB=P[A+1]+Z,B=P[X+1]+Y,BA=P[B]+Z,BB=P[B+1]+Z;
 const L=(t,a,b)=>a+t*(b-a);
 return L(w,L(v,L(u,grad(P[AA],x,y,z),grad(P[BA],x-1,y,z)),L(u,grad(P[AB],x,y-1,z),grad(P[BB],x-1,y-1,z))),
  L(v,L(u,grad(P[AA+1],x,y,z-1),grad(P[BA+1],x-1,y,z-1)),L(u,grad(P[AB+1],x,y-1,z-1),grad(P[BB+1],x-1,y-1,z-1))));}
export const fbm=(x,y,z)=>noise3(x,y,z)*.6+noise3(x*2.1,y*2.1,z*2.1)*.28+noise3(x*4.3,y*4.3,z*4.3)*.12;
// ---- palette (original) ----
export const C={ink:'#0d0508',cream:'#F4ECE6',peach:'#F2B69A',mute:'#B9A9A5',
 mito:'#E0742E',mitoDark:'#7A2B12',nuc:'#5F7F97',pore:'#E2B96E',er:'#E9D9B5',golgi:'#D9B88A',teal:'#2E9E92',tealD:'#1c6b66',
 lilac:'#C7A6E8',blue:'#6FB2D6',gold:'#E8C477',coral:'#EE7F6B',violet:'#A99BEA',cyan:'#63D2E0',green:'#8ACB9A',red:'#D4372C',membrane:'#9AB7CC'};
// ---- textures ----
function canvasTex(w,h,draw,rep=null){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
export const TEX={};
export function initTex(){
 TEX.crista=canvasTex(128,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#c4561f');gr.addColorStop(.5,'#f08c45');gr.addColorStop(1,'#c4561f');g.fillStyle=gr;g.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=16){const gg=g.createLinearGradient(0,y,0,y+16);gg.addColorStop(0,'rgba(80,25,8,0)');gg.addColorStop(.5,'rgba(80,25,8,.75)');gg.addColorStop(1,'rgba(80,25,8,0)');g.fillStyle=gg;g.fillRect(0,y,w,16);}});
 TEX.cristaBump=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#888';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){const gg=g.createLinearGradient(0,y,0,y+16);gg.addColorStop(0,'#fff');gg.addColorStop(.5,'#000');gg.addColorStop(1,'#fff');g.fillStyle=gg;g.fillRect(0,y,w,16);}});
 TEX.cristaBump.colorSpace=THREE.NoColorSpace;
 TEX.noise=canvasTex(256,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=(fbm(x/22,y/22,3.3)*.5+.5)*255;const i=(y*w+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);},[2,2]);
 TEX.noise.colorSpace=THREE.NoColorSpace;
 TEX.stripes=canvasTex(256,64,(g,w,h)=>{g.fillStyle='#e0604e';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=12){const gg=g.createLinearGradient(x,0,x+12,0);gg.addColorStop(0,'rgba(90,10,10,0)');gg.addColorStop(.5,'rgba(90,10,10,.55)');gg.addColorStop(1,'rgba(90,10,10,0)');g.fillStyle=gg;g.fillRect(x,0,12,h);}});
 TEX.soft=canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
 TEX.disc=canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,62);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(.85,'rgba(255,255,255,.5)');gr.addColorStop(.94,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
 TEX.bg=(top,mid,bot)=>canvasTex(16,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(.5,mid);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,w,h);});
}
// ---- materials ----
export const planes=[new THREE.Plane(new THREE.Vector3(0,0,1),1e6)]; // shared clip plane (default: off)
export function phys(color,o={}){
 const m=new THREE.MeshPhysicalMaterial({color,roughness:o.rough??.45,metalness:o.metal??0,clearcoat:o.clear??0,clearcoatRoughness:o.clearR??.25,
   transparent:(o.op??1)<1,opacity:o.op??1,side:o.side??THREE.FrontSide,emissive:o.emis??'#000',emissiveIntensity:o.emisI??1,
   map:o.map||null,bumpMap:o.bump||null,bumpScale:o.bumpS??1,sheen:o.sheen??0,sheenColor:new THREE.Color(o.sheenC||'#fff'),
   iridescence:0,envMapIntensity:o.env??1,depthWrite:o.depthWrite??((o.op??1)>=1),vertexColors:!!o.vc});
 if(o.clip) m.clippingPlanes=o.clip;
 m.userData.base=o.op??1;return m;
}
const GV=`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const GF=`uniform vec3 col;uniform float pw;uniform float it;uniform float uA;varying vec3 vN;varying vec3 vV;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float f=pow(1.-clamp(dot(n,normalize(vV)),0.,1.),pw);gl_FragColor=vec4(col*f*it*uA,f*it*uA);}`;
export function glowMat(color,pw=3,it=1.2,clip=null){const m=new THREE.ShaderMaterial({vertexShader:GV,fragmentShader:GF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  uniforms:{col:{value:new THREE.Color(color)},pw:{value:pw},it:{value:it},uA:{value:1}},side:THREE.FrontSide});m.userData.glow=true;if(clip){m.clippingPlanes=clip;m.clipping=true;}return m;}
// group-level opacity multiplier (works for physical, glow, sprite, points materials)
export function fadeObj(obj,a){obj.visible=a>.003;if(a<=.003)return;
 obj.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>{
  if(m.isShaderMaterial&&m.uniforms.uA){m.uniforms.uA.value=a;}
  else{const b=m.userData.base??1;m.opacity=b*a;const tr=(b<1||a<1);if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true;}m.depthWrite=b>=1&&a>=.999;}});});}
// ---- geometry helpers ----
export function organicSphere(r=1,seg=[64,48],amp=.05,freq=1.6,seed=0){const g=new THREE.SphereGeometry(r,seg[0],seg[1]);const p=g.attributes.position;const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=fbm(v.x*freq+seed,v.y*freq+seed*1.7,v.z*freq+seed*.6);v.multiplyScalar(1+n*amp);p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;}
export function cuboidSphere(r=1,pw=.62,seg=[48,36]){const g=new THREE.SphereGeometry(r,seg[0],seg[1]);const p=g.attributes.position;const v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const f=x=>Math.sign(x)*Math.pow(Math.abs(x),pw);p.setXYZ(i,f(v.x)*r,f(v.y)*r,f(v.z)*r);}g.computeVertexNormals();return g;}
export function tube(pts,rad=.05,seg=64,rs=10,close=false){const c=new THREE.CatmullRomCurve3(pts.map(p=>Array.isArray(p)?new THREE.Vector3(...p):p),close,'catmullrom',.5);return new THREE.TubeGeometry(c,seg,rad,rs,close);}
export function onSphere(n,R){const p=[];const ga=Math.PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),a=ga*i;p.push(new THREE.Vector3(Math.cos(a)*rr*R,y*R,Math.sin(a)*rr*R));}return p;}
const _o=new THREE.Object3D();
export function instanced(geo,mat,mats){const m=new THREE.InstancedMesh(geo,mat,mats.length);mats.forEach((x,i)=>m.setMatrixAt(i,x));m.instanceMatrix.needsUpdate=true;return m;}
export function mx(pos,scl=1,quat=null){_o.position.copy(pos);_o.scale.set(...(Array.isArray(scl)?scl:[scl,scl,scl]));if(quat)_o.quaternion.copy(quat);else _o.quaternion.identity();_o.updateMatrix();return _o.matrix.clone();}
export const Y=new THREE.Vector3(0,1,0);
export function quatTo(dir){return new THREE.Quaternion().setFromUnitVectors(Y,dir.clone().normalize());}

// ---- biology builders ----
// Generic eukaryotic cell with detailed interior. opts: r, scale[3], memColor, nucR, mito, clip, op
export function buildCell(o={}){
 const r=o.r??1,sc=o.scale??[1,1,1],R=rng(o.seed??3),clip=o.clip||null;const g=new THREE.Group();const P={};
 const body=new THREE.Group();body.scale.set(...sc);g.add(body);
 const memGeo=o.memGeo||organicSphere(r,[72,52],o.amp??.035,1.3,(o.seed??3));
 P.mem=new THREE.Mesh(memGeo,phys(o.memColor??C.membrane,{op:o.op??.30,rough:.18,clear:1,clearR:.1,side:THREE.DoubleSide,env:1.4,clip,map:o.memMap||null,emis:o.memColor??C.membrane,emisI:o.memEmis??.05}));body.add(P.mem);
 P.glow=new THREE.Mesh(memGeo,glowMat(o.glow??o.memColor??C.membrane,2.6,o.glowI??1.1,clip));P.glow.scale.setScalar(1.002);body.add(P.glow);
 P.cyto=new THREE.Mesh(new THREE.SphereGeometry(r*.97,40,28),phys(o.cytoColor??'#7b3b3a',{op:.16,rough:.9,clip}));body.add(P.cyto);
 const nR=r*(o.nucR??.36),nPos=new THREE.Vector3(...(o.nucPos??[0,0,0]).map(x=>x*r));
 if(o.nucR!==0){
  P.nuc=new THREE.Mesh(organicSphere(nR,[56,40],.07,2.2,5),phys(o.nucColor??C.nuc,{rough:.55,clear:.3,bump:TEX.noise,bumpS:.8,env:1,clip}));P.nuc.position.copy(nPos);body.add(P.nuc);
  const pores=onSphere(90,nR*1.015).map((p,i)=>mx(p.clone().add(nPos),[.9,.9,.9]));
  const pg=new THREE.SphereGeometry(nR*.055,10,8);P.pores=instanced(pg,phys(C.pore,{rough:.4,emis:'#7a4a10',emisI:.5,clip}),pores);body.add(P.pores);
  const nu=new THREE.Mesh(new THREE.SphereGeometry(nR*.28,24,18),phys('#3E546A',{rough:.7,clip}));nu.position.copy(nPos).add(new THREE.Vector3(nR*.2,nR*.1,nR*.25));nu.visible=false;P.nucleolus=nu;
 }
 // organelle positions: shell between nucleus and membrane
 const place=(k,minR,maxR)=>{const out=[];let tries=0;while(out.length<k&&tries++<2000){const d=new THREE.Vector3(R()*2-1,R()*2-1,R()*2-1);if(d.length()>1||d.length()<.05)continue;d.normalize().multiplyScalar(r*(minR+(maxR-minR)*R()));if(d.clone().sub(nPos).length()<nR*1.25)continue;if(out.some(p=>p.distanceTo(d)<r*.2))continue;out.push(d);}return out;};
 const nm=o.mito??12;P.mito=[];
 place(nm,.4,.78).forEach(p=>{const L=r*(.16+R()*.1),w=r*(.055+R()*.02);const m=new THREE.Mesh(new THREE.CapsuleGeometry(w,L,10,20),phys('#fff',{map:TEX.crista,bump:TEX.cristaBump,bumpS:2.2,rough:.5,clear:.4,emis:'#5a1c06',emisI:.35,clip}));
   m.position.copy(p);m.quaternion.setFromUnitVectors(Y,new THREE.Vector3(R()*2-1,R()*2-1,R()*2-1).normalize());body.add(m);P.mito.push(m);});
 // ER tubes around nucleus
 P.er=[];const ec=phys(C.er,{rough:.45,clear:.3,emis:'#4a3b1e',emisI:.25,clip});
 for(let k=0;k<(o.er??7);k++){const pts=[];const a0=R()*6.28,b0=R()*3.1;for(let i=0;i<14;i++){const a=a0+i*.38+Math.sin(i*1.7+k)*.25,b=b0+Math.sin(i*.9+k*2)*.7;const rr=nR*(1.28+.18*Math.sin(i*2.1+k));pts.push(new THREE.Vector3(Math.sin(b)*Math.cos(a)*rr,Math.cos(b)*rr,Math.sin(b)*Math.sin(a)*rr).add(nPos));}
   const t=new THREE.Mesh(tube(pts,r*.014,60,8),ec);body.add(t);P.er.push(t);}
 // golgi
 const gp=place(1,.55,.62)[0]||new THREE.Vector3(r*.5,r*.1,r*.3);P.golgi=new THREE.Group();
 for(let i=0;i<5;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(r*.1,24,12),phys(C.golgi,{rough:.5,clear:.2,clip}));d.scale.set(1,.13,.75);d.position.set(0,(i-2)*r*.032,0);P.golgi.add(d);}
 P.golgi.position.copy(gp);P.golgi.lookAt(gp.clone().multiplyScalar(2));body.add(P.golgi);
 // vesicles + ribosomes
 const ves=place(26,.3,.86).map(p=>mx(p,r*(.018+R()*.02)));P.ves=instanced(new THREE.SphereGeometry(1,14,10),phys('#F3E2C3',{rough:.35,clear:.6,clip}),ves);body.add(P.ves);
 g.userData=P;g.userData.r=r;g.userData.body=body;return g;
}
// chromatin fibre + DNA helix
export function dnaHelix(len=6,turns=5,rad=.35,col1=C.cyan,col2=C.coral,rung='#F4ECE6',tr=.055){
 const g=new THREE.Group();const N=Math.floor(turns*18),p1=[],p2=[];const rungs=[];
 for(let i=0;i<=N;i++){const u=i/N,a=u*turns*Math.PI*2;const y=(u-.5)*len;p1.push(new THREE.Vector3(Math.cos(a)*rad,y,Math.sin(a)*rad));p2.push(new THREE.Vector3(Math.cos(a+Math.PI)*rad,y,Math.sin(a+Math.PI)*rad));if(i%2===0)rungs.push([p1[i],p2[i]]);}
 const m1=phys(col1,{rough:.3,clear:.8,emis:col1,emisI:.25}),m2=phys(col2,{rough:.3,clear:.8,emis:col2,emisI:.25});
 g.userData.s1=new THREE.Mesh(tube(p1,tr,N*2,8),m1);g.userData.s2=new THREE.Mesh(tube(p2,tr,N*2,8),m2);g.add(g.userData.s1,g.userData.s2);
 const cyl=new THREE.CylinderGeometry(tr*.42,tr*.42,1,6);const rm=rungs.map(([a,b])=>{const d=b.clone().sub(a),m=a.clone().add(b).multiplyScalar(.5);return mx(m,[1,d.length(),1],quatTo(d));});
 g.userData.rungs=instanced(cyl,phys(rung,{rough:.4,emis:'#a9877a',emisI:.3}),rm);g.add(g.userData.rungs);g.userData.N=N;return g;}
// lipid bilayer patch (heads + tails). returns group, y=0 is mid-plane
export function lipidSheet(nx=40,nz=28,sp=.16,opts={}){
 const R=rng(11),g=new THREE.Group();const H=new THREE.SphereGeometry(sp*.36,10,8),T=new THREE.CylinderGeometry(sp*.045,sp*.045,sp*1.7,5);
 const hm=[],tm=[];const hole=opts.hole||(()=>false);
 for(let l=0;l<2;l++)for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){
  const x=(i-nx/2)*sp+(k%2?sp*.5:0),z=(k-nz/2)*sp*.88;if(hole(x,z))continue;const j=.02*sp,s=l?1:-1;
  const wob=Math.sin(x*1.3)*.02+Math.cos(z*1.1)*.02;
  const p=new THREE.Vector3(x+(R()-.5)*sp*.2,s*sp*1.0+wob,z+(R()-.5)*sp*.2);hm.push(mx(p,1));
  const tilt=new THREE.Quaternion().setFromEuler(new THREE.Euler((R()-.5)*.25,0,(R()-.5)*.25));
  [-1,1].forEach(q=>{const tp=new THREE.Vector3(p.x+q*sp*.15,s*sp*.2+wob,p.z);tm.push(mx(tp,1,tilt));});}
 g.userData.heads=instanced(H,phys(opts.head??'#F0A765',{rough:.3,clear:.7,emis:'#7a3b10',emisI:.35}),hm);
 g.userData.tails=instanced(T,phys(opts.tail??'#B5683A',{rough:.5}),tm);g.add(g.userData.heads,g.userData.tails);return g;}
// ribbon-style transmembrane protein: nHelix helices + loops. height ~ 3
export function ribbonProtein(color=C.teal,o={}){
 const g=new THREE.Group();const m=phys(color,{rough:.3,clear:.9,emis:color,emisI:.22,env:1.3});const R=rng(o.seed??2);const n=o.n??7,h=o.h??1.2;
 const tops=[],bots=[];
 for(let i=0;i<n;i++){const a=i/n*6.28,rr=.22+(i%2)*.06;const x=Math.cos(a)*rr,z=Math.sin(a)*rr;const pts=[];
  for(let k=0;k<=24;k++){const u=k/24,yy=(u-.5)*h*2,ang=u*7*6.28;pts.push(new THREE.Vector3(x+Math.cos(ang)*.05,yy,z+Math.sin(ang)*.05));}
  g.add(new THREE.Mesh(tube(pts,.05,48,8),m));tops.push(new THREE.Vector3(x,h,z));bots.push(new THREE.Vector3(x,-h,z));}
 const loop=(a,b,up)=>{const mid=a.clone().add(b).multiplyScalar(.5);mid.y+=up*(.18+R()*.2);mid.x+=(R()-.5)*.2;mid.z+=(R()-.5)*.2;g.add(new THREE.Mesh(tube([a,mid,b],.034,16,6),m));};
 for(let i=0;i<n;i++){const j=(i+1)%n;loop(i%2?bots[i]:tops[i],i%2?bots[j]:tops[j],i%2?-1:1);}
 // extracellular domain: tangle
 const ext=[];const e0=tops[0].clone();for(let k=0;k<26;k++){const u=k/26;ext.push(new THREE.Vector3(Math.sin(u*14)*.42*(1-u*.3),h+.2+u*(o.ext??1.1),Math.cos(u*11)*.42*(1-u*.3)));}
 g.add(new THREE.Mesh(tube(ext,.07,90,8),m));
 const ball=new THREE.Mesh(organicSphere(.38,[28,20],.25,3,3),phys(color,{rough:.35,clear:.8,emis:color,emisI:.2}));ball.position.set(0,h+(o.ext??1.1)+.45,0);g.add(ball);g.userData.ball=ball;
 const cyt=[];for(let k=0;k<16;k++){const u=k/16;cyt.push(new THREE.Vector3(Math.sin(u*9)*.25,-h-.1-u*.9,Math.cos(u*8)*.25));}
 g.add(new THREE.Mesh(tube(cyt,.06,60,8),m));
 g.add(new THREE.Mesh(g.children[0].geometry,glowMat(color,3,.5))); g.children[g.children.length-1].visible=false;
 return g;}
// ball-and-stick molecule (random compact walk)
export function ballStick(n=26,sc=.12,seed=5,pal=['#F4ECE6','#D4372C','#6FB2D6','#8a8f98']){
 const R=rng(seed),g=new THREE.Group();const pts=[new THREE.Vector3()];const links=[];
 for(let i=1;i<n;i++){let p,tries=0;do{const base=pts[Math.floor(R()*pts.length)];const d=new THREE.Vector3(R()*2-1,R()*2-1,R()*2-1).normalize();p=base.clone().addScaledVector(d,sc*3.4);tries++;}while(pts.some(q=>q.distanceTo(p)<sc*2.9)&&tries<40);
  const bi=pts.reduce((b,q,j)=>q.distanceTo(p)<pts[b].distanceTo(p)?j:b,0);pts.push(p);links.push([bi,i]);}
 pts.forEach((p,i)=>{const c=pal[i%7===0?1:i%5===0?2:i%11===0?3:0];const m=new THREE.Mesh(new THREE.SphereGeometry(sc*(c===pal[0]?1.35:1.15),24,18),phys(c,{rough:.35,clear:.6,env:1.2}));m.position.copy(p);g.add(m);});
 const sm_=phys('#c9a68a',{rough:.5});links.forEach(([a,b])=>{const d=pts[b].clone().sub(pts[a]);const c=new THREE.Mesh(new THREE.CylinderGeometry(sc*.32,sc*.32,d.length(),8),sm_);c.position.copy(pts[a]).add(pts[b]).multiplyScalar(.5).addScalar(0);c.position.copy(pts[a].clone().add(pts[b]).multiplyScalar(.5));c.quaternion.copy(quatTo(d));g.add(c);});
 const cen=pts.reduce((a,p)=>a.add(p),new THREE.Vector3()).multiplyScalar(1/pts.length);g.children.forEach(c=>c.position.sub(cen));return g;}
// ambient dust / bokeh points
export function dust(n=500,spread=[14,8,14],size=.05,color='#ffd9c4',op=.55,seed=1){
 const R=rng(seed),pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=(R()-.5)*spread[0];pos[i*3+1]=(R()-.5)*spread[1];pos[i*3+2]=(R()-.5)*spread[2];}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const m=new THREE.PointsMaterial({size,map:TEX.soft,color,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});m.userData.base=op;
 const p=new THREE.Points(g,m);p.userData.seed=seed;return p;}
// blastocyst. clip planes optional
export function buildBlasto(Rr=2.4,o={}){
 const g=new THREE.Group(),clip=o.clip||null,R=rng(9);const P={troph:[],icm:[]};
 P.zona=new THREE.Mesh(organicSphere(Rr*1.2,[64,48],.012,5,2),phys('#E6EEF2',{op:.14,rough:.15,clear:1,side:THREE.DoubleSide,env:1.6,clip}));g.add(P.zona);
 P.zonaGlow=new THREE.Mesh(new THREE.SphereGeometry(Rr*1.2,48,32),glowMat('#FFD9C4',2.4,.7,clip));g.add(P.zonaGlow);
 const pole=new THREE.Vector3(-.62,.28,-.73).normalize();P.pole=pole;
 const cellG=new THREE.SphereGeometry(1,28,20);const tm=phys('#E8A68E',{op:.55,rough:.25,clear:.8,side:THREE.DoubleSide,env:1.3,clip,emis:'#6b2418',emisI:.35});
 const nm=phys('#F2C17A',{rough:.4,clear:.5,emis:'#8a5a1c',emisI:.5,clip});
 const pts=onSphere(o.nT??110,Rr);
 pts.forEach(p=>{const c=new THREE.Mesh(cellG,tm);c.position.copy(p);c.scale.set(Rr*.15,Rr*.15,Rr*.065);c.lookAt(p.clone().multiplyScalar(2));g.add(c);
  const n=new THREE.Mesh(new THREE.SphereGeometry(Rr*.042,12,10),nm);n.position.copy(p).multiplyScalar(.975);g.add(n);P.troph.push(c,n);});
 const ax=new THREE.Vector3().crossVectors(pole,Y).normalize(),ay=new THREE.Vector3().crossVectors(ax,pole).normalize();
 const base=pole.clone().multiplyScalar(Rr*.7);P.icmG=new THREE.Group();g.add(P.icmG);
 for(let i=0;i<15;i++){const a=R()*6.28,d=Math.sqrt(R())*Rr*.32,k=R()*Rr*.25;const p=base.clone().addScaledVector(ax,Math.cos(a)*d).addScaledVector(ay,Math.sin(a)*d).addScaledVector(pole,-k);
  const c=buildCell({r:Rr*.17,memColor:'#B7A0F0',glow:'#9b8cff',glowI:1.6,op:.5,mito:0,er:0,nucR:.4,nucColor:'#E9C27B',seed:i+3,clip});c.position.copy(p);P.icmG.add(c);P.icm.push(c);}
 g.userData=P;g.userData.R=Rr;return g;}
// glowing sphere-sprite (energy point)
export function spark(color='#ffd9a0',size=.5){const m=new THREE.SpriteMaterial({map:TEX.soft,color,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending,depthTest:false});m.userData.base=1;const s=new THREE.Sprite(m);s.renderOrder=5;s.scale.setScalar(size);return s;}
// small label-free little cell (cheap, for fields/colonies)
const _cg=new THREE.SphereGeometry(1,28,20);
export function miniCell(r,color,nucColor,op=.55,glow=true){const g=new THREE.Group();
 const m=new THREE.Mesh(_cg,phys(color,{op,rough:.2,clear:1,side:THREE.DoubleSide,env:1.3,emis:color,emisI:.12}));m.scale.setScalar(r);g.add(m);
 if(glow){const gl=new THREE.Mesh(_cg,glowMat(color,2.4,1));gl.scale.setScalar(r*1.01);g.add(gl);}
 if(nucColor){const n=new THREE.Mesh(_cg,phys(nucColor,{rough:.5,clear:.3,emis:nucColor,emisI:.25}));n.scale.setScalar(r*.42);g.add(n);}
 return g;}

export function addNeurites(g,r,color,seed=4){const R=rng(seed);const m=phys(color,{op:.62,rough:.25,clear:1,env:1.3,emis:color,emisI:.25});const gl=glowMat(color,2.4,.9);
 const mk=(pts,rad)=>{const geo=tube(pts,rad,40,8);g.add(new THREE.Mesh(geo,m));const q=new THREE.Mesh(geo,gl);q.scale.setScalar(1.0);g.add(q);};
 for(let k=0;k<6;k++){const a=k/6*6.28+R(),e=(R()-.5)*1.2;const d=new THREE.Vector3(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));
  const p0=d.clone().multiplyScalar(r*.9),p1=d.clone().multiplyScalar(r*1.9).add(new THREE.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(.5)),p2=d.clone().multiplyScalar(r*2.8).add(new THREE.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(.9));
  mk([p0,p1,p2],.07*r);const q=p2.clone().add(new THREE.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(.9));mk([p1,p2.clone().lerp(q,.4),q],.045*r);}
 const ax=[[0,-r*.9,0],[.2*r,-r*2.2,.1*r],[.1*r,-r*3.6,-.2*r]];mk(ax.map(a=>new THREE.Vector3(...a)),.09*r);}
export function rbc(r=.3){const top=[],bot=[];for(let i=0;i<=30;i++){const x=i/30*r;const th=r*.36*(1-Math.pow(x/r,2))*(1-.62*Math.exp(-Math.pow(x/(r*.42),2)))+.012;top.push(new THREE.Vector2(x,th));bot.unshift(new THREE.Vector2(x,-th));}
 return new THREE.LatheGeometry(top.concat(bot),32);}
if(typeof window!=='undefined')window.__planes=planes;
export const IMG={};
export async function loadImgs(list){const L=new THREE.TextureLoader();await Promise.all(list.map(async u=>{const t=await L.loadAsync(u);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;IMG[u]=t;}));}
// circular micrograph plate with glowing rim; tint: colour for rim
export function plate(url,{r=1.2,tint='#F2B69A',round=true,w=null,h=null}={}){
 const t=IMG[url];const ar=t.image.width/t.image.height;const g=new THREE.Group();
 const W=round?r*2:(w??r*2*ar),H=round?r*2:(h??W/ar);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:t},uA:{value:1},tint:{value:new THREE.Color(tint)},round:{value:round?1:0},ar:{value:ar},fit:{value:round?1:0}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D map;uniform float uA;uniform vec3 tint;uniform float round;uniform float ar;varying vec2 vUv;
  void main(){vec2 uv=vUv;vec2 c=vUv-.5;float d=length(c)*2.;if(round>.5){ if(ar>1.)uv=vec2((vUv.x-.5)/ar+.5,vUv.y); else uv=vec2(vUv.x,(vUv.y-.5)*ar+.5);}
   vec3 col=texture2D(map,uv).rgb;float a=1.;float rim=0.;
   if(round>.5){a=1.-smoothstep(.97,1.,d);rim=smoothstep(.93,.985,d)*(1.-smoothstep(.985,1.,d));}else{vec2 e=min(vUv,1.-vUv);float ed=min(e.x,e.y);rim=1.-smoothstep(0.,.012,ed);}
   col=mix(col,tint*1.4,rim*.8);col*=1.-.35*smoothstep(.6,1.,d)*round;
   gl_FragColor=vec4(col*uA,a*uA);}`});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(W,H),m);g.add(mesh);
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:tint,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false}));glow.scale.set(W*1.6,H*1.6,1);glow.position.z=-.02;glow.material.userData.base=.45;if(!round){glow.material.opacity=.18;glow.material.userData.base=.18;}g.add(glow);
 g.userData={W,H};return g;}
