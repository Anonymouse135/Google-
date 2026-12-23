import {Geo} from '../geo.js';import * as X from '../tex.js';import {Stage,look} from '../stage.js';import {postes,sillas,carrito,pantalla,avion,flecha} from '../kit.js';
import {CAST,passenger} from '../cast.js';import {reparto} from './eldorado_act.js';import {correa} from '../perro.js';import {INK} from '../chars.js';import {walk,basePose,FACE,ss,mix,clamp} from '../chars.js';
const {sin,cos,PI,abs,max,min}=Math;
const roofY=(x,z)=>9.0+6.2*sin(PI*clamp((z+36)/54))+.9*cos(x*.075+.6);
function build(){const G=new Geo(9),r=X.rng(4);
  const T=X.tiles(3,4,{v:.07,a:.14,b:.07,g:2,gk:.8}),conc=X.grain(5,.78,1.05,5,6,1,.2),pan=X.grain(9,.93,1.03,8,4),br=X.grain(11,.86,1.08,2,6,40,.15),wood=X.grain(21,.55,1.1,3,6,14,.1);
  const cn=X.normal(512,X.noise(512,14,8,6),1.1);
  G.mat('piso',{color:[.62,.55,.46],map:T.map,nrm:T.nrm,bump:.22,uv:[1/4.8,1/4.8],rough:.20,refl:1,f0:[.05,.05,.05],reflK:1.0,specK:1.15});
  G.mat('techo',{color:[.80,.80,.78],map:pan,uv:[.2,.2],rough:.55});G.mat('acero_b',{color:[.78,.79,.80],rough:.4,f0:[.06,.06,.06]});
  G.mat('concreto',{color:[.58,.56,.53],map:conc,nrm:cn,bump:.5,uv:[.35,.35],rough:.6});
  G.mat('acero',{color:[.55,.56,.58],metal:1,rough:.32,map:br,uv:[1,1],bake:[.4,.4,.42]});G.mat('cromo',{color:[.75,.76,.78],metal:1,rough:.14,bake:[.5,.5,.5]});
  G.mat('marco',{color:[.10,.105,.115],rough:.38,f0:[.08,.08,.08]});G.mat('negro',{color:[.022,.022,.025],rough:.42});G.mat('muro_n',{color:[.030,.031,.035],rough:.35,map:pan,uv:[.5,.5]});G.mat('cinta',{color:[.02,.02,.024],rough:.7});
  G.mat('cuero',{color:[.028,.028,.033],rough:.36,nrm:cn,bump:.25,uv:[4,4],f0:[.05,.05,.05]});G.mat('blanco',{color:[.80,.80,.79],rough:.28});G.mat('gris',{color:[.24,.25,.27],rough:.5});G.mat('madera',{color:[.46,.29,.16],map:wood,uv:[.7,.35],rough:.45});
  G.mat('vidrio',{color:[.5,.6,.62],glass:1,alpha:.03,rough:.03,nocast:1,f0:[.05,.05,.05],specK:.55});G.mat('vidrio_b',{color:[.6,.75,.75],glass:1,alpha:.12,rough:.05,nocast:1});
  G.mat('luz',{color:[0,0,0],em:[7.4,7.3,7.2],emi:[6.6,6.5,6.3]});G.mat('luzc',{color:[0,0,0],em:[5,3.4,1.9],emi:[6,4.2,2.4]});G.mat('claraboya',{color:[0,0,0],em:[.55,.62,.95],emi:[.62,.66,.98]});
  G.mat('asfalto',{color:[.09,.09,.10],map:conc,uv:[.2,.2],rough:.8});G.mat('anden',{color:[.40,.39,.37],map:conc,uv:[.3,.3],rough:.8});
  // cielo de atardecer pintado
  const cielo=pantalla(2048,1024,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h*.80);for(const[a,b]of[[0,'#232f5c'],[.35,'#4a4d86'],[.58,'#9a6690'],[.76,'#e08468'],[.90,'#f9b46a'],[1,'#ffd890']])g.addColorStop(a,b);c.fillStyle=g;c.fillRect(0,0,w,h);const q=X.rng(9);
    for(let i=0;i<110;i++){const y=h*(.16+.52*q()),x=q()*w,L=120+q()*420;c.fillStyle=`rgba(${y>h*.45?'255,170,120':'205,130,150'},${.04+q()*.08})`;for(let k=0;k<7;k++){c.beginPath();c.ellipse(x+(q()-.5)*L,y+(q()-.5)*16,L*(.2+q()*.4),3+q()*9,0,0,7);c.fill();}}
    for(const[b,a,col,s]of[[.745,.055,'#6d5474',3],[.79,.05,'#4a3b57',7]]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=6)c.lineTo(x,h*(b-a*(.5+.5*sin(x*.0043+s)+.22*sin(x*.013+s*2)+.07*sin(x*.05+s))));c.lineTo(w,h);c.fill();}
    for(let i=0;i<150;i++){const x=q()*w,bw=8+q()*34,bh=10+q()*62*(q()<.2?1.6:1);c.fillStyle=['#2d2638','#352b3b','#3c2f3a'][q()*3|0];c.fillRect(x,h*.80-bh,bw,bh+h*.2);for(let k=0;k<bw*bh/52;k++){c.fillStyle=q()<.7?'rgba(255,214,140,.95)':'rgba(255,240,215,.9)';if(q()<.62)c.fillRect(x+q()*(bw-2),h*.80-bh+q()*bh,2,2.2);}}
    c.fillStyle='#231f29';c.fillRect(0,h*.80,w,h*.2);});
  G.mat('cielo',{color:[0,0,0],map:cielo,emi:[1.30,1.12,1.18],nocast:1,nofog:1});
  G.quad([-130,-22,-95],[130,-22,-95],[130,74,-95],[-130,74,-95],'cielo',{fit:1,cast:false});G.P[G.P.length-1].d=0;
  // piso, exterior
  G.quad([-52,0,15],[52,0,15],[52,0,-30],[-52,0,-30],'piso',{n:24,m:12,d:.95});
  G.quad([-70,-.02,-30],[70,-.02,-30],[70,-.02,-37],[-70,-.02,-37],'anden',{d:.12});G.quad([-90,-.16,-37],[90,-.16,-37],[90,-.16,-95],[-90,-.16,-95],'asfalto',{d:.05});
  // cubierta curva con costillas y líneas de luz
  G.patch((u,v)=>{const x=mix(-55,55,u),z=mix(17,-44,v);return[x,roofY(x,z)+.35,z];},34,30,'techo',{d:.25,flip:true});
  for(let i=0;i<23;i++){const x=-55+i*5,w=i%3===1?.30:.12,dp=i%3===1?.9:.35;for(const s of[-1,1])G.patch((u,v)=>{const z=mix(15,-44,u);return[x+s*w/2,roofY(x,z)+.3-dp*v,z,s,0,0];},26,2,'acero_b',{d:.16});G.patch((u,v)=>{const z=mix(15,-44,u);return[x-w/2+w*v,roofY(x,z)+.3-dp,z,0,-1,0];},26,2,'acero_b',{d:.2});}
  for(let i=0;i<11;i++){const x=-52.5+i*10+2.5;for(const[a,b]of[[8,-1.5],[-4,-13.5],[-16,-25.5]]){G.patch((u,v)=>{const z=mix(a,b,u);return[x-.13+.26*v,roofY(x,z)-.42,z,0,-1,0];},8,2,'luz');for(const s of[-1,1])G.patch((u,v)=>{const z=mix(a,b,u);return[x+s*.17,roofY(x,z)-.45+.2*v,z,s,0,0];},8,2,'marco',{d:.3});}}
  for(let i=0;i<10;i++){const x=-47.5+i*10;G.patch((u,v)=>{const X0=x-2+4*u,z=-10.5+3.4*v;return[X0,roofY(X0,z)+.30,z,0,-1,0];},3,3,'claraboya');}
  // columnas
  for(let k=0;k<7;k++)for(const z of[1.05,-24.5]){const x=-46+15*k,R=z>0?.33:.5;G.cyl(x,.22,z,R,6.6,'concreto',{seg:28,vs:8,cap:false,d:1.6});G.cyl(x,0,z,R+.035,.22,'acero',{seg:28,d:1});G.cyl(x,6.8,z,R+.05,.12,'acero_b',{seg:28,d:1});
    for(const[dx,dz]of[[-3.2,-2.6],[3.2,-2.6],[-3.2,2.6],[3.2,2.6]]){const a=x+dx,b=z+dz;G.rod([x+dx*.05,6.9,z+dz*.05],[a,roofY(a,b)+.1,b],.11,'acero_b',{seg:10,d:.5});}}
  // fachada de vidrio
  for(let i=0;i<=40;i++){const x=-50+i*2.5,h=roofY(x,-30)+.3;G.box(x,0,-30,i%2?.07:.14,h,i%2?.14:.34,'marco',{d:.35});}
  for(const y of[.05,2.6,5.1,7.6]){G.box(0,y,-30,101,.09,.16,'marco',{bottom:1,d:.25});}G.quad([-50,0,-29.96],[50,0,-29.96],[50,11.5,-29.96],[-50,11.5,-29.96],'vidrio',{d:0,cast:false});
  // carros y taxis afuera (genéricos)
  const col=[[.75,.48,.03],[.7,.7,.7],[.08,.08,.09],[.75,.48,.03],[.35,.05,.05],[.75,.48,.03],[.5,.52,.55]];col.forEach((c,i)=>G.mat('auto'+i,{color:c,rough:.2,f0:[.06,.06,.06]}));G.mat('faro',{color:[0,0,0],emi:[14,12,9]});G.mat('stop',{color:[0,0,0],emi:[9,.6,.3]});G.mat('ventana',{color:[.02,.02,.025],rough:.08});
  for(let i=0;i<13;i++){const x=-44+i*7.1+r()*2,z=-39.5-(i%2)*4,c='auto'+(i*3%7);G.rbox(x,.12,z,4.1,.72,1.7,.22,c,{k:2,d:.3});G.rbox(x-.1,.75,z,2.3,.66,1.5,.24,'ventana',{k:2,d:.3});G.rbox(x-.1,1.30,z,1.9,.10,1.4,.05,c,{k:2,d:.3});const s=i%2?-1:1;for(const q of[-.55,.55]){G.box(x+s*2.03,.55,z+q,.05,.14,.32,'faro');G.box(x-s*2.03,.6,z+q,.05,.12,.3,'stop');}}
  for(let i=0;i<8;i++){const x=-49+i*14;G.cyl(x,0,-48,.08,8,'marco',{seg:8,d:.2});G.box(x,8,-47.6,.3,.08,1,'faro');}
  // muro negro de Migración (extremo derecho)
  G.box(47,0,-13,.4,7.4,33,'muro_n',{d:.6});const mig=pantalla(2048,256,(c,w,h)=>{c.fillStyle='#08080a';c.fillRect(0,0,w,h);c.fillStyle='#f5f3ee';c.font='600 150px Arial, Liberation Sans, sans-serif';c.textAlign='center';c.textBaseline='middle';c.letterSpacing='14px';c.fillText('MIGRACIÓN',w/2,h/2+6);});
  G.mat('t_mig',{color:[0,0,0],map:mig,em:[.25,.25,.24],emi:[2.6,2.55,2.45]});G.quad([46.78,4.6,-20],[46.78,4.6,-6],[46.78,6.35,-6],[46.78,6.35,-20],'t_mig',{fit:1,flip:false});
  for(let i=0;i<5;i++){const z=-25+i*6;G.box(46.76,0,z,.08,3,4.4,'marco');G.quad([46.70,.1,z-2],[46.70,.1,z+2],[46.70,2.85,z+2],[46.70,2.85,z-2],'luzc');}
  // módulos de check-in
  const icon=(k)=>pantalla(512,256,(c,w,h)=>{const bg=['#12304f','#10131a','#3a0d12','#0f3a3a'][k];c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(0,0,w,46);avion(c,120,h/2+20,130,-.5,'#fff');c.fillStyle='#fff';for(let i=0;i<4;i++){c.globalAlpha=i?.65:1;c.fillRect(236,78+i*38,[210,160,190,120][(i+k)%4],i?13:20);}c.globalAlpha=1;c.fillStyle='#ffc62b';c.fillRect(236,214,60,12);});
  for(let k=0;k<4;k++)G.mat('pan'+k,{color:[0,0,0],map:icon(k),em:[.5,.55,.65],emi:[2.1,2.1,2.1]});
  const num=n=>pantalla(256,256,(c,w,h)=>{c.fillStyle='#f7c51e';c.fillRect(0,0,w,h);c.fillStyle='#16130c';c.font='700 190px Arial, Liberation Sans, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,w/2,h/2+12);});for(const n of[1,2,3,4])G.mat('num'+n,{color:[0,0,0],map:num(n),em:[1.0,.75,.15],emi:[1.7,1.6,1.35]});
  G.mat('balda',{color:[0,0,0],em:[3.2,2.9,2.4],emi:[4,3.7,3.1]});G.mat('banda_m',{color:[.03,.03,.033],rough:.6});
  let idx=0;for(const cx of[-31,-10.4,10.4,31]){const n=8,w=1.95;for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*w;
      G.box(x-.32,.0,-11,1.15,.12,.62,'negro');G.box(x-.32,.12,-11,1.18,.90,.66,'blanco',{d:1.3});G.box(x-.32,.40,-10.66,1.0,.34,.02,'madera');G.box(x-.32,1.02,-11.02,1.26,.05,.76,'gris',{bottom:1,d:1.2});G.box(x-.32,.13,-10.655,1.1,.03,.02,'balda');
      G.box(x-.55,1.07,-11.1,.05,.22,.05,'negro');G.rbox(x-.55,1.24,-11.08,.44,.30,.04,.015,'negro',{k:1});
      G.box(x+.62,.0,-11,.62,.34,1.5,'acero',{d:.8});G.box(x+.62,.34,-11,.56,.02,1.46,'banda_m');for(const s of[-1,1])G.box(x+.62+s*.31,.0,-11,.03,.52,1.5,'acero');
      G.rbox(x,2.72,-11.6,1.55,.80,.07,.02,'negro',{k:1});G.quad([x-.72,2.77,-11.555],[x+.72,2.77,-11.555],[x+.72,3.47,-11.555],[x-.72,3.47,-11.555],'pan'+((idx+(i>>1))%4),{fit:1});}
    const W=n*w;G.box(cx,0,-13.4,W+.6,3.9,.22,'gris',{d:.9});G.box(cx,.4,-13.27,W+.4,2.0,.03,'madera',{d:.9});G.box(cx,2.46,-13.24,W+.4,.05,.06,'balda',{bottom:1});G.box(cx,3.62,-12.5,W+.7,.24,2.1,'blanco',{bottom:1,d:1});G.box(cx,3.60,-12.3,W-.4,.03,.10,'luz',{bottom:1,skip:'fblrt'});
    G.box(cx,.0,-12.9,W,.42,.7,'acero',{d:.6});G.box(cx,.42,-12.9,W,.02,.62,'banda_m');
    idx++;const px=cx-W/2-.75;G.box(px,0,-11,.12,4.6,.12,'marco');G.rbox(px,3.5,-11,.95,.95,.24,.04,'marco',{k:2});G.quad([px-.43,3.54,-10.875],[px+.43,3.54,-10.875],[px+.43,4.40,-10.875],[px-.43,4.40,-10.875],'num'+idx,{fit:1});}
  // tablero de vuelos (sin destinos inventados: barras)
  const tab=pantalla(1536,768,(c,w,h)=>{c.fillStyle='#0a0d13';c.fillRect(0,0,w,h);c.fillStyle='#f7c51e';c.fillRect(0,0,w,92);avion(c,80,46,84,-.6,'#16130c');flecha(c,170,46,58,0,'#16130c');const q=X.rng(77);for(let i=0;i<11;i++){const y=118+i*58;c.fillStyle=i%2?'#111723':'#0c1019';c.fillRect(0,y-8,w,54);let x=40;for(const[ww,cl]of[[90,'#e9edf4'],[260+q()*200,'#e9edf4'],[80,'#f7c51e']]){c.fillStyle=cl;c.globalAlpha=.86;for(let a=0;a<ww;a+=22)c.fillRect(x+a,y+4,14,26);c.globalAlpha=1;x+=ww===90?160:520;}c.fillStyle=q()<.7?'#39c06a':'#e8a13a';c.fillRect(1120,y+4,300*(.4+q()*.5),26);}});
  G.mat('tablero',{color:[0,0,0],map:tab,em:[.4,.4,.42],emi:[1.9,1.9,1.95]});for(const x of[0]){G.box(x,4.55,-9.6,5.0,2.55,.2,'marco',{bottom:1});G.quad([x-2.42,4.62,-9.49],[x+2.42,4.62,-9.49],[x+2.42,7.03,-9.49],[x-2.42,7.03,-9.49],'tablero',{fit:1});for(const s of[-1,1])G.rod([x+s*2.1,7.1,-9.6],[x+s*2.1,14.4,-9.6],.03,'acero_b');}
  // filas con cinta
  for(const cx of[-10.4,10.4]){for(const z of[-8.8,-7.4,-6.0]){const p=[];for(let i=0;i<=5;i++)p.push([cx-6+i*2.3,z]);postes(G,p);}}
  postes(G,[[1.1,-1.7],[2.9,-1.7],[4.7,-1.7],[6.5,-1.7]]);postes(G,[[-7.6,2.5],[-5.7,2.5],[-3.8,2.5]]);postes(G,[[4.9,2.25],[6.7,2.25],[8.5,2.25]]);
  sillas(G,-6.4,-2.6,0,4);sillas(G,-6.4,-3.35,PI,4);sillas(G,12,3.4,-.0,4);
  G.mat('m1',{color:[.45,.06,.08],rough:.4});G.mat('m2',{color:[.07,.16,.32],rough:.35});G.mat('m3',{color:[.20,.21,.23],rough:.5});G.mat('m4',{color:[.10,.32,.30],rough:.4});
  carrito(G,2.75,2.55,-1.25,[['m2',.50,.27,.76],['m1',.46,.24,.68],['m3',.42,.20,.56]]);carrito(G,-13.4,-4.4,.7,[['m4',.5,.28,.74],['m3',.44,.24,.6]]);
  // árbol de Navidad
  G.mat('pino',{color:[.035,.115,.05],map:X.grain(31,.35,1.5,40,4),uv:[1.4,1.4],nrm:X.normal(512,X.noise(512,50,3,3),3),bump:1.4,rough:.8});G.mat('foquito',{color:[0,0,0],emi:[13,8.6,3.6]});G.mat('foco_r',{color:[.55,.02,.03],rough:.12,f0:[.1,.1,.1]});G.mat('foco_d',{color:[.85,.58,.18],metal:1,rough:.2,bake:[.6,.4,.12]});
  const tx=6.2,tz=-4.6;G.at(tx,0,tz,0,()=>{G.cyl(0,0,0,.55,.45,'m1',{seg:20});G.cyl(0,.4,0,.12,.6,'madera',{seg:10});const N=8;for(let k=0;k<N;k++){const y=.75+k*.60,R=1.75*(1-k/(N+.6)),R2=R*.42;G.patch((u,v)=>{const a=-u*PI*2,j=1+.10*sin(a*17+k*2)+.05*sin(a*41+k),q=mix(R*j,R2,v);return[cos(a)*q,y+v*.85-(1-v)*.10*sin(a*17+k),sin(a)*q];},69,4,'pino',{d:.7});}
    for(let i=0;i<120;i++){const h=r(),a=i*2.4,y=.85+h*4.6,R=1.72*(1-h*.93)+.03;(i%4===0?G.rbox(cos(a)*R,y-.06,sin(a)*R,.15,.15,.15,.074,i%8?'foco_r':'foco_d',{k:2,d:.6}):G.box(cos(a)*R,y,sin(a)*R,.04,.04,.04,'foquito',{bottom:1}));}
    G.at(0,5.85,0,.78,()=>G.box(0,0,0,.26,.26,.05,'foquito',{bottom:1}),0,.785);G.rbox(-1.2,0,1.2,.6,.42,.5,.02,'foco_r',{k:1,ry:.3});G.rbox(-.4,0,1.55,.42,.32,.42,.02,'foco_d',{k:1,ry:-.2});G.rbox(.8,0,1.35,.55,.5,.45,.02,'m4',{k:1,ry:.5});});
  // señal amarilla colgante con pictogramas
  const sg=pantalla(1536,192,(c,w,h)=>{c.fillStyle='#17181b';c.fillRect(0,0,w,h);c.fillStyle='#f7c51e';c.fillRect(0,0,h*2.1,h);flecha(c,h*.55,h/2,h*.62,-PI/2,'#15120b');avion(c,h*1.45,h/2,h*.9,-.7,'#15120b');c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=11;const m=(x)=>{c.beginPath();c.roundRect(x-34,h/2-38,68,88,10);c.stroke();c.beginPath();c.roundRect(x-15,h/2-62,30,24,5);c.stroke();};m(h*3.0);c.beginPath();c.arc(h*4.4,h*.27,17,0,7);c.fill();c.fillRect(h*4.4-19,h*.40,38,h*.46);c.beginPath();c.arc(h*5.2,h*.27,17,0,7);c.fill();c.beginPath();c.moveTo(h*5.2,h*.36);c.lineTo(h*5.2+34,h*.72);c.lineTo(h*5.2-34,h*.72);c.fill();c.fillRect(h*5.2-13,h*.7,26,h*.17);flecha(c,h*6.9,h/2,h*.58,PI/2,'#fff');});
  G.mat('senal',{color:[0,0,0],map:sg,em:[.5,.42,.15],emi:[1.7,1.65,1.45]});for(const[x,z]of[[-15,-2.6],[17,-2.6]]){G.box(x,3.75,z,5.2,.66,.18,'negro',{bottom:1});G.quad([x-2.56,3.77,z+.095],[x+2.56,3.77,z+.095],[x+2.56,4.39,z+.095],[x-2.56,4.39,z+.095],'senal',{fit:1});for(const s of[-1,1])G.rod([x+s*2.2,4.4,z],[x+s*2.2,14,z],.02,'acero_b');}
  // laterales y muro detrás de cámara
  G.quad([-52,0,-30],[-52,0,15],[-52,13,15],[-52,13,-30],'gris',{d:.2});for(const q of[1,-1])G.patch((u,v)=>{const z=mix(17,-44,u);return[q*54,mix(0,roofY(q*54,z)+.6,v),z,-q,0,0];},20,2,'blanco',{d:.25});for(const a of[1.4,2.6,3.8])G.point([Math.cos(a)*2.3+6.2,2.2,Math.sin(a)*2.3-4.6],[1.1,.72,.32],.1);
  G.quad([52,0,15],[-52,0,15],[-52,12,15],[52,12,15],'techo',{d:.2});
  for(let i=0;i<12;i++)G.quad([-48+i*8+2.6,1,14.9],[-48+i*8-2.6,1,14.9],[-48+i*8-2.6,3.4,14.9],[-48+i*8+2.6,3.4,14.9],'luzc');
  G.sky={z:[.13,.16,.30],h:[.80,.52,.46],g:[.05,.04,.04],d:[-.50,.20,-.84],c:[8.5,4.6,2.5]};G.probeGrid(-30,30,-14,8,1,1.15);return S.G=G,S;}
// la caja va entre las dos manos y tapa media cara; la maleta pesada sigue a las manos hasta la banda
function regaloGrande(pen,P,yaw){const c=pen.c,a=yaw*PI/180,f=.40,x=sin(a)*f,y=1.13+P.aL.t[1]+.20+P.hipU;const w=.21*(abs(cos(a))+.75*abs(sin(a)));pen.poly([[x-w,y-.16],[x+w,y-.16],[x+w,y+.17],[x-w,y+.17]]);pen.fs('#2f7a48');c.fillStyle='#f4d35e';c.fillRect(x-.02,y-.16,.04,.33);c.fillRect(x-w,y-.01,w*2,.032);pen.ell(x-.045,y+.195,.045,.024,'#f4d35e',INK,.7,.4);pen.ell(x+.045,y+.195,.045,.024,'#f4d35e',INK,.7,-.4);for(const s of[-1,1])pen.circ(x+s*(w-.01),y-.09,.031,'#d8a47f');}
function maletaPesada(pen,P,yaw,t){const a=yaw*PI/180;const h=[P.aL.t[0]+.08,1.28+P.aL.t[1]-.10];const k=ss(2.45,2.75,t),x=sin(a)*(.42+.25*k),y=mix(max(.02,h[1]-.56+P.hipU-sin(P.lean*PI/180)*.05),.40,k);const c=pen.c,w=.24;if(abs(yaw)>90&&k>.5)return;pen.poly([[x-w,y],[x+w,y],[x+w,y+.44],[x-w,y+.44]]);pen.fs('#6d3b6b');for(const q of[.12,.22,.32])pen.line([[x-w*.8,y+q],[x+w*.8,y+q]],.6,'#45243f');}
/* ---------- actuación ---------- */
const S={build,reparto,acto(p){const A=this.AC||(this.AC={});return A[p]||(A[p]=reparto(p));},setup(E){this.st=new Stage(E,{shadow:[.42,.80],sk:.46,ck:.85,gain:1.42,min:.16,tint:[.98,1,1.03]});this.st.pg=this.G.pg;E.U.uFog.value.set(.60,.50,.50);E.U.uFogP.value.set(.0042,10,.8);E.U.uOcc.value=2.2;E.U.uLmK.value=1.0;
    E.env([0,3.2,-3],[-52,0,-30],[52,13,15]);E.reflOn=true;const f=E.mFin.uniforms;f.ex.value=1.18;f.bk.value=.055;f.lift.value.set(.012,.010,.022);f.gain.value.set(.985,1,1.045);f.con.value=.30;f.sat.value=1.1;E.bloomTh=1.5;
    this.def=[...Array(60)].map((_,i)=>passenger(i+1));},
  crowd(E,t){const s=this.st,D=this.def;
    // caminantes: [semilla,x0,z,vel,dir,maleta]
    const W=[[3,9.5,-3.2,1.25,-1,1],[4,-9,-4.6,1.15,1,0],[8,14,-5.2,1.35,-1,1],[10,-26,-1.6,1.3,1,0],[13,-2.5,-14.8+9.4,1.1,1,1],[21,22,-3.9,1.2,-1,0],[24,-24,-4.0,1.3,1,1],[27,5.2,-4.0,.95,-1,0],[33,19,-.2,1.2,-1,1]];
    for(const[k,x0,z,v,d,b]of W){const x=x0+d*v*t,def=D[k],P=walk(def,v*t+k*.37,b?'maleta':'normal',{k:.96+(k%5)*.03});P.head=8*sin(t*.7+k);if(P.bag){P.bag.c=['#5f6b7a','#8a3440','#2f3136','#4c6b58'][k%4];P.bag.c2='#26262a';}else if(k%2)P.aR={t:[.24,-.20,.02]},P.nod=-12;s.actor('w'+k,def,P,x,z,d*90,{box:[-1.25,1.25,-.28,2.2]});}
    // fila del mostrador: cada quien con su propio ritmo
    const Q=[[1,-14.6,-8.1],[5,-12.7,-8.1],[7,-10.9,-8.15],[9,-8.8,-8.05],[12,-7.0,-6.7],[14,-9.2,-6.7],[16,-11.8,-6.75],[18,7.2,-8.1],[20,9.0,-8.1],[22,10.9,-8.1],[25,12.8,-8.1],[28,14.2,-6.7],[30,11.9,-6.7],[35,-13.6,-9.7],[37,-9.7,-9.75],[39,-5.8,-9.7],[41,6.0,-9.7],[43,13.8,-9.7],[45,9.9,-9.75]];
    Q.forEach(([k,x,z],i)=>{const def=D[k],P=basePose(),w=sin(t*(.5+.07*(i%5))+i*1.7);P.hipS=.022*w;P.tilt=2.5*w;P.lean=2;P.head=(i%3-1)*28+14*sin(t*(.33+.05*(i%4))+i*2.1);P.face={...FACE,smile:(i%5)*.2-.25,blink:((t*.31+i*.37)%1)<.035?1:0};if(i%4===1){P.aR={t:[.25,-.17,.03]};P.nod=-16;}if(i%4===2)P.aL={t:[.17,-.20,-.13]},P.aR={t:[.19,-.25,.12]};s.actor('q'+k,def,P,x,z,z<-9?180+(i%2?14:-12):(i%2?90:-70),{});if(i%3===0){const q=basePose();}});
    // sentados
    [[47,-7.24],[50,-5.56]].forEach(([k,x],i)=>{const def=D[k],P=basePose();P.sit=1;P.hipU=-(def.leg+.07)+.53;P.hipF=-.12;P.L={f:.34,u:0,p:0};P.R={f:.36,u:0,p:0};P.lean=-4;P.nod=-14+3*sin(t*.8+i);P.head=i?12*sin(t*.6):0;P.aR={t:[.26,-.24,.06]};P.aL={t:[.24,-.27,-.05]};s.actor('s'+k,def,P,x,-2.5,i?10:-8,{shadow:.5});});
    // agentes del mostrador
    [-15.3,-11.4,-7.5,-3.6,5.5,9.4,13.3,17.2].forEach((x,i)=>{const def=i%3===1?{...CAST.mostrador,hair:D[7+i].hair}:CAST.mostrador,P=basePose();P.aL={t:[.30,-.16+.012*sin(t*9+i*2),-.05]};P.aR={t:[.30,-.16+.012*sin(t*8+i),.05]};P.nod=-7+4*sin(t*.9+i);P.head=12*sin(t*.5+i*1.9);P.face={...FACE,smile:.7,blink:((t*.27+i*.21)%1)<.035?1:0};s.actor('m'+i,def,P,x-.3,-11.85,(i%2?6:-6),{shadow:0});});},
  update(E,t,shot){const s=this.st,cam=E.cam;s.begin();const v=1.13;
    if(shot==='b'){ // la inmensidad: él, pequeño, de espaldas
      const u=t*.12;look(cam,[-18.2+u*2.2,1.62+u*.35,8.0-u*.8],[-1+u*2,3.15,-10],46);E.focus=7;E.ap=46;E.maxFar=3.6;
      const d=v*t+.42,P=walk(CAST.yo,d,'maleta');P.head=-18;P.nod=9;P.face={...FACE,smile:.1,open:.25,mw:8};const h=128;s.actor('yo',CAST.yo,P,-13.9+Math.sin(h*PI/180)*v*t,3.6+Math.cos(h*PI/180)*v*t,h,{box:[-1.35,1.35,-.3,2.0]});this.crowd(E,t+1.6);}
    else{const A=this.acto(shot),yo=A.yo.pos(t);
      // la cámara lo acompaña como un operador: llega un poco tarde, respira y se acerca cuando se asusta
      let cx=0,W=0;for(let i=0;i<=16;i++){const q=i/16,w=Math.exp(-q*2.2);cx+=w*A.yo.pos(t-.75*q+.10)[0];W+=w;}cx/=W;const push=ss(1.5,3.2,t)*(1-ss(3.9,5.6,t));look(cam,[cx+.62+.02*sin(t*.9),1.40+.02*sin(t*.63+1)+.05*push,6.15-.55*push],[cx+.34,1.36+.09*push,0],32.5,.0035*sin(t*.8));E.focus=6.15-.55*push;E.ap=48;E.maxFar=5.2;E.maxNear=13;
      for(const k in A){const o={};if(k==='regalo')o.draw=(pen,P,y)=>regaloGrande(pen,P,y);if(k==='pesa')o.draw=(pen,P,y)=>maletaPesada(pen,P,y,t);A[k].put(s,k,t,o);}A.perro.put(s,'perro',t);correa(s,'correa',A.papa,A.perro,t,{largo:1.5});}
    s.end();},
};
export default S;
