// Entrada a Salidas internacionales de El Dorado, según fotos de prensa: pórtico negro con pantallas, torniquetes con flechas, techo oscuro con claraboyas.
import {Geo} from '../geo.js';import * as X from '../tex.js';import {Stage,look} from '../stage.js';import {postes,pantalla,avion} from '../kit.js';import {ss,mix,clamp} from '../chars.js';import {reparto as portico} from './salidas_act.js';import {Movil} from '../moviles.js';import {despedida,mirada,bandeja,desl} from './mas_act.js';const reparto=p=>p==='d'?despedida():p==='e'?mirada():p==='x'?bandeja():portico();
const {sin,cos,PI,abs,max,min}=Math;const SANS='"Liberation Sans",Arial,sans-serif';
export const GATES=[-4.9,-3.75,-2.6,-1.45,-.3,.85,2.0,3.15,4.3];
const techoY=(x,z)=>7.4+.10*(z+20)*.9+.35*sin(x*.09+1);
function build(){const G=new Geo(17),r=X.rng(8),T=X.tiles(24,3,{v:.05,a:.12,b:.05,g:2,gk:.72}),cn=X.normal(512,X.noise(512,14,8,6),1.1),br=X.grain(11,.86,1.08,2,6,40,.15),pan=X.grain(9,.93,1.03,8,4),oro=X.grain(41,.35,1.5,60,6,8,.3);
  G.mat('piso',{color:[.46,.455,.44],map:T.map,nrm:T.nrm,bump:.18,uv:[1/3.6,1/3.6],rough:.17,refl:1,f0:[.055,.055,.055],reflK:1.05,specK:1.15});
  G.mat('techo',{color:[.40,.405,.42],map:pan,uv:[.3,.3],rough:.6});G.mat('beige',{color:[.60,.53,.44],map:pan,uv:[.25,.25],rough:.6});G.mat('blanco',{color:[.78,.78,.77],rough:.32});G.mat('gris',{color:[.24,.25,.27],rough:.45});G.mat('gris_c',{color:[.46,.47,.49],rough:.4});
  G.mat('noche',{color:[.022,.028,.048],rough:.32,f0:[.05,.05,.05]});G.mat('negro',{color:[.022,.022,.025],rough:.4});G.mat('cinta',{color:[.02,.02,.024],rough:.7});G.mat('oro',{color:[.52,.34,.12],map:oro,uv:[.7,.7],nrm:X.normal(512,X.noise(512,70,6,3),2),bump:1.2,rough:.42,f0:[.12,.08,.03]});
  G.mat('acero',{color:[.60,.61,.63],metal:1,rough:.28,map:br,uv:[1,1],bake:[.44,.44,.46]});G.mat('cromo',{color:[.75,.76,.78],metal:1,rough:.14,bake:[.5,.5,.5]});G.mat('caucho',{color:[.03,.03,.032],rough:.7});G.mat('bandeja',{color:[.30,.33,.37],rough:.5});
  G.mat('vidrio',{color:[.62,.76,.76],glass:1,alpha:.13,rough:.04,nocast:1,f0:[.05,.05,.05],specK:1.1});
  G.mat('foco',{color:[0,0,0],em:[120,106,88],emi:[13,11.5,9.4]});G.mat('panel_l',{color:[0,0,0],em:[30,28.5,26],emi:[4.6,4.4,4.1]});G.mat('clara',{color:[0,0,0],em:[2.6,2.8,4.2],emi:[.9,1.0,1.7]});G.mat('verde',{color:[0,0,0],em:[.25,2.6,.8],emi:[.35,4.6,1.3]});G.mat('rojo',{color:[0,0,0],em:[2.6,.2,.15],emi:[5,.35,.3]});
  G.quad([-24,0,18],[24,0,18],[24,0,-28],[-24,0,-28],'piso',{n:22,m:22,d:1});
  // techo oscuro inclinado: líneas de focos y claraboyas en diagonal
  G.patch((u,v)=>{const x=mix(-25,25,u),z=mix(19,-29,v);return[x,techoY(x,z),z];},26,26,'techo',{d:.35,flip:true});
  for(let j=0;j<7;j++)for(let i=0;i<19;i++){const x=-22+i*2.45+j*.4,z=14-j*6.1+.42*(i-9)*.55;G.box(x,techoY(x,z)-.05,z,.20,.04,.20,'foco',{bottom:1,skip:'fblr'});}
  for(const[x0,z0,x1,z1]of[[-15,14,-8,-2],[-2,16,5,4],[9,13,16,1],[-19,2,-13,-9]])G.patch((u,v)=>{const x=mix(x0,x1,u)+(v-.5)*.85,z=mix(z0,z1,u)+(v-.5)*.5;return[x,techoY(x,z)-.03,z,0,-1,0];},12,2,'clara',{d:.4});
  for(let i=0;i<13;i++){const x=-24+i*4;for(const q of[-1,1])G.patch((u,v)=>{const z=mix(18,-28,u);return[x+q*.05,techoY(x,z)+.02-.16*v,z,q,0,0];},14,2,'gris',{d:.2});}
  // muros
  G.quad([-24,0,-28],[24,0,-28],[24,9,-28],[-24,9,-28],'beige',{d:.4});for(const[x,w]of[[-15,7],[-2.5,8],[11,9]]){G.box(x,3.2,-27.85,w,2.2,.12,'oro',{d:.7,bottom:1});}
  for(const q of[-1,1])G.patch((u,v)=>[q*23.9,mix(0,9.4,v),mix(18,-28,u),-q,0,0],16,4,'beige',{d:.4});G.quad([24,0,18],[-24,0,18],[-24,9,18],[24,9,18],'beige',{d:.25});
  // pórtico
  const PX=.2,PW=17.4,tit=pantalla(2048,200,(c,w,h)=>{c.fillStyle='#10151f';c.fillRect(0,0,w,h);c.textBaseline='middle';avion(c,150,h/2,120,-.65,'#fff');c.fillStyle='#fff';c.font=`700 104px ${SANS}`;const a='Salidas internacionales',b=' / ';c.fillText(a,262,h/2+4);let x=262+c.measureText(a).width;c.fillText(b,x,h/2+4);x+=c.measureText(b).width;c.font=`italic 400 92px ${SANS}`;c.fillText('International departures',x,h/2+6,w-x-40);});
  G.mat('titulo',{color:[0,0,0],map:tit,em:[.25,.27,.32],emi:[2.7,2.7,2.7]});
  const led=pantalla(4096,224,(c,w,h)=>{const seg=(x,W,col)=>{c.fillStyle=col;c.fillRect(x,0,W,h);};const pic=(x,y,k,s=1)=>{c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=5;c.beginPath();c.roundRect(-36,-44,72,88,8);c.stroke();c.beginPath();c.arc(k===3?-4:0,-24,9,0,7);c.fill();if(k===0){c.beginPath();c.ellipse(4,6,14,20,0,0,7);c.fill();c.fillRect(-6,18,12,18);}else if(k===1){c.beginPath();c.moveTo(-12,34);c.lineTo(-4,-10);c.lineTo(9,-6);c.lineTo(6,34);c.fill();c.fillRect(16,2,4,32);}else if(k===2){c.beginPath();c.moveTo(0,-12);c.lineTo(15,20);c.lineTo(-15,20);c.fill();c.beginPath();c.arc(20,2,6,0,7);c.fill();c.fillRect(16,10,8,24);c.fillRect(-7,18,14,17);}else{c.lineWidth=6;c.beginPath();c.moveTo(-4,-12);c.lineTo(-4,8);c.lineTo(12,8);c.lineTo(18,28);c.stroke();c.beginPath();c.arc(-4,16,17,.2,4.2);c.stroke();}c.restore();};
    for(const x0 of[0,820]){seg(x0,812,'#1b35c4');c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`700 74px ${SANS}`;c.fillText('PREFERENCIAL',x0+406,50);c.font=`italic 400 38px ${SANS}`;c.fillText('Preference row',x0+406,102);for(let k=0;k<4;k++)pic(x0+226+k*120,168,k,1);}
    seg(1640,2456,'#ffc21c');c.fillStyle='#1c1608';c.textAlign='left';c.font=`700 74px ${SANS}`;c.fillText('RECUERDE:',1720,64);c.fillText('SE PERMITEN',1720,156);c.font=`700 96px ${SANS}`;c.fillText('NO',2190,60);c.fillStyle='#e0123c';c.fillRect(2400,34,1420,156);c.fillStyle='#fff';c.font=`700 116px ${SANS}`;c.fillText('líquidos mayores a 100 ml',2440,116,1340);c.strokeStyle='#e0123c';c.lineWidth=16;c.beginPath();c.arc(3958,112,66,0,7);c.stroke();c.beginPath();c.moveTo(3912,66);c.lineTo(4004,158);c.stroke();c.fillStyle='#1c1608';c.fillRect(3946,74,24,14);c.fillRect(3938,92,40,60);
    c.fillStyle='rgba(0,0,0,.75)';for(let i=1;i<10;i++)c.fillRect(i*409.6-2,0,4,h);});
  G.mat('led',{color:[0,0,0],map:led,em:[.75,.6,.35],emi:[1.75,1.75,1.75]});
  G.box(PX,3.05,0,PW,2.75,.7,'noche',{bottom:1,d:.8});const q=(x0,x1,y0,y1,z,m)=>G.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],m,{fit:1});
  q(PX-PW/2+.5,PX+PW/2-.6,3.42,4.30,.365,'led');q(PX-5.6,PX+5.4,4.50,5.58,.362,'titulo');
  for(const s of[-1,1])G.box(PX+s*(PW/2+.02),0,0,.62,5.8,.75,'noche',{d:.7});
  const ab=l=>pantalla(256,256,(c,w,h)=>{c.fillStyle='#1b57a8';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`400 200px ${SANS}`;c.textAlign='center';c.textBaseline='middle';c.fillText(l,w/2,h/2+14);});for(const[l,y]of[['A',4.55],['B',3.45]]){G.mat('m'+l,{color:[0,0,0],map:ab(l),em:[.1,.25,.55],emi:[1.8,1.8,1.9]});const x=PX-PW/2-.02;q(x-.29,x+.29+.0,y,y+.9,.385,'m'+l);}
  for(let i=0;i<9;i++)G.cyl(-7+i*1.8,3.0,.1,.07,.05,'negro',{seg:12,bot:1});
  // torniquetes: cuerpo de acero con tapa inclinada, flecha de luz, lector y puertas de vidrio
  const tri=pantalla(128,512,(c,w,h)=>{c.fillStyle='#0c0e10';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.moveTo(w*.12,h*.60);c.lineTo(w*.86,h*.04);c.lineTo(w*.86,h*.96);c.fill();});G.mat('fl_v',{color:[0,0,0],map:tri,em:[.1,1.1,.35],emi:[.4,4.8,1.4]});G.mat('fl_r',{color:[0,0,0],map:tri,em:[1.1,.1,.08],emi:[5.2,.4,.35]});
  const qr=pantalla(160,220,(c,w,h)=>{c.fillStyle='#f4f6f8';c.fillRect(0,0,w,h);const a=X.rng(5);c.fillStyle='#16181c';for(let i=0;i<13;i++)for(let j=0;j<13;j++)if(a()<.5)c.fillRect(28+i*8,40+j*8,8,8);for(const[x,y]of[[28,40],[108,40],[28,120]]){c.fillRect(x,y,24,24);c.fillStyle='#fff';c.fillRect(x+5,y+5,14,14);c.fillStyle='#16181c';c.fillRect(x+9,y+9,6,6);}c.fillStyle='#1b57a8';c.fillRect(28,170,104,14);});G.mat('qr',{color:[0,0,0],map:qr,em:[.3,.3,.32],emi:[1.6,1.6,1.65]});
  GATES.forEach((x,i)=>{const z=-1.5,rj=i===6;G.box(x,.0,z,.24,.93,1.55,'acero',{d:1.8});G.patch((u,v)=>[x+mix(-.13,.13,u),.93+.10*sin(v*PI*.5),z+.79-1.58*v,0,1,.12],2,8,'negro',{d:1.4});G.box(x,.0,z,.27,.09,1.6,'gris',{d:1});
    G.quad([x-.075,.26,z+.779],[x+.095,.26,z+.779],[x+.095,.80,z+.779],[x-.075,.80,z+.779],rj?'fl_r':'fl_v',{fit:1});G.rod([x,1.0,z+.42],[x,1.22,z+.44],.018,'negro');G.at(x,1.2,z+.46,0,()=>{G.rbox(0,0,0,.17,.24,.025,.012,'negro',{k:1});G.quad([-.07,.02,.014],[.07,.02,.014],[.07,.215,.014],[-.07,.215,.014],'qr',{fit:1});},-.25);
    if(i<GATES.length-1){const g=GATES[i+1]-x;for(const s of[0,1]){const a=s?x+g-.13:x+.13,b=x+g/2+(s?.015:-.015);if(i===4){G.box(s?x+g-.14:x+.14,.25,z+.15,.012,.95,.42,'vidrio',{d:.5});}else G.box((a+b)/2,.25,z,abs(b-a),1.0,.014,'vidrio',{d:.5});}}});
  // vallas de vidrio a los lados hasta el pórtico
  for(const[a,b]of[[-8.4,-5.1],[4.5,8.5]]){for(let i=0;i<3;i++){const w=(b-a)/3,x=a+w*(i+.5);G.box(x,.08,-1.5,w-.05,1.15,.016,'vidrio',{d:.4});G.box(x-w/2,0,-1.5,.05,1.26,.05,'acero');}G.box((a+b)/2,1.24,-1.5,b-a,.04,.06,'acero',{bottom:1});}
  // arco informativo gris azulado con filas
  const inf=pantalla(1536,140,(c,w,h)=>{c.fillStyle='#e9ecef';c.fillRect(0,0,w,h);c.fillStyle='#2b4d86';c.fillRect(0,0,w*.42,h);c.fillStyle='#fff';c.textBaseline='middle';c.font=`700 54px ${SANS}`;c.fillText('Preferencial',30,h/2);c.fillStyle='#ccd4de';for(let k=0;k<3;k++)c.fillRect(380+k*76,30,58,80);c.fillStyle='#2a3240';for(const x of[.48,.75]){c.fillRect(w*x,32,w*.18,26);c.fillRect(w*x,76,w*.13,14);}});G.mat('info',{color:[0,0,0],map:inf,em:[.3,.32,.36],emi:[1.3,1.3,1.35]});G.mat('azulg',{color:[.13,.17,.24],rough:.4});
  G.box(-3.6,2.35,-7,5.2,.55,.5,'azulg',{bottom:1});q(-6.1,-1.1,2.42,2.85,-6.745,'info');for(const x of[-6.1,-4.4,-2.7,-1.1])G.box(x,0,-7,.34,2.36,.5,'azulg',{d:.7});
  // columnas de acero
  for(const[x,z]of[[-10.6,3.2],[10.9,3.2],[-7.2,-9],[1.9,-9],[10.4,-9],[-7.2,-19],[1.9,-19],[10.4,-19]]){G.cyl(x,.18,z,.30,8.4,'gris_c',{seg:28,vs:8,cap:false,d:1.2});G.cyl(x,0,z,.33,.18,'acero',{seg:28});}
  // filas de seguridad
  for(const z of[-5.0,-10.4,-12.0]){const p=[];for(let i=0;i<=5;i++)p.push([(z>-6?.4:-4.6)+i*1.9,z]);postes(G,p);}postes(G,[[-7.7,4.9],[-5.9,4.9],[-4.1,4.9]]);postes(G,[[4.6,3.7],[6.4,3.7],[8.2,3.7]]);
  // filtro: rayos X, rodillos, bandejas y arcos
  for(let i=0;i<5;i++){const x=-10+i*4.9,z=-17.4;G.at(x,0,z,0,()=>{G.box(0,.0,2.4,.78,.72,2.6,'gris',{d:.7});for(let k=0;k<16;k++)G.rod([-.34,.75,1.2+k*.16],[.34,.75,1.2+k*.16],.035,'acero',{seg:6});G.rbox(0,.0,0,1.05,1.62,2.1,.06,'gris_c',{k:2,d:1});G.box(0,.74,1.055,.74,.56,.02,'negro');for(let k=0;k<9;k++)G.box(-.32+k*.08,.75,1.07,.07,.54,.008,'caucho');G.box(-.42,1.62,.5,.10,.12,.10,i%2?'rojo':'verde');
      for(let[k,m]of[[0,'bandeja'],[1,'bandeja']]){const zz=1.7+k*.75;if(i===2&&k===1){G.mat('B:band',{color:[.30,.33,.37],rough:.5});m='B:band';}G.box(0,.79,zz,.52,.02,.62,m);for(const s of[-1,1]){G.box(s*.26,.79,zz,.02,.12,.62,m);G.box(0,.79,zz+s*.31,.54,.12,.02,m);}}});
    const ax=x+1.75;for(const s of[-1,1])G.box(ax+s*.46,0,z,.12,2.15,.55,'gris_c',{d:.8});G.box(ax,2.15,z,1.04,.22,.55,'gris_c',{bottom:1});G.box(ax,2.22,z+.28,.5,.05,.01,i===2?'rojo':'verde');}
  for(let i=0;i<5;i++)G.box(-10+i*4.9,3.4,-15.5,3.2,.05,.35,'panel_l',{bottom:1,skip:'fblrt'});
  for(const x of[-13,13])G.box(x,3.9,-6,3.4,.06,.3,'panel_l',{bottom:1,skip:'fblrt'});
  // matera con ramas y luces de temporada
  G.mat('pino',{color:[.035,.115,.05],map:X.grain(31,.35,1.5,40,4),uv:[3,3],rough:.8});G.mat('foquito',{color:[0,0,0],emi:[12,8.2,3.6]});G.mat('bola',{color:[.55,.02,.03],rough:.13,f0:[.1,.1,.1]});
  for(const[tx,tz]of[[7.55,1.35],[-7.15,1.35]])G.at(tx,0,tz,0,()=>{G.cyl(0,0,0,.30,.42,'bola',{seg:20});const N=6;for(let k=0;k<N;k++){const y=.5+k*.31,R=.68*(1-k/(N+.5)),R2=R*.4;G.patch((u,v)=>{const a=-u*PI*2,j=1+.09*sin(a*13+k*2),w=mix(R*j,R2,v);return[cos(a)*w,y+v*.45-(1-v)*.05*sin(a*13+k),sin(a)*w];},53,4,'pino',{d:.8});}for(let i=0;i<54;i++){const h=r(),a=i*2.4,R=.66*(1-h*.92)+.02;G.box(cos(a)*R,.56+h*1.95,sin(a)*R,.024,.024,.024,i%5?'foquito':'bola',{bottom:1});}});
  G.spot([.35,7.2,-1.6],[0,-1,-.16],[34,30,25],{a0:9,a1:19,r:.12});G.spot([-1.4,7.4,7.2],[0,-1,-.3],[15,13.5,11.5],{a0:12,a1:26,r:.12});
  G.sky={z:[.05,.06,.09],h:[.05,.05,.06],g:[.02,.02,.02],d:[0,1,0],c:[0,0,0]};G.probeGrid(-14,14,-18,10,1,1.15);S.G=G;return S;}
const S={build,reparto,acto(p){const A=this.AC||(this.AC={});return A[p]||(A[p]=reparto(p));},setup(E){this.st=new Stage(E,{shadow:[.16,-.30],sk:.42,ck:.85,gain:1.45,min:.13,tint:[1.0,1,1.0]});this.st.pg=this.G.pg;this.ba=new Movil(E,'B',{c:[-.2,0,-14.95]});E.U.uFog.value.set(.42,.39,.36);E.U.uFogP.value.set(.0065,12,.6);E.U.uOcc.value=2.3;E.env([0,2.6,2],[-24,0,-28],[24,8.5,18]);E.reflOn=true;const f=E.mFin.uniforms;f.ex.value=1.2;f.bk.value=.06;f.lift.value.set(.006,.009,.022);f.gain.value.set(1.0,1,1.03);f.con.value=.34;f.sat.value=1.1;f.vig.value=.36;E.bloomTh=1.5;},
  update(E,t,shot){const s=this.st,cam=E.cam;s.begin();this.ba.put(-.2,0,-14.95+(shot==='x'?desl(t):0));const A=this.acto(shot);
    if(shot==='d'){const p=ss(.2,5.2,t);look(cam,[mix(.55,-.05,p),1.40,mix(6.6,6.0,p)],[mix(.0,-.10,p),1.00,3.2],mix(37,34.5,p),.003*sin(t*.8));E.focus=mix(3.4,2.75,p);E.ap=30;E.maxFar=6;E.maxNear=10;}
    else if(shot==='e'){const p=ss(0,2.8,t);look(cam,[.42-.10*p,.50,mix(5.75,5.35,p)],[.0,.34,4.3],mix(29,25,p),.0);E.focus=mix(1.48,1.08,p);E.ap=17;E.maxFar=8;E.maxNear=8;}
    else if(shot==='x'){const p=ss(0,3.0,t);look(cam,[-1.75+.25*p,1.58,-12.35-.15*p],[.18-.05*p,1.02,-15.0],41,.003*sin(t));E.focus=2.9;E.ap=30;E.maxFar=5;E.maxNear=10;}
    else{look(cam,[.55+.07*t+.02*sin(t*.7),1.42+.02*t,9.4-.12*t],[.0+.02*t,2.27,0],39,.002*sin(t*.6));E.focus=11.2;E.ap=70;E.maxFar=3.4;E.maxNear=6;}cam.near=.05;cam.updateProjectionMatrix();if(A.perro&&(shot==='d'||shot==='e'))A.perro.put(s,'perro',t);
    for(const k in A)A[k].put(s,k,t,{});if(A.extra)A.extra(s,t);s.end();},
};
export default S;
