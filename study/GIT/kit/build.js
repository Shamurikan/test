const {chromium}=require('playwright'),path=require('path');
(async()=>{const a=process.argv.slice(2),src=a[0],out=a[1],opt=k=>{const i=a.indexOf(k);return i>0?a[i+1]:null};
 const allow=new RegExp(opt('--allow')||'Myriad|Electra|Museo|Symbol|Mathematical|LTC|FAArrows|Wingdings','i'),LIMIT=727;
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:816,height:1044}});
 await p.goto('file://'+path.resolve(src));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(700);
 const r=await p.evaluate(L=>{const pt=v=>+(v*.75).toFixed(1),rep={pages:0,bottoms:[],over727:[],overflow:[],banned:[]};
  document.querySelectorAll('.page').forEach((pg,i)=>{rep.pages++;const P=pg.getBoundingClientRect(),C=pg.querySelector('.content');
   pg.querySelectorAll('.topic').forEach(t=>{const bt=pt(t.getBoundingClientRect().bottom-P.top),h=(t.querySelector('h2')?.textContent||'').slice(0,30);
    rep.bottoms.push([i+1,h,bt]);if(bt>L)rep.over727.push([i+1,h,bt])});
   if(C){const c=C.getBoundingClientRect();C.querySelectorAll('*').forEach(e=>{const q=e.getBoundingClientRect();if(!q.width)return;
    if(q.right>c.right+.5||q.left<c.left-.5)rep.overflow.push([i+1,e.tagName,e.className,(e.textContent||'').trim().slice(0,30),pt(q.right-c.right)])})}});
  rep.density=[];document.querySelectorAll('.page:not(.cover)').forEach(pg=>{const C=pg.querySelector('.content');if(!C)return;
   const w=(C.innerText.match(/\S+/g)||[]).length,v=C.querySelectorAll('img,svg:not(.lk),.dg').length;rep.density.push(`p${pg.querySelector('.pn')?.textContent}: ${w} words, ${v} visuals`)});
  rep.notesOver1=[...document.querySelectorAll('.topic')].filter(t=>t.querySelectorAll('.tg.note').length>1).map(t=>(t.querySelector('h2')?.textContent||'').slice(0,30));
  rep.undrawn=[...document.querySelectorAll('.dg')].filter(d=>d.querySelector('[data-from]')&&!d.querySelector(':scope>svg.lk')).length;
  const cv=document.querySelector('.cover');if(cv){const P=cv.getBoundingClientRect(),q=s=>cv.querySelector(s)?.getBoundingClientRect();
   rep.cover={rowsTooWide:[...cv.querySelectorAll('.kwr')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.replace(/\s+/g,' ').slice(0,50)),
    kwBottom:q('.kw')&&pt(q('.kw').bottom-P.top),introBottom:q('.intro')&&pt(q('.intro').bottom-P.top),tocBottom:q('.toc')&&pt(q('.toc').bottom-P.top)};
   if(rep.cover.rowsTooWide.length||rep.cover.introBottom>735||rep.cover.tocBottom>720||rep.cover.kwBottom>(rep.cover.introBottom-pt(q('.intro').height)-6))rep.cover.problem=true}
  const txt=document.body.innerText;for(const g of ['✂','�'])if(txt.includes(g))rep.banned.push(g);
  if(/\p{Extended_Pictographic}/u.test(txt.replace(/[↑↓→←↔▸▶★⊕⊖❶-❾×≈≠≤≥∝√]/g,'')))rep.banned.push('emoji/pictograph');
  rep.unloaded=[...document.fonts].filter(f=>f.status==='error').map(f=>f.family+' '+f.weight);return rep},LIMIT);
 const c=await p.context().newCDPSession(p);await c.send('DOM.enable');await c.send('CSS.enable');
 const {root}=await c.send('DOM.getDocument',{depth:-1}),fb={};
 const walk=async n=>{if(n.nodeType===1){try{const f=await c.send('CSS.getPlatformFontsForNode',{nodeId:n.nodeId});
   for(const x of f.fonts)if(!allow.test(x.familyName)){const {outerHTML}=await c.send('DOM.getOuterHTML',{nodeId:n.nodeId});
    (fb[x.familyName]=fb[x.familyName]||new Set).add(outerHTML.replace(/<[^>]+>/g,'').slice(0,60))}}catch(e){}}
  for(const ch of n.children||[])await walk(ch)};await walk(root);
 r.fallbackFonts=Object.fromEntries(Object.entries(fb).map(([k,v])=>[k,[...v].slice(0,8)]));
 const shots=opt('--shots');if(shots){await p.addStyleTag({content:'.page{overflow:visible;margin-bottom:24px;outline:1px solid #ccc}.page::after{content:"";position:absolute;left:0;right:0;top:727pt;border-top:1.5px dashed red}'});
  let i=1;for(const pg of await p.$$('.page'))await pg.screenshot({path:`${shots}-${i++}.png`})}
 if(out)await p.pdf({path:out,width:'8.5in',height:'10.875in',printBackground:true,preferCSSPageSize:true});
 const ok=!(r.cover&&r.cover.problem)&&!r.undrawn&&!r.over727.length&&!r.overflow.length&&!r.banned.length&&!r.unloaded.length&&!Object.keys(r.fallbackFonts).length;
 console.log(JSON.stringify({ok,...r,bottoms:r.bottoms.map(x=>x.join(' | '))},null,1));await b.close()})();
