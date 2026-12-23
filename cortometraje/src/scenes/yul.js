import {Geo} from '../geo.js';import * as X from '../tex.js';import {Stage,look} from '../stage.js';import {postes,sillas,pantalla,flecha} from '../kit.js';
import {ss,mix,clamp} from '../chars.js';import {reparto} from './yul_act.js';
const {sin,cos,PI,abs,max,min,exp}=Math;
function build(){const G=new Geo(13),T=X.tiles(14,2,{v:.03,a:.10,b:.16,g:1.2,gk:.86}),wood=X.grain(22,.62,1.12,3,6,14,.1),br=X.grain(11,.86,1.08,2,6,40,.15),pan=X.grain(9,.95,1.03,8,4),cn=X.normal(512,X.noise(512,14,8,6),1);
  G.mat('piso',{color:[.56,.57,.58],map:T.map,nrm:T.nrm,bump:.16,uv:[1/4,1/4],rough:.17,refl:1,f0:[.05,.05,.05],specK:1.15});
  G.mat('techo',{color:[.86,.87,.88],map:pan,uv:[.3,.3],rough:.6});G.mat('blanco',{color:[.80,.81,.82],rough:.3});G.mat('gris',{color:[.22,.235,.26],rough:.45});G.mat('gris_c',{color:[.50,.52,.55],rough:.4});
  G.mat('madera',{color:[.50,.31,.17],map:wood,uv:[.8,.35],rough:.42});G.mat('negro',{color:[.022,.023,.027],rough:.38});G.mat('cinta',{color:[.03,.07,.20],rough:.7});G.mat('cromo',{color:[.75,.76,.78],metal:1,rough:.14,bake:[.5,.5,.5]});
  G.mat('acero',{color:[.56,.57,.60],metal:1,rough:.3,map:br,bake:[.42,.42,.44]});G.mat('cuero',{color:[.028,.028,.034],rough:.36,nrm:cn,bump:.25,uv:[4,4]});G.mat('marco',{color:[.07,.075,.085],rough:.35});
  G.mat('vidrio',{color:[.55,.7,.75],glass:1,alpha:.05,rough:.03,nocast:1,f0:[.05,.05,.05],specK:1.2});G.mat('luz',{color:[0,0,0],em:[15,15.8,17],emi:[6.2,6.6,7.0]});G.mat('luzs',{color:[0,0,0],em:[9,9.5,10.2],emi:[3.3,3.5,3.8]});G.mat('balda',{color:[0,0,0],em:[1.0,2.1,4.6],emi:[1.2,2.4,5.0]});
  G.mat('noche',{color:[0,0,0],emi:[.02,.03,.06],em:[.01,.015,.03]});
  G.quad([-20,0,9],[20,0,9],[20,0,-24],[-20,0,-24],'piso',{n:20,m:16,d:1});
  // techo facetado blanco con rendijas de luz
  const C=4.4,tri=(a,b,c,m,d=.6)=>G.patch((u,v)=>[0,1,2].map(k=>mix(mix(a[k],b[k],u),c[k],v)),2,2,m,{d});const H=(i,j)=>4.9+.75*(((i*7+j*13)%3)-1)*.5;
  for(let i=-5;i<5;i++)for(let j=-6;j<3;j++){const x=i*C,z=j*C,P=[[x,H(i,j),z],[x+C,H(i+1,j),z],[x+C,H(i+1,j+1),z+C],[x,H(i,j+1),z+C]],ap=[x+C*(.5+.14*(((i+j)%2)?1:-1)),6.5,z+C*.5];
    for(let k=0;k<4;k++){const a=P[k],b=P[(k+1)%4];if((k+i+j+40)%2===0){const L=(p,q,t)=>p.map((v,n)=>mix(v,q[n],t)),m=L(a,b,.5),a1=L(a,ap,.62),b1=L(b,ap,.62),q=L(m,ap,.34);G.patch((u,v)=>{const l=L(a,ap,v),r=L(b,ap,v);return L(l,r,u);},2,2,'techo',{d:.6});const n=.02,dn=p=>[p[0],p[1]-n,p[2]];tri(dn(L(q,a1,.30)),dn(L(q,b1,.30)),dn(L(m,ap,.80)),'luz');}
      else tri(a,b,ap,'techo');}}
  // muros: madera con listones y franja de vidrio
  G.quad([-20,0,-24],[20,0,-24],[20,6.6,-24],[-20,6.6,-24],'gris_c',{d:.4});G.box(0,0,-23.8,40,2.9,.2,'madera',{d:.5});for(let i=0;i<80;i++)G.box(-19.8+i*.5,0,-23.66,.06,2.9,.08,'madera',{d:.25});G.box(0,2.95,-23.7,40,.05,.12,'balda',{bottom:1});
  G.quad([-20,0,9],[-20,0,-24],[-20,6.6,-24],[-20,6.6,9],'gris_c',{d:.4});G.quad([20,0,-24],[20,0,9],[20,6.6,9],[20,6.6,-24],'gris_c',{d:.4});G.quad([20,0,9],[-20,0,9],[-20,6.6,9],[20,6.6,9],'gris_c',{d:.25});
  for(let i=0;i<7;i++){const z=-21+i*4.4;G.box(-19.9,.0,z,.1,3.1,3.6,'marco',{d:.3});G.quad([-19.83,.1,z+1.7],[-19.83,.1,z-1.7],[-19.83,3.0,z-1.7],[-19.83,3.0,z+1.7],'noche');G.box(19.9,.6,z,.1,1.9,3.0,'madera',{d:.4});}
  for(const x of[-8.6,8.8])for(const z of[-4.6,-13.4,-19.6]){G.cyl(x,.12,z,.30,5.6,'blanco',{seg:26,vs:6,cap:false,d:1.3});G.cyl(x,0,z,.33,.12,'acero',{seg:26});}
  // puestos de control
  const pc=pantalla(512,320,(c,w,h)=>{c.fillStyle='#0c2a57';c.fillRect(0,0,w,h);c.fillStyle='#dfe9f7';c.fillRect(24,24,150,190);c.fillStyle='#0c2a57';c.beginPath();c.arc(99,95,38,0,7);c.fill();c.beginPath();c.ellipse(99,205,62,56,0,PI,0);c.fill();c.fillStyle='#9cc0f0';for(let i=0;i<6;i++)c.fillRect(200,34+i*36,[260,190,230,120,250,170][i],15);});G.mat('pc',{color:[0,0,0],map:pc,em:[.35,.5,.9],emi:[1.7,1.8,2.1]});
  G.mat('verde',{color:[0,0,0],em:[.3,2,.7],emi:[.5,5,1.4]});G.mat('rojo_l',{color:[0,0,0],em:[2.2,.2,.15],emi:[5,.5,.35]});
  const num=n=>pantalla(256,256,(c,w,h)=>{c.fillStyle='#0b3f8f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='700 180px Arial, Liberation Sans, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,w/2,h/2+12);});for(const n of[1,2,3,4,5])G.mat('n'+n,{color:[0,0,0],map:num(n),em:[.12,.2,.45],emi:[1.7,1.7,1.8]});
  const puesto=(z,n,ab)=>G.at(.55,0,z,0,()=>{G.box(0,.08,0,.72,.94,2.3,'madera',{d:1.7});G.box(0,0,0,.62,.08,2.2,'negro');G.box(-.02,1.02,0,.92,.05,2.46,'negro',{bottom:1,d:1.6});G.box(-.375,.60,0,.02,.05,2.2,'balda',{bottom:1});G.box(-.37,.12,0,.02,.42,2.1,'gris',{d:1});
      G.box(-.30,1.07,-.62,.02,.62,1.05,'vidrio',{d:0});for(const q of[-1.14,-.10])G.box(-.30,1.07,q,.03,.64,.03,'acero');G.box(-.30,1.70,-.62,.035,.02,1.08,'acero',{bottom:1});
      G.at(.16,1.07,-.52,PI/2+.35,()=>{G.box(0,0,0,.20,.015,.16,'negro',{bottom:1});G.box(0,0,0,.04,.16,.03,'negro');G.rbox(0,.13,0,.50,.31,.035,.012,'negro',{k:1});G.quad([-.235,.145,.019],[.235,.145,.019],[.235,.425,.019],[-.235,.425,.019],'pc',{fit:1});});
      G.rbox(-.16,1.07,.55,.17,.055,.21,.012,'gris',{k:1});G.box(-.16,1.125,.55,.13,.004,.16,'balda');G.rbox(.10,1.07,.35,.15,.02,.40,.006,'negro',{k:1});
      G.rod([0,1.05,1.12],[0,2.55,1.12],.022,'acero');G.rod([0,1.05,-1.12],[0,2.55,-1.12],.022,'acero');G.box(0,2.5,0,.16,.42,2.5,'marco',{bottom:1});G.quad([-.19,2.52,1.262],[.19,2.52,1.262],[.19,2.90,1.262],[-.19,2.90,1.262],'n'+n,{fit:1});G.box(-.085,2.62,.75,.02,.12,.5,ab?'verde':'rojo_l',{bottom:1});G.box(0,2.485,0,.08,.015,2.1,'luzs',{bottom:1,skip:'fblrt'});
      G.rbox(1.35,.46,.15,.46,.08,.46,.03,'cuero',{k:2});G.rbox(1.60,.52,.15,.07,.52,.42,.03,'cuero',{k:2});G.cyl(1.35,.06,.15,.03,.42,'cromo',{seg:8});G.cyl(1.35,.02,.15,.26,.05,'negro',{seg:12,r2:.05});});
  puesto(0,1,1);puesto(-4.2,2,0);puesto(-8.4,3,0);puesto(-12.6,4,0);puesto(-16.8,5,0);
  // arbolito en el mostrador
  G.mat('pino',{color:[.03,.12,.055],map:X.grain(31,.35,1.5,40,4),uv:[6,6],rough:.8});G.mat('foquito',{color:[0,0,0],emi:[12,8,3.4]});G.mat('bola',{color:[.55,.02,.03],rough:.15,f0:[.1,.1,.1]});
  G.at(.60,1.07,.93,0,()=>{G.cyl(0,0,0,.045,.05,'bola',{seg:12});for(let k=0;k<4;k++)G.cyl(0,.05+k*.062,0,.095-.02*k,.085,'pino',{seg:14,r2:.018,d:2});for(let i=0;i<18;i++){const h=i/18,a=i*2.4,R=.092*(1-h*.85);G.box(cos(a)*R,.07+h*.22,sin(a)*R,.011,.011,.011,i%3?'foquito':'bola',{bottom:1});}});
  // kioscos con pantalla genérica
  const ks=pantalla(384,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1f63c9');g.addColorStop(1,'#0a2f78');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.roundRect(w/2-60,70,120,160,14);c.fill();c.fillStyle='#1f63c9';c.beginPath();c.arc(w/2,140,32,0,7);c.fill();c.fillRect(w/2-40,190,80,12);c.fillStyle='rgba(255,255,255,.85)';c.fillRect(60,280,w-120,20);c.fillRect(100,316,w-200,14);c.fillStyle='#ffd23c';c.beginPath();c.roundRect(80,390,w-160,62,14);c.fill();});G.mat('kio',{color:[0,0,0],map:ks,em:[.35,.75,2.1],emi:[1.9,2.1,2.7]});
  const kiosco=(x,z,ry)=>G.at(x,0,z,ry,()=>{G.rbox(0,0,0,.52,.05,.46,.02,'gris',{k:1});G.rbox(0,.04,-.04,.40,1.05,.26,.05,'blanco',{k:2,d:1.4});G.at(0,1.02,.02,0,()=>{G.rbox(0,0,0,.46,.66,.09,.03,'blanco',{k:2,d:1.4});G.quad([-.185,.08,.047],[.185,.08,.047],[.185,.58,.047],[-.185,.58,.047],'kio',{fit:1});},-.28);G.box(0,.80,.10,.22,.03,.05,'balda',{bottom:1});});
  for(const z of[-7.2,-10.2,-13.2])for(let i=0;i<5;i++)kiosco(-13.6+i*1.55,z,.12);
  // letreros confirmados en fotos de YUL
  const sg=pantalla(1536,320,(c,w,h)=>{c.fillStyle='#0b3f8f';c.fillRect(0,0,w,h);flecha(c,150,h/2,190,PI/2,'#ffd23c');c.fillStyle='#fff';c.beginPath();c.roundRect(300,54,190,212,16);c.fill();c.fillStyle='#0b3f8f';c.beginPath();c.arc(372,112,25,0,7);c.fill();c.beginPath();c.roundRect(338,144,68,70,14);c.fill();c.fillRect(318,218,154,14);c.fillRect(424,150,34,46);c.fillStyle='#fff';c.textBaseline='middle';c.font='700 112px Arial, Liberation Sans, sans-serif';c.fillText('Services frontaliers',545,112,w-590);c.font='400 100px Arial, Liberation Sans, sans-serif';c.fillText('Border Services',545,224);});
  G.mat('letrero',{color:[0,0,0],map:sg,em:[.10,.2,.5],emi:[1.8,1.8,1.95]});const letr=(x,y,z,w)=>{const h=w*320/1536;G.box(x,y,z,w+.08,h+.08,.14,'marco',{bottom:1});G.quad([x-w/2,y+.04,z+.075],[x+w/2,y+.04,z+.075],[x+w/2,y+.04+h,z+.075],[x-w/2,y+.04+h,z+.075],'letrero',{fit:1});for(const s of[-1,1])G.rod([x+s*w*.4,y+h,z],[x+s*w*.4,5.6,z],.018,'acero');};
  letr(-3.7,2.72,-5.4,3.5);letr(-13,3.0,-15,3.0);
  postes(G,[[-2.9,-1.55],[-1.2,-1.55]]);postes(G,[[-7.4,-3.2],[-5.6,-3.2],[-3.8,-3.2],[-2.0,-3.2]]);postes(G,[[-6.8,-5.6],[-5.0,-5.6],[-3.2,-5.6]]);postes(G,[[-3.55,1.62],[-1.95,1.62]]);
  // caneca (para la escena del sándwich)
  G.cyl(-2.05,0,-.75,.20,.72,'acero',{seg:22,d:1.4});G.cyl(-2.05,.72,-.75,.205,.05,'negro',{seg:22,r2:.13,capMat:'negro'});
  sillas(G,5.8,-3.4,-.5,3);
  G.sky={z:[.01,.015,.03],h:[.01,.015,.03],g:[0,0,0],d:[0,1,0],c:[0,0,0]};G.probeGrid(-15,8,-15,5,1,1.15);S.G=G;return S;}
const S={build,reparto,acto(p){const A=this.AC||(this.AC={});return A[p]||(A[p]=reparto(p));},setup(E){this.st=new Stage(E,{shadow:[.10,-.32],sk:.38,ck:.85,gain:1.5,min:.10,tint:[1.03,1,.97]});this.st.pg=this.G.pg;E.U.uFog.value.set(.30,.36,.46);E.U.uFogP.value.set(.010,9,.5);E.U.uOcc.value=2.4;E.env([-1.5,2.2,-3],[-20,0,-24],[20,5.6,9]);E.reflOn=true;const f=E.mFin.uniforms;f.ex.value=1.12;f.bk.value=.06;f.lift.value.set(.004,.010,.028);f.gain.value.set(.97,1,1.05);f.con.value=.36;f.sat.value=1.1;f.vig.value=.42;E.bloomTh=1.5;this.f=f;},
  update(E,t,shot){const s=this.st,cam=E.cam;s.begin();
    const F=this.f;F.vig.value=.42;F.sat.value=1.1;F.ex.value=1.25;F.gain.value.set(.97,1,1.05);cam.near=.05;
    if(shot==='j'){F.ex.value=1.4;F.gain.value.set(.92,1,1.12);look(cam,[-9.72-.06*t,1.68,-5.42-.08*t],[-10.42,1.24,-7.0],36,.0);E.focus=1.75;E.ap=20;E.maxFar=7;E.maxNear=6;}
    else if(shot==='k'){F.gain.value.set(.80,.96,1.24);const fl=t>2.0?exp(-(t-2.0)*9):0;F.ex.value=1.45+4.5*fl;look(cam,[-9.72-.05*t,1.56,-7.72],[-10.40,1.40,-6.5],42-1.5*t,.0);E.focus=1.35;E.ap=18;E.maxFar=7;E.maxNear=9;}
    else if(shot==='n'){const x=this.acto('n').yo.pos(t-.12)[0];look(cam,[x+.95,1.12+.02*sin(t*2.1),4.05],[x+.42,1.10,.6],37,.006*sin(t*1.3));E.focus=3.35;E.ap=36;E.maxFar=5.5;E.maxNear=11;}
    else if(shot==='c'){const p=ss(0,1.35,t)**1.4;look(cam,[mix(.40,-.20,p),1.50,mix(1.62,1.0,p)],[-.95,mix(1.42,1.47,p),.32],mix(38,27,p),.03*p);E.focus=mix(1.9,1.02,p);E.ap=18;E.maxFar=8;E.maxNear=8;}
    else if(shot==='m'){const p=ss(.05,1.3,t)**1.4;look(cam,[mix(-2.15,-1.85,p),mix(1.38,1.18,p),mix(2.05,1.50,p)],[mix(-.75,-1.22,p),mix(1.28,1.04,p),.25],mix(40,21,p),-.02*p);E.focus=mix(2.1,1.38,p);E.ap=20;E.maxFar=8;E.maxNear=8;}
    else if(shot==='b'){const p=ss(0,4.6,t);F.vig.value=.72;F.sat.value=.84;F.ex.value=1.4;look(cam,[mix(-1.05,-1.55,p),mix(1.42,1.12,p),mix(2.35,1.85,p)],[mix(-1.68,-1.80,p),mix(1.22,1.02,ss(1.8,4,t)),-.85],mix(39,34,p),.0);E.focus=mix(3.2,2.65,p);E.ap=30;E.maxFar=7;E.maxNear=10;}
    else if(shot==='d'){look(cam,[.05+.06*t,1.50,3.75],[.46+.10*t,1.36,0],38,.0);E.focus=3.35;E.ap=38;E.maxFar=6;E.maxNear=12;}
    else{look(cam,[-.62+.05*sin(t*.5),1.50,4.35-.04*t],[-.13,1.40,-.4],40);E.focus=4.25;E.ap=48;E.maxFar=6.5;E.maxNear=12;}cam.updateProjectionMatrix();
    const A=this.acto(shot);for(const k in A)A[k].put(s,k,t,{});if(A.extra)A.extra(s,t,shot);s.end();},
};
export default S;
