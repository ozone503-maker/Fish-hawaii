import chromium from '/home/user/pw/node_modules/@sparticuz/chromium/build/index.js';
import puppeteer from '/home/user/pw/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
import {spawn} from 'child_process';import fs from 'fs';
const [,,dir,outmp4,fps='30']=process.argv;const F=+fps;
const meta=JSON.parse(fs.readFileSync(dir+'/meta.json'));const N=Math.ceil(meta.total*F);
const exe=await chromium.executablePath();
const b=await puppeteer.launch({executablePath:exe,headless:true,args:[...chromium.args.filter(a=>!a.startsWith('--single-process')),'--allow-file-access-from-files'],defaultViewport:{width:720,height:1280,deviceScaleFactor:1}});
const p=await b.newPage();await p.goto('file://'+dir+'/page.html',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,500));
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(F),'-i','-','-i',dir+'/mix.wav','-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-profile:v','high','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',outmp4],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<N;i++){await p.evaluate(t=>R(t),i/F);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',outmp4,N);
