// Trazos base (cm, y hacia arriba). Solo líneas y formas: ninguna pose ni ciclo compartido.
import {lerp,clamp} from './util.js';
export const INK='#1f1822',SKIN='#fff1dc',O=1.25;
export const mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
export const pol=(o,a,r)=>[o[0]+Math.cos(a)*r,o[1]+Math.sin(a)*r];
export const D2R=Math.PI/180;
export function ik(a,b,l1,l2,bend){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01;const m=(l1+l2)*.998;let e=b;if(d>m){e=[a[0]+dx/d*m,a[1]+dy/d*m];dx=e[0]-a[0];dy=e[1]-a[1];d=m}
  const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),an=Math.atan2(dy,dx)+bend*Math.acos(c);return[a,[a[0]+Math.cos(an)*l1,a[1]+Math.sin(an)*l1],e]}
// brazo con el codo siempre hacia afuera, sin saltos
export function out2(a,b,l1,l2,side){const p=ik(a,b,l1,l2,side),q=ik(a,b,l1,l2,-side),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=clamp(((b[1]-a[1])/d+.45)/.9),k=w*w*(3-2*w);return[a,mix(p[1],q[1],k),p[2]]}
function path(g,p,k=.38){g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){const a=mix(p[i],p[i-1],k),b=mix(p[i],p[i+1],k);g.lineTo(...a);g.quadraticCurveTo(...p[i],...b)}g.lineTo(...p[p.length-1])}
export function limb(g,p,w,c,o=O){g.lineCap=g.lineJoin='round';path(g,p);g.strokeStyle=INK;g.lineWidth=w+o*2;g.stroke();path(g,p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
export function line(g,p,w=1.3,c=INK){g.lineCap=g.lineJoin='round';path(g,p,.45);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
export function shape(g,f,fill,o=O*2,ink=INK){g.lineJoin='round';g.beginPath();f(g);g.closePath();g.fillStyle=fill;g.fill();if(o){g.strokeStyle=ink;g.lineWidth=o;g.stroke()}}
export const ell=(g,x,y,a,b,r,fill,o=O*2)=>shape(g,c=>c.ellipse(x,y,a,b,r,0,7),fill,o);
export const dot=(g,p,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(p[0],p[1],r,0,7);g.fill()};
export function at(g,x,y,r,f,sx=1,sy=1){g.save();g.translate(x,y);g.rotate(r);g.scale(sx,sy);f(g);g.restore()}
export function hand(g,p,r=3.5){ell(g,p[0],p[1],r,r,0,SKIN,O*2)}
// ojo: op 0..1 abierto; hap -> arco feliz
export function eye(g,x,y,op,o={}){const rx=o.rx||2,ry=(o.ry||3)*op;if(op<.18||o.hap){g.strokeStyle=INK;g.lineWidth=1.5;g.lineCap='round';g.beginPath();const h=o.hap?2.6:-.9;g.moveTo(x-3,y-(o.hap?1:0));g.quadraticCurveTo(x,y+h,x+3,y-(o.hap?1:0));g.stroke();return}
  if(o.white){ell(g,x,y,o.white,o.white*Math.min(1,op*1.1),0,'#fff',1.5);g.fillStyle=INK;g.beginPath();g.ellipse(x+(o.px||0),y+(o.py||0),rx,Math.min(rx*1.15,ry+.4),0,0,7);g.fill()}else{g.fillStyle=INK;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
  g.fillStyle='#fff';g.beginPath();g.arc(x+(o.px||0)+rx*.35,y+(o.py||0)+ry*.4,rx*.36,0,7);g.fill()}
export function mouth(g,x,y,w,op,cv=1,o={}){g.lineCap='round';if(op<.06){g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(x-w,y+cv);g.quadraticCurveTo(x,y-cv*2,x+w,y+cv);g.stroke();return}
  const h=op*w*1.7;g.save();g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*.9,y-h*1.25,x+w*.9,y-h*1.25,x+w,y);g.quadraticCurveTo(x,y+(o.round?h*.75:cv),x-w,y);g.closePath();g.fillStyle='#5a1a22';g.fill();g.clip();g.fillStyle='#e8776f';g.beginPath();g.ellipse(x,y-h*.95,w*.7,h*.45,0,0,7);g.fill();if(o.teeth){g.fillStyle='#fff';g.fillRect(x-w,y-1.7,w*2,3)}g.restore();
  g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*.9,y-h*1.25,x+w*.9,y-h*1.25,x+w,y);g.quadraticCurveTo(x,y+(o.round?h*.75:cv),x-w,y);g.closePath();g.stroke()}
export const brow=(g,x,y,a,l=3.6,w=1.8,c=INK)=>line(g,[[x-Math.cos(a)*l,y-Math.sin(a)*l],[x+Math.cos(a)*l,y+Math.sin(a)*l]],w,c);
export const blush=(g,x,y,a=.35,r=3.4)=>{g.fillStyle=`rgba(240,120,100,${a})`;g.beginPath();g.ellipse(x,y,r,r*.62,0,0,7);g.fill()};
export function marsh(g,x,y,r,s=1,col='#fffaf0'){at(g,x,y,r,c=>{shape(c,q=>q.roundRect(-3.4*s,-2.9*s,6.8*s,5.8*s,2*s),col,1.6);line(c,[[-2.2*s,1.3*s],[0,.7*s],[2.2*s,1.3*s]],.7,'rgba(120,90,70,.45)')})}
export function fire2d(g,x,y,s,t,sd=0){const L=[['#ff6a14',1],['#ffb02e',.7],['#fff0b0',.4]];for(const[c,k]of L){g.fillStyle=c;g.beginPath();const w=7*s*k,h=(21+5*Math.sin(t*23+sd)+3*Math.sin(t*37+sd*2))*s*k,tx=x+Math.sin(t*15+sd)*3*s*k;
  g.moveTo(tx,y+h);g.bezierCurveTo(tx+2*s+Math.sin(t*19)*2*s,y+h*.62,x+w*1.25,y+h*.45,x+w,y+h*.08);g.bezierCurveTo(x+w*.8,y-w*.9,x-w*.8,y-w*.9,x-w,y+h*.08);g.bezierCurveTo(x-w*1.25,y+h*.4,tx-3*s+Math.cos(t*21)*2*s,y+h*.55,tx,y+h);g.fill()}}
export function suitcase(g,o={}){ // de pie: origen en las rueditas, 40x58
  const w=20,h=56;for(const s of[-1,1])ell(g,s*13,-1,3.2,3.2,0,'#2b2730');if(o.handle){line(g,[[-7,h],[-7,h+o.handle]],2.2,'#9aa0a8');line(g,[[7,h],[7,h+o.handle]],2.2,'#9aa0a8');line(g,[[-9,h+o.handle],[9,h+o.handle]],4.5,INK)}
  shape(g,c=>c.roundRect(-w,2,w*2,h,6),'#22a39a');for(let i=-2;i<=2;i++)line(g,[[i*7,8],[i*7,h-4]],1.1,'rgba(8,70,70,.55)');line(g,[[-w+1,30],[w-1,30]],1.6,'rgba(8,60,60,.8)');
  ell(g,-8,43,5.4,5.4,0,'#ffcf4a',1.3);line(g,[[-10.5,43.6],[-8,39.5],[-5.5,43.6]],1.1);at(g,8,18,.25,c=>{shape(c,q=>q.roundRect(-6.5,-4,13,8,1.5),'#f2684d',1.3);line(c,[[-4,0],[4,0]],1.3,'#fff')});at(g,9,45,-.2,c=>shape(c,q=>{for(let i=0;i<10;i++){const a=i*.6283+1.57,r=i%2?2.4:5.2;q.lineTo(Math.cos(a)*r,Math.sin(a)*r)}},'#f7f2e6',1.2));ell(g,-9,16,4.4,3.4,.4,'#7a5bd0',1.2)}
