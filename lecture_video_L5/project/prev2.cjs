// TIMES="t1,t2" node prev2.cjs outdir [scale]
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const outdir=process.argv[2];const times=process.env.TIMES.split(',').map(Number);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('PAGE',m.type(),m.text().slice(0,300))});p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto('http://localhost:8766/index.html');await p.waitForFunction('window.ready===true',null,{timeout:120000});
 fs.mkdirSync(outdir,{recursive:true});
 for(const t of times){const t0=Date.now();await p.evaluate(T=>window.renderAt(T),t);await p.screenshot({path:`${outdir}/f_${String(Math.round(t*10)).padStart(6,'0')}.jpg`,type:'jpeg',quality:90});console.log(t,((Date.now()-t0)/1000).toFixed(1)+'s');}
 await b.close();})();
