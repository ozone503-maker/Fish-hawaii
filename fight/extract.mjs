// pulls the fish stats and fishing grounds straight out of the game source, so the test page uses the game's own numbers
import fs from 'fs';
const src=fs.readFileSync('/home/user/kalae/part3.js','utf8').split('\n');
const block=(start,end)=>{const a=src.findIndex(l=>l.startsWith(start));const b=src.findIndex((l,i)=>i>a&&l.startsWith(end));return src.slice(a,b+1).join('\n')};
const fishTxt=block('const FISH=[','];');           // const FISH=[ ... ];
const locTxt=block('const LOCS={','};');            // const LOCS={ ... };
const jackL={},snapL={};
const FISH=new Function('jackL','snapL',fishTxt.replace(/^const FISH=/,'return '))(jackL,snapL);
const LOCS=new Function(locTxt.replace(/^const LOCS=/,'return ').replace(/;\s*$/,''))();
const keep=['id','haw','eng','sci','trophy','kg','cm','dep','bait','tod','pow','spd','beh','jump','big','hand','off','rare'];
const fish=FISH.map(f=>Object.fromEntries(keep.filter(k=>f[k]!==undefined).map(k=>[k,f[k]])));
const p2=fs.readFileSync('/home/user/kalae/part2.js','utf8');
const beds={};for(const m of p2.matchAll(/^ (\w+):\{[^\n]*?bed:\[([\d.,]+)\]/gm))beds[m[1]]=m[2].split(',').map(Number);
const tipH={kalae:12,opihikao:4.5,makuu:6.5,hilo:3.5,laupahoehoe:5,kawaihae:4.5,kailua:3.7};
const spots=Object.fromEntries(Object.entries(LOCS).map(([id,l])=>[id,{name:l.name,sig:l.sig,stars:l.stars,bed:beds[id]||[9,.55,.0018],tipH:tipH[id]||5}]));
fs.writeFileSync('/home/user/kalae/fight/data.mjs','// Generated from the shore game source (part3.js FISH and LOCS) by fight/extract.mjs. Do not edit by hand.\nexport default '+JSON.stringify({fish,spots})+';\n');
console.log(fish.length,'fish',Object.keys(spots).join(','));
