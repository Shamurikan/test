import {THREE,clamp,lerp,easeIO,prog,sm,V,rng,fadeObj} from './kit.js';
export const KEY=(c,i,f=0)=>c.L[i]+(c.E[i]-c.L[i])*f;
// camera rig: keys [{t,p:[x,y,z],l:[x,y,z],f}] times in scene seconds
export function rig(cam,keys,t,sway=0){
 let a=keys[0],b=keys[0];for(let i=0;i<keys.length;i++){if(t>=keys[i].t){a=keys[i];b=keys[Math.min(i+1,keys.length-1)];}}
 const u=a===b?0:easeIO(clamp((t-a.t)/(b.t-a.t)));
 const L=(x,y)=>x.map((v,i)=>lerp(v,y[i],u));
 const p=L(a.p,b.p),l=L(a.l,b.l);
 cam.position.set(p[0]+Math.sin(t*.35)*sway,p[1]+Math.cos(t*.27)*sway*.6,p[2]);cam.lookAt(l[0],l[1],l[2]);cam.fov=lerp(a.f??32,b.f??32,u);cam.updateProjectionMatrix();
}
export const K=(t,p,l=[0,0,0],f=32)=>({t,p,l,f});
export const win=(t,a,b,fi=.5,fo=.5)=>Math.min(prog(t,a,fi),1-prog(t,b-fo,fo)); // alpha window
export function worldOf(o,local){const v=local.clone();o.updateWorldMatrix(true,false);return o.localToWorld(v);}
export {THREE,clamp,lerp,easeIO,prog,sm,V,rng,fadeObj};
export const lerpV=(a,b,u)=>a.clone().lerp(b,u);
export function bez(a,b,c,u){const x=a.clone().lerp(b,u),y=b.clone().lerp(c,u);return x.lerp(y,u);}
export const TAB={DEF:0,NICHE:1,POT:2,SRC:3,ISO:4,IPS:5,HIS:6,REV:7};
export const LISTS={
 lecture:['Definition & function','Where stem cells live','Potency','Source','Isolation & cloning','Induced pluripotency','Promise & obstacles']
};
