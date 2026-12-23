// Hayuelos al atardecer: conjuntos de ladrillo, reja negra, jardín y el Sandero rojo con el baúl abierto.
import {Geo} from '../geo.js';import * as X from '../tex.js';import {Stage,look} from '../stage.js';import {pantalla} from '../kit.js';import {cieloCanvas,matsExterior,arbol,arbusto,reja,edificio,sandero,taxi,EJE} from '../exterior.js';import {Movil} from '../moviles.js';import {ss,mix,clamp,suitcase,basePose} from '../chars.js';import {reparto} from './hayuelos_act.js';import {correa} from '../perro.js';
const {sin,cos,PI,abs,max,min}=Math;
export const CAR=[-.25,0,-.55];
function build(){const G=new Geo(9),r=X.rng(4);matsExterior(G);const br=X.brick(5,[.56,.23,.13]);G.mat('ladrillo',{color:[1,1,1],map:br.map,nrm:br.nrm,bump:.8,uv:[.42,.42],rough:.85,bake:[.42,.2,.12]});
  G.mat('cielo',{color:[0,0,0],map:cieloCanvas({s:21,g:[[0,'#33457f'],[.28,'#66669f'],[.50,'#b0769a'],[.68,'#ec8c70'],[.84,'#ffae7c'],[1,'#ffcf9c']],cerros:[[.80,.06,'#7c5a7c',2],[.825,.05,'#553f5e',5]]}),emi:[1.35,1.2,1.2],nocast:1,nofog:1});G.quad([-150,-12,-110],[150,-12,-110],[150,96,-110],[-150,96,-110],'cielo',{fit:1,cast:false});G.P[G.P.length-1].d=0;
  // calle, bordillos y andén
  G.quad([-60,0,6.2],[60,0,6.2],[60,0,-2.2],[-60,0,-2.2],'asfalto',{n:40,m:8,d:1.6});G.box(0,0,-2.28,120,.14,.18,'bordillo',{d:.8});G.quad([-60,.14,-2.36],[60,.14,-2.36],[60,.14,-4.6],[-60,.14,-4.6],'anden',{n:40,m:4,d:1.2});G.quad([-60,.12,-4.6],[60,.12,-4.6],[60,.12,-22],[-60,.12,-22],'pasto',{n:30,m:8,d:.7});G.box(0,0,6.3,120,.14,.2,'bordillo',{d:.5});G.quad([-60,.14,12],[60,.14,12],[60,.14,6.4],[-60,.14,6.4],'anden',{n:20,m:3,d:.6});
  G.mat('linea',{color:[.62,.60,.52],rough:.7});for(let i=0;i<14;i++)G.box(-39+i*6,.004,2.9,2.6,.004,.12,'linea',{d:.5});
  reja(G,-26,26,-5.0,1.95);
  // conjunto residencial
  edificio(G,-17.5,-21,24,6,11,.03,{s:1});edificio(G,17.5,-23,22,6,11,-.05,{s:2,off:2});edificio(G,42,-34,20,7,12,-.18,{s:3,off:1});edificio(G,-42,-31,22,7,12,.15,{s:4});
  edificio(G,-12,24,30,6,8,PI,{s:6});edificio(G,18,24,24,5,8,PI,{s:7});
  // sendero, jardín y entrada
  G.quad([3.4,.13,-5.1],[5.2,.13,-5.1],[5.2,.13,-18],[3.4,.13,-18],'anden',{n:3,m:10,d:.8});for(const[x,z,h,s,m]of[[-9.6,-7.6,6.6,1,'hoja1'],[7.6,-8.2,5.6,2,'hoja2'],[-3.6,-13.5,6.2,3,'hoja3'],[14.5,-9,7.4,4,'hoja1'],[-17,-9,6.2,5,'hoja2'],[23,-10,6.8,6,'hoja3'],[-27,-10,7.8,7,'hoja1']])arbol(G,x,z,h,s,m);
  for(let i=0;i<17;i++){const x=-20+i*2.5+r()*.6;if(x>2.9&&x<5.8)continue;arbusto(G,x,-5.75-r()*.4,.34+r()*.2,i+3,i%3?'hoja3':'hoja1');}
  // árbol en primer plano y matorral que tapa un borde
  G.mat('flor',{color:[.62,.05,.10],rough:.7});for(let i=0;i<34;i++){const x=-12+r()*17;if(x>3&&x<5.6)continue;G.rbox(x,.32+r()*.22,-5.6-r()*.5,.07,.07,.07,.03,'flor',{k:1,d:.2});}
  // postes con luz cálida
  G.mat('lampara',{color:[0,0,0],em:[60,40,20],emi:[13,9.6,5.4]});for(const x of[-12.2,3.05,17]){G.cyl(x,.14,-3.95,.055,4.5,'reja',{seg:10});G.rod([x,4.6,-3.95],[x,4.85,-3.1],.035,'reja');G.rbox(x,4.78,-2.95,.20,.09,.46,.03,'reja',{k:1});G.box(x,4.765,-2.95,.14,.012,.34,'lampara',{bottom:1});}
  // luces navideñas en la reja y en un balcón
  const col=[[14,8.6,3],[12,1.4,.8],[1.4,9,2.4],[2.4,4.6,14]];col.forEach((c,i)=>G.mat('nav'+i,{color:[0,0,0],emi:c,em:c.map(v=>v*.25)}));for(let i=0;i<150;i++){const x=-19+i*.26;if(x>2.6&&x<5.9)continue;G.box(x,1.86-.12*abs(sin(i*.62)),-4.93,.028,.028,.028,'nav'+i%4,{bottom:1});}
  // portería: arco de ladrillo
  for(const x of[2.75,5.85]){G.box(x,.13,-5,.5,2.75,.5,'ladrillo',{d:1});G.box(x,2.88,-5,.62,.10,.62,'bordillo',{d:1});G.rbox(x,2.98,-5,.2,.22,.2,.05,'lampara',{k:1});}
  // el carro: mira hacia la izquierda, baúl abierto a la derecha. Se hornea en su sitio.
  G.at(CAR[0],0,CAR[2],-PI/2,()=>{sandero(G,'S',{sinPorton:1,abierto:1,portonAparte:1});});
  // otros carros parqueados
  G.at(-9.3,0,-1.0,-PI/2,()=>taxi(G,'K1',[.34,.36,.40]));G.at(10.2,0,-1.0,-PI/2,()=>taxi(G,'K2',[.10,.16,.28]));G.at(-1.7,0,4.9,PI/2,()=>taxi(G,'K3',[.82,.55,.03]));
  G.point([-1.0,.9,0],[.0,0,0],.05);G.sky={z:[.42,.48,.80],h:[1.25,.84,.72],g:[.06,.05,.045],d:[-.84,.27,.44],c:[17,9.2,4.6]};G.probeGrid(-10,10,-4,5,.8,1.0);S.G=G;return S;}
const S={build,reparto,acto(p){const A=this.AC||(this.AC={});return A[p]||(A[p]=reparto(p));},setup(E){this.st=new Stage(E,{shadow:[1.25,-.62],sk:.40,ck:.8,gain:.70,min:.14,tint:[.96,1,1.08]});this.st.pg=this.G.pg;E.U.uFog.value.set(.86,.58,.47);E.U.uFogP.value.set(.0055,16,.75);E.U.uOcc.value=1.5;for(const m of E.objs)if(/^K3:/.test(m.name))m.visible=false;E.env([0,2.2,2.5],[-1e3,-1e3,-1e3],[1e3,1e3,1e3]);for(const m of E.objs)m.visible=true;E.reflOn=false;const f=E.mFin.uniforms;f.ex.value=1.12;f.bk.value=.07;f.lift.value.set(.014,.010,.026);f.gain.value.set(1.03,1,.98);f.con.value=.28;f.sat.value=1.14;f.vig.value=.36;E.bloomTh=1.7;
    this.porton=new Movil(E,'ST',{c:[CAR[0]+1.53,1.46,CAR[2]]});},
  update(E,t,shot){const s=this.st,cam=E.cam;s.begin();const A=this.acto(shot);
    // el portón gira en su bisagra: 78° abierto; se cierra en el plano c
    const ab=shot==='c'?1.62*(1-ss(.72,1.05,t)**1.5)-.03*sin(max(0,t-1.05)*26)*Math.exp(-max(0,t-1.05)*7)*(t>1.05?1:0):1.62;this.porton.put(CAR[0]+1.53,1.46,CAR[2],0,0,ab);
    for(const m of E.objs)if(m.name.startsWith('K3:'))m.visible=shot==='a';
    if(shot==='a'){const p=ss(0,5,t);look(cam,[2.35-.55*p,1.28+.10*sin(t*.4),6.35-.95*p],[1.05-.10*p,1.30,-1.0],37,.003*sin(t*.7));E.focus=6.0-.9*p;E.ap=38;E.maxFar=4.2;E.maxNear=13;}
    if(shot==='b'){look(cam,[3.32+.03*t,.30,1.95],[2.42,.52,-.55],35,-.03+.006*sin(t));E.focus=1.55;E.ap=20;E.maxFar=7;E.maxNear=10;}
    if(shot==='c'){look(cam,[1.62-.05*t,1.44,3.85],[1.86,1.30,-.4],33,.003*sin(t));E.focus=3.75;E.ap=34;E.maxFar=5;E.maxNear=12;}
    for(const k in A)A[k].put(s,k,t,{});A.extra(s,t,shot);s.end();},
};
export default S;
