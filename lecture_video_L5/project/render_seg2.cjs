// node render_seg.cjs <segIdx> <frameStart> <frameEnd> <outdir>   (fps 30)
const { chromium } = require('playwright'); const {spawn}=require('child_process'); const fs=require('fs');
(async()=>{
 const [idx,f0,f1,outdir]=process.argv.slice(2); const FPS=24; fs.mkdirSync(outdir,{recursive:true});
 const out=`${outdir}/seg_${String(idx).padStart(3,'0')}.mp4`; if(fs.existsSync(out)){console.log('skip',out);return;}
 const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-r',String(FPS),out+'.part.mp4'],{stdio:['pipe','inherit','inherit']});
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.goto('http://localhost:8766/index.html?s=0.75');await p.waitForFunction('window.ready===true',null,{timeout:60000});
 const t0=Date.now();
 for(let f=+f0;f<+f1;f++){await p.evaluate(T=>window.renderAt(T),f/FPS);
  const buf=await p.screenshot({type:'jpeg',quality:93}); if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
  if((f-f0)%150==0)console.log(`seg ${idx} frame ${f-f0}/${f1-f0} ${((Date.now()-t0)/1000).toFixed(0)}s`);}
 ff.stdin.end(); await new Promise(r=>ff.on('close',r)); fs.renameSync(out+'.part.mp4',out); await b.close();
})();
