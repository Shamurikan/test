const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
 await p.goto('http://localhost:8766/index.html');await p.waitForFunction('window.ready===true');
 for(const T of [700,706,712]){await p.evaluate(T=>window.renderAt(T),T);
 console.log(T,await p.evaluate(()=>{const o=[];window.__scene.traverse(x=>{});const root=window.__scene.children.filter(c=>c.type==='Group'&&c.visible&&c.children.length&&c.children[0].type==='Group'&&!c.children[0].isLight)[0];const g=root.children.filter(c=>c.visible)[0];const L=[];(g.children||[]).forEach(c=>{if(c.visible)L.push(c.type+':'+c.position.toArray().map(v=>v.toFixed(1)).join(',')+' s'+c.scale.x.toFixed(2));});return JSON.stringify({cam:window.cam.position.toArray().map(v=>+v.toFixed(2)),n:g.children.length,vis:L.slice(0,40)});}));}
 await b.close();})();
