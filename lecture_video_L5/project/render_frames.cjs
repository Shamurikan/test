// usage: node render_frames.js <outdir> <fps> <t0> <t1> <scale> <step?> | times list via env TIMES="1,2,3"
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
(async()=>{
 const [outdir,fps,t0,t1,scale]=process.argv.slice(2); const times=process.env.TIMES;
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:parseFloat(scale||'1')});
 p.on('console',m=>{if(m.type()==='error')console.log('PAGE ERR',m.text())});p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForFunction('window.ready===true',null,{timeout:60000});
 fs.mkdirSync(outdir,{recursive:true});
 const list=times?times.split(',').map(Number):(()=>{const a=[];for(let t=+t0;t<+t1;t+=1/+fps)a.push(t);return a;})();
 let i=0;for(const t of list){await p.evaluate(T=>window.renderAt(T),t);await p.screenshot({path:path.join(outdir,'f_'+String(times?Math.round(t*10):i).padStart(6,'0')+'.jpg'),type:'jpeg',quality:88});i++;}
 await b.close();
})();
