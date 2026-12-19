import * as THREE from './three.module.js';
export { THREE };
export const TK={bg:'#101A28',bg2:'#19283A',text:'#F3F6FA',mute:'#A9B7C7',cyan:'#57C7D9',coral:'#F08A78',gold:'#E8C477',violet:'#A99BEA',green:'#83C79A'};
export const W=1920,H=1080;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const easeOut=x=>1-Math.pow(1-x,3);
export const easeIO=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const prog=(t,a,d)=>clamp((t-a)/Math.max(d,1e-6));
export const sm=(t,a,d)=>easeIO(prog(t,a,d));
export function h(parent,tag,cls,html,css){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(css)Object.assign(e.style,css);parent.appendChild(e);return e;}
export function svgEl(parent,tag,attrs){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent.appendChild(e);return e;}
// appear/disappear helper: sets opacity+transform
export function vis(el,t,t0,o={}){
  const d=o.d??.6, dy=o.dy??18, dx=o.dx??0, sc=o.sc??1, out=o.out??1e9;
  const p=easeOut(prog(t,t0,d)); const q=prog(t,out,o.od??.45);
  const op=p*(1-q); el.style.opacity=op.toFixed(3);
  el.style.visibility=op<=0.001?'hidden':'visible';
  el.style.transform=`translate(${dx*(1-p)}px,${dy*(1-p)}px) scale(${sc+(1-sc)*p})`;
  return op;
}
export function setOp(el,op){el.style.opacity=op.toFixed(3);el.style.visibility=op<=0.001?'hidden':'visible';}
// ---------- 3D ----------
export const GL={};
export function initGL(canvas){
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  r.setSize(W,H,false); r.setPixelRatio(1); r.setClearColor(0x000000,0);
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(35,W/H,.1,200); cam.position.set(0,0,14);
  Object.assign(GL,{r,scene,cam});
  return GL;
}
const VS=`varying vec3 vN;varying vec3 vV;varying vec3 vW;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*mv;}`;
const FS=`uniform vec3 col;uniform vec3 rimCol;uniform float op;uniform float rim;uniform float fade;uniform float stripes;uniform vec4 cut;uniform float cutOn;
varying vec3 vN;varying vec3 vV;varying vec3 vW;
void main(){
 if(cutOn>.5 && dot(vW,cut.xyz)>cut.w) discard;
 vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
 float f=pow(1.-clamp(dot(n,normalize(vV)),0.,1.),2.4);
 float l=.5+.5*dot(n,normalize(vec3(.35,.75,.55)));
 vec3 c=col*(.5+.65*l)+rimCol*f*rim; if(!gl_FrontFacing) c*=.78;
 if(stripes>0.){c*=.82+.18*sin(vW.x*stripes);}
 float a=(op+f*.5*rim)*fade; gl_FragColor=vec4(c,clamp(a,0.,1.));}`;
export function mat(col,{op=.35,rim=1,rimCol=null,fade=1,cut=false,stripes=0,side=THREE.FrontSide}={}){
  const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:op>=.99,side,
   uniforms:{col:{value:new THREE.Color(col)},rimCol:{value:new THREE.Color(rimCol||col).offsetHSL(0,0,.18)},op:{value:op},rim:{value:rim},fade:{value:fade},stripes:{value:stripes},
   cut:{value:new THREE.Vector4(0,0,1,0)},cutOn:{value:cut?1:0}}});
  m.userData.base=op; return m;
}
export function setFade(obj,f){obj.traverse(o=>{if(o.material&&o.material.uniforms)o.material.uniforms.fade.value=f;});obj.visible=f>0.003;}
const SPH=new THREE.SphereGeometry(1,40,28);
export function sphere(col,r,o={}){const m=new THREE.Mesh(SPH,mat(col,o));m.scale.setScalar(r);return m;}
// generic cell: membrane + nucleus + a few organelles
export function makeCell({r=1,color=TK.cyan,nucCol=TK.gold,nuc=.4,org=7,scale=[1,1,1],seed=1,op=.32}={}){
  const g=new THREE.Group(); const body=sphere(color,r,{op,rim:1.2}); body.scale.set(r*scale[0],r*scale[1],r*scale[2]); g.add(body);
  const n=sphere(nucCol,r*nuc,{op:1,rim:.6}); n.position.set(r*.08,r*.05,0); n.scale.set(r*nuc*scale[0]**.5,r*nuc*scale[1]**.5,r*nuc*scale[2]**.5); g.add(n);
  let s=seed*9301;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280;};
  for(let i=0;i<org;i++){const a=rnd()*6.28,b=Math.acos(2*rnd()-1),d=r*(.45+.3*rnd());
    const o=sphere('#F2A65A',r*.07,{op:1,rim:.3});o.scale.set(r*.09*scale[0],r*.05*scale[1],r*.05*scale[2]);
    o.position.set(d*Math.sin(b)*Math.cos(a)*scale[0],d*Math.cos(b)*scale[1],d*Math.sin(b)*Math.sin(a)*scale[2]);g.add(o);}
  g.userData={body,nuc:n};return g;
}
export function makeHepatocyte(r=1){const g=new THREE.Group();
  const geo=new THREE.DodecahedronGeometry(r,0);const b=new THREE.Mesh(geo,mat(TK.gold,{op:.5,rim:1}));b.scale.set(1.05,.85,1);g.add(b);
  const n=sphere('#C9703B',r*.34,{op:1});g.add(n);const n2=sphere('#C9703B',r*.28,{op:1});n2.position.set(r*.45,r*.1,r*.1);g.add(n2);return g;}
export function makeCardio(r=1){const g=new THREE.Group();
  const cap=new THREE.Mesh(new THREE.CapsuleGeometry(r*.5,r*2.1,10,24),mat(TK.coral,{op:.55,rim:1,stripes:34}));cap.rotation.z=Math.PI/2;g.add(cap);
  const n=sphere(TK.gold,r*.3,{op:1});g.add(n);return g;}
export function makeNeuron(r=1){const g=new THREE.Group();
  g.add(sphere(TK.violet,r*.62,{op:.55,rim:1.2}));g.add(sphere(TK.gold,r*.26,{op:1}));
  const m=mat(TK.violet,{op:.6,rim:1});
  const mk=(pts,rad)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0]*r,p[1]*r,p[2]*r)));g.add(new THREE.Mesh(new THREE.TubeGeometry(c,24,rad*r,8,false),m));};
  mk([[0,.5,0],[.2,1.1,.1],[.5,1.6,0]],.07);mk([[0,.5,0],[-.4,1.0,.1],[-.9,1.4,0]],.07);mk([[-.4,.3,0],[-.9,.5,.2],[-1.5,.5,0]],.07);
  mk([[.3,.3,0],[.9,.7,0],[1.4,1.0,.1]],.06);mk([[0,-.5,0],[.1,-1.2,0],[.6,-2.0,.1],[1.4,-2.6,0]],.09);
  mk([[0,.5,0],[-.1,1.2,-.3],[-.3,1.9,-.2]],.05);return g;}
export function makeSpindle(r=1){const g=makeCell({r:1,color:'#B7A6D8',nucCol:TK.gold,nuc:.28,org:10,scale:[r*2.6,r*.55,r*.55],seed:4,op:.38});return g;}
// blastocyst
export function fib(n,R){const p=[];const ga=Math.PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),a=ga*i;p.push(new THREE.Vector3(Math.cos(a)*rr*R,y*R,Math.sin(a)*rr*R));}return p;}
export function makeBlasto(R=3,{cut=true}={}){
  const g=new THREE.Group(); const trophs=[],icm=[];
  const zona=new THREE.Mesh(new THREE.SphereGeometry(R+.55,48,32),mat('#CFE8F2',{op:.06,rim:.8,side:THREE.DoubleSide,cut}));g.add(zona);
  const pts=fib(96,R);
  const pole=new THREE.Vector3(-.62,.28,-.73).normalize();
  const tm=mat(TK.cyan,{op:.34,rim:1.2,side:THREE.DoubleSide,cut});
  pts.forEach(p=>{const c=new THREE.Mesh(SPH,tm);c.position.copy(p);c.scale.set(.5,.5,.2);c.lookAt(p.clone().multiplyScalar(2));c.scale.set(.52,.52,.22);
    const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mat(TK.gold,{op:1,cut}));m.scale.setScalar(.16);m.position.copy(p).multiplyScalar(.985);
    g.add(c,m);trophs.push(c,m);});
  const rnd=(()=>{let s=5;return()=>{s=(s*9301+49297)%233280;return s/233280;}})();
  const base=pole.clone().multiplyScalar(R*.72);
  const up=new THREE.Vector3(0,1,0),ax=new THREE.Vector3().crossVectors(pole,up).normalize(),ay=new THREE.Vector3().crossVectors(ax,pole).normalize();
  for(let i=0;i<14;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*.95,k=rnd()*.7;
    const p=base.clone().addScaledVector(ax,Math.cos(a)*d).addScaledVector(ay,Math.sin(a)*d).addScaledVector(pole,-k*.7);
    const c=makeCell({r:.52,color:TK.violet,nucCol:TK.gold,nuc:.42,org:0,op:.5,seed:i+3});c.position.copy(p);g.add(c);icm.push(c);}
  g.userData={trophs,icm,pole:pole.clone().multiplyScalar(R*.7),zona,R};
  g.traverse(o=>{if(o.material&&o.material.uniforms)o.material.userData.cutable=true;});
  return g;
}
export function setCut(g,on,n=[0,0,1],d=0){g.traverse(o=>{const u=o.material&&o.material.uniforms;if(u){u.cutOn.value=on?1:0;u.cut.value.set(n[0],n[1],n[2],d);}});}
// labels projected from 3D
const _v=new THREE.Vector3();
export function project(obj,local){_v.copy(local);obj.updateMatrixWorld(true);obj.localToWorld(_v);_v.project(GL.cam);return [(_v.x*.5+.5)*W,(-_v.y*.5+.5)*H];}
export function projectW(v){_v.copy(v).project(GL.cam);return [(_v.x*.5+.5)*W,(-_v.y*.5+.5)*H];}
// Leader label: text box + line + dot. place(ax,ay,tx,ty,op)
export class Lbl{
  constructor(layer,svg,html,color=TK.text){
    this.box=h(layer,'div','lbl',html,{borderColor:color});this.box.style.setProperty('--c',color);
    this.line=svgEl(svg,'line',{stroke:color,'stroke-width':2,'stroke-linecap':'round'});
    this.dot=svgEl(svg,'circle',{r:5,fill:color});
  }
  place(ax,ay,tx,ty,op,anchor='l'){
    this.box.style.opacity=op;this.box.style.visibility=op<=.001?'hidden':'visible';
    this.box.style.left=tx+'px';this.box.style.top=ty+'px';
    this.box.style.transform=anchor==='r'?'translate(-100%,-50%)':anchor==='c'?'translate(-50%,-50%)':'translate(0,-50%)';
    const bw=this.box.offsetWidth||200;
    const ex=anchor==='r'?tx:anchor==='c'?tx:tx; // line end at box edge
    this.line.setAttribute('x1',ax);this.line.setAttribute('y1',ay);this.line.setAttribute('x2',ex);this.line.setAttribute('y2',ty);
    this.line.style.opacity=op;this.dot.setAttribute('cx',ax);this.dot.setAttribute('cy',ay);this.dot.style.opacity=op;
  }
}
