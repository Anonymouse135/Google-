import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const {chromium}=createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');const root=path.resolve(import.meta.dirname,'..'),mime={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{s.writeHead(e?404:200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});s.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.goto(`http://localhost:${srv.address().port}/scene/index.html?w=1920&h=1080&s=8&d=3`);await p.waitForFunction('window.ready',null,{timeout:120000});
const T=async(n,js)=>{const r=await p.evaluate(async([js])=>{const o=[];eval(js);for(const t of[1,24.9]){window.renderFrame(t);const a=performance.now();window.renderFrame(t);o.push(Math.round(performance.now()-a)+'ms/S'+window.nS())}return o},[js]);console.log(n,r)};
await T('base','');
await b.close();srv.close();
