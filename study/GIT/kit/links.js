(function(){const PT=4/3,RAD=2.6*PT;
function smooth(d){const t=d.match(/[MHV]|-?[\d.]+/g);let p=[],x=0,y=0,i=0;
 while(i<t.length){const c=t[i++];if(c==='M'){x=+t[i++];y=+t[i++]}else if(c==='H')x=+t[i++];else y=+t[i++];p.push([x,y])}
 p=p.filter((q,k)=>!k||Math.hypot(q[0]-p[k-1][0],q[1]-p[k-1][1])>.01);if(p.length<3)return d;
 let o=`M${p[0][0]} ${p[0][1]}`;for(let k=1;k<p.length-1;k++){const[a,b]=p[k-1],[c,e]=p[k],[f,g]=p[k+1];
  const l1=Math.hypot(c-a,e-b),l2=Math.hypot(f-c,g-e),r=Math.min(RAD,l1/2,l2/2);
  o+=`L${c-(c-a)/l1*r} ${e-(e-b)/l1*r}Q${c} ${e} ${c+(f-c)/l2*r} ${e+(g-e)/l2*r}`}
 const z=p[p.length-1];return o+`L${z[0]} ${z[1]}`}
function draw(){document.querySelectorAll('.dg').forEach(dg=>{dg.querySelector(':scope>svg.lk')?.remove();
 const R=dg.getBoundingClientRect(),id='a'+Math.random().toString(36).slice(2,7);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','lk');svg.setAttribute('width',R.width);svg.setAttribute('height',R.height);
 svg.innerHTML=`<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="#231F20"/></marker><marker id="${id}b" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M5 0L5 10" stroke="#B62234" stroke-width="2.6"/></marker></defs>`;
 dg.querySelectorAll('[data-from]').forEach(el=>{const k=el.dataset.k||'tree',mx=el.dataset.mx?parseFloat(el.dataset.mx)*PT:null,gap=k==='tree'?0:1;
  el.dataset.from.split(',').forEach(s=>{const[fid,d1]=s.trim().split(':'),dir=d1||el.dataset.dir||'h',src=document.getElementById(fid);if(!src)return;
   const a=src.getBoundingClientRect(),b=el.getBoundingClientRect(),cx=r=>(r.left+r.right)/2-R.left,cy=r=>(r.top+r.bottom)/2-R.top;let d;
   if(dir==='h'){const sx=a.right-R.left,sy=cy(a),ex=b.left-R.left-gap,ey=cy(b),m=mx?sx+mx:(sx+ex)/2;d=Math.abs(sy-ey)<1.5?`M${sx} ${ey}H${ex}`:`M${sx} ${sy}H${m}V${ey}H${ex}`}
   else if(dir==='hl'){const sx=a.left-R.left,sy=cy(a),ex=b.right-R.left+gap,ey=cy(b),m=mx?sx-mx:(sx+ex)/2;d=Math.abs(sy-ey)<1.5?`M${sx} ${ey}H${ex}`:`M${sx} ${sy}H${m}V${ey}H${ex}`}
   else if(dir==='vu'){const sx=cx(a),sy=a.top-R.top,ex=cx(b),ey=b.bottom-R.top+gap,m=(sy+ey)/2;d=Math.abs(sx-ex)<1.5?`M${ex} ${sy}V${ey}`:`M${sx} ${sy}V${m}H${ex}V${ey}`}
   else{const sx=cx(a),sy=a.bottom-R.top,ex=cx(b),ey=b.top-R.top-gap,m=mx?sy+mx:(sy+ey)/2;d=Math.abs(sx-ex)<1.5?`M${ex} ${sy}V${ey}`:`M${sx} ${sy}V${m}H${ex}V${ey}`}
   const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',smooth(d));p.setAttribute('fill','none');p.setAttribute('stroke-linejoin','round');
   p.setAttribute('stroke',k==='inh'?'#B62234':'#231F20');p.setAttribute('stroke-width',.75*PT);
   if(k==='arr')p.setAttribute('marker-end',`url(#${id})`);if(k==='inh')p.setAttribute('marker-end',`url(#${id}b)`);svg.appendChild(p)})});
 dg.insertBefore(svg,dg.firstChild)})}
window.__drawLinks=draw;document.fonts.ready.then(()=>setTimeout(draw,50))})();
