const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 for(const s of ['1','0.75']){const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.goto('http://localhost:8766/index.html?s='+s);await p.waitForFunction('window.ready===true',null,{timeout:120000});
 await p.evaluate(()=>window.renderAt(120));
 const t0=Date.now();for(let i=0;i<10;i++){await p.evaluate(T=>window.renderAt(T),120+i/30);await p.screenshot({type:'jpeg',quality:92});}
 console.log('s',s,((Date.now()-t0)/10).toFixed(0)+' ms/frame (s03)');
 const t1=Date.now();for(let i=0;i<10;i++){await p.evaluate(T=>window.renderAt(T),700+i/30);await p.screenshot({type:'jpeg',quality:92});}
 console.log('s',s,((Date.now()-t1)/10).toFixed(0)+' ms/frame (s14)');await p.close();}
 await b.close();})();
