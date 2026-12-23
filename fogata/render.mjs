// node render.mjs <salida> <ancho> all|t1,t2,... [parte/total]
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const [,,out='frames',w='1920',list='all',part='0/1']=process.argv,root=path.dirname(new URL(import.meta.url).pathname),FPS=60,N=1500;
const mime={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end()}else{s.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});s.end(d)}})}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:+w,height:Math.round(w*9/16)}});
p.on('console',m=>{if(m.type()!='log'||1)console.log('[page]',m.text().slice(0,900))});p.on('pageerror',e=>console.log('[err]',e.stack));p.setDefaultTimeout(600000);
let T0=Date.now();await p.goto(`http://localhost:${srv.address().port}/index.html?w=${w}`);await p.waitForFunction('window.ready',null,{timeout:300000}).catch(e=>{console.log(e.message);process.exit(1)});console.log('listo',Date.now()-T0);
fs.mkdirSync(out,{recursive:true});const [k,n]=part.split('/').map(Number);
const fr=list=='all'?[...Array(N).keys()].filter(i=>i%n==k):list.includes(':')?(([a,c,s])=>{const r=[];for(let i=a;i<c;i+=s)r.push(i);return r.filter((_,i)=>i%n==k)})(list.split(':').map(Number)):list.split(',').map(x=>Math.round(x*FPS));
for(const i of fr){const f=path.join(out,`f${String(i).padStart(4,'0')}.png`);if(list=='all'&&fs.existsSync(f))continue;const t0=Date.now();const d=await p.evaluate(t=>{window.frame(t);return document.querySelector('canvas').toDataURL('image/png')},i/FPS);fs.writeFileSync(f+'.t',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(f+'.t',f);console.log(i,(i/FPS).toFixed(2),Date.now()-t0+'ms')}
await b.close();srv.close();
