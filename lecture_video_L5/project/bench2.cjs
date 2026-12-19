const { chromium } = require('playwright');
(async()=>{const s=process.argv[2],t0s=+process.argv[3];const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.goto('http://localhost:8766/index.html?s='+s);await p.waitForFunction('window.ready===true',null,{timeout:120000});
 await p.evaluate(T=>window.renderAt(T),t0s);
 const t0=Date.now();for(let i=0;i<20;i++){await p.evaluate(T=>window.renderAt(T),t0s+i/12);await p.screenshot({type:'jpeg',quality:92});}
 console.log('s',s,'w',t0s,((Date.now()-t0)/20).toFixed(0)+' ms/frame');await b.close();})();
