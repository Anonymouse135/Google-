// Piezas reutilizables de aeropuerto
import {cv,lin,rng} from './tex.js';
export function postes(G,pts,o={}){for(const[x,z]of pts){G.cyl(x,0,z,.17,.018,'cromo',{seg:20,r2:.165,d:2});G.cyl(x,.018,z,.165,.02,'cromo',{seg:20,r2:.05,cap:false,d:2});G.cyl(x,.03,z,.03,.93,'cromo',{seg:12,d:1});G.cyl(x,.93,z,.038,.075,'negro',{seg:12,d:1});}
  for(let i=0;i+1<pts.length;i++){if(o.gap===i)continue;const[a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),n=8;for(const s of[1]){G.patch((u,v)=>{const t=.03/L+u*(1-.06/L),sg=-.035*4*u*(1-u);return[a+(c-a)*t,.935+v*.05+sg,b+(d-b)*t];},n,2,'cinta',{d:1});}}}
export function sillas(G,x,z,ry,n){G.at(x,0,z,ry,()=>{const w=.56;G.box(0,.34,0,n*w,.05,.07,'acero',{bottom:1});for(const s of[-1,1])for(const q of[0]){G.box(s*(n*w/2-.35),0,0,.06,.34,.05,'acero');G.box(s*(n*w/2-.35),0,0,.07,.03,.62,'acero');}
    for(let i=0;i<n;i++){const X=(i-(n-1)/2)*w;G.rbox(X,.39,.04,w-.05,.075,.50,.03,'cuero',{k:2});G.rbox(X,.44,-.25,w-.05,.50,.065,.03,'cuero',{k:2,rx:-.18});}
    for(let i=0;i<=n;i++){const X=(i-n/2)*w;G.box(X,.60,-.02,.035,.025,.38,'acero',{bottom:1});G.box(X,.39,.12,.03,.21,.03,'acero');}});}
export function carrito(G,x,z,ry,maletas=[]){G.at(x,0,z,ry,()=>{for(const s of[-1,1]){G.rod([s*.27,.12,.45],[s*.27,.12,-.42],.016,'cromo');G.rod([s*.27,.12,-.42],[s*.27,1.0,-.56],.016,'cromo');G.cyl(s*.27,.0,-.36,.06,.05,'negro',{seg:10,rz:1.57});G.cyl(s*.2,.0,.38,.05,.05,'negro',{seg:10,rz:1.57});}
    G.rod([-.27,1.0,-.56],[.27,1.0,-.56],.022,'negro');G.rod([-.27,.45,-.475],[.27,.45,-.475],.012,'cromo');G.rod([-.27,.75,-.52],[.27,.75,-.52],.012,'cromo');for(let i=0;i<5;i++)G.rod([-.27,.13,-.38+i*.19],[.27,.13,-.38+i*.19],.009,'cromo');
    let y=.15;for(const m of maletas){G.rbox(0,y,0,m[1],m[2],m[3],.05,m[0],{k:2});y+=m[2]+.01;}});}
export function pantalla(w,h,f){return lin(cv(w,h,(c)=>f(c,w,h)),.5,{clamp:true});}
// icono de avión
export function avion(c,x,y,s,rot=0,col='#111'){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.fillStyle=col;c.beginPath();c.moveTo(.5,0);c.quadraticCurveTo(.42,-.055,.3,-.055);c.lineTo(.1,-.055);c.lineTo(-.12,-.42);c.lineTo(-.22,-.42);c.lineTo(-.1,-.055);c.lineTo(-.32,-.045);c.lineTo(-.41,-.17);c.lineTo(-.48,-.17);c.lineTo(-.43,0);c.lineTo(-.48,.17);c.lineTo(-.41,.17);c.lineTo(-.32,.045);c.lineTo(-.1,.055);c.lineTo(-.22,.42);c.lineTo(-.12,.42);c.lineTo(.1,.055);c.lineTo(.3,.055);c.quadraticCurveTo(.42,.055,.5,0);c.fill();c.restore();}
export function flecha(c,x,y,s,rot,col){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.strokeStyle=col;c.lineWidth=.17;c.lineCap='butt';c.beginPath();c.moveTo(0,.5);c.lineTo(0,-.36);c.moveTo(-.34,-.05);c.lineTo(0,-.42);c.lineTo(.34,-.05);c.stroke();c.restore();}
