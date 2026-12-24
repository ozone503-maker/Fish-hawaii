import chromium from '/home/user/pw/node_modules/@sparticuz/chromium/build/index.js';
import puppeteer from '/home/user/pw/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const [,,dir,...ts]=process.argv;
const exe=await chromium.executablePath();
const b=await puppeteer.launch({executablePath:exe,headless:true,args:[...chromium.args.filter(a=>!a.startsWith('--single-process')),'--allow-file-access-from-files'],defaultViewport:{width:720,height:1280,deviceScaleFactor:1}});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+dir+'/page.html',{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
for(const t of ts){await p.evaluate(t=>R(t),+t);await p.screenshot({path:`${dir}/still-${t}.jpg`,type:'jpeg',quality:85})}
console.log(errs.join('\n')||'ok');await b.close();
