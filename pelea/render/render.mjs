// uso: node render/render.mjs <t0> <t1> <salida> [--s=16 --w=1920 --h=1080 --workers=3 --frames=6.5,7.0]
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const {chromium}=createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const [t0,t1,out,...r]=process.argv.slice(2),o=Object.fromEntries(r.map(x=>x.replace('--','').split('=')));
const root=path.resolve(import.meta.dirname,'..'),mime={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{s.writeHead(e?404:200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});s.end(b)})}).listen(0);
const port=srv.address().port,FPS=24;let list=[];
if(o.frames)list=o.frames.split(',').map(x=>Math.round(+x*FPS));else for(let f=Math.round(t0*FPS);f<Math.round(t1*FPS);f++)list.push(f);
fs.mkdirSync(out,{recursive:true});const name=f=>path.join(out,`f${String(f).padStart(5,'0')}.png`);
list=list.filter(f=>!fs.existsSync(name(f))); // reanudable
const deadline=o.limit?Date.now()+o.limit*1000:Infinity;const T=Date.now();let done=0;
await Promise.all(Array.from({length:Math.min(+o.workers||3,list.length)},async()=>{
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('console',m=>/error|warn/i.test(m.type())&&!/GPU stall|swiftshader/i.test(m.text())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message));
 p.setDefaultTimeout(280000);await p.goto(`http://localhost:${port}/scene/index.html?w=${o.w||1920}&h=${o.h||1080}&s=${o.s||12}&d=${o.d||3}`);await p.waitForFunction('window.ready',null,{timeout:120000});
 while(list.length&&Date.now()<deadline){const f=list.shift(),u=await p.evaluate(t=>window.renderFrame(t),f/FPS);fs.writeFileSync(name(f)+'.tmp',Buffer.from(u.split(',')[1],'base64'));fs.renameSync(name(f)+'.tmp',name(f));done++}
 await b.close()}));
console.log(`${done} cuadros en ${((Date.now()-T)/1000).toFixed(1)} s; faltan ${list.length}`);srv.close();
