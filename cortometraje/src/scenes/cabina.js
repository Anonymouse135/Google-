import {Geo} from '../geo.js';import * as X from '../tex.js';import {Stage,look} from '../stage.js';import {pantalla} from '../kit.js';
import {CAST,passenger} from '../cast.js';import {walk,basePose,FACE,ss,mix,clamp,INK} from '../chars.js';
const {sin,cos,PI,abs,max,min}=Math;
// A320: x = ancho (ventanas del lado izquierdo en x=-1.85), z = largo (nariz hacia +z), pasillo en x=0
const PITCH=.79,ROWS=11,Z0=2.4; const rowZ=i=>Z0-i*PITCH;
const wall=(v)=>{ // perfil lateral interior: v 0 (piso) → 1 (bajo el portaequipaje)
  const y=mix(0,1.62,v);return[1.60+.265*Math.sqrt(max(0,1-((y-.92)/1.28)**2)),y];};
function build(){const G=new Geo(42);const lea=X.normal(512,X.noise(512,60,8,4),1.3),gr=X.grain(2,.95,1.04,20,4),car=X.grain(12,.55,1.35,90,3);
  G.mat('panel',{color:[.74,.74,.735],map:gr,uv:[1,1],rough:.42});G.mat('techo',{color:[.78,.78,.79],rough:.5});G.mat('bin',{color:[.76,.765,.775],rough:.30});
  G.mat('junta',{color:[.13,.13,.14],rough:.6});G.mat('cuero',{color:[.030,.029,.031],nrm:lea,bump:.55,uv:[3,3],rough:.36,f0:[.05,.05,.05]});G.mat('costura',{color:[.55,.035,.045],rough:.5});
  G.mat('gris',{color:[.30,.30,.315],rough:.45});G.mat('gris_c',{color:[.55,.55,.56],rough:.40});G.mat('metal',{color:[.7,.7,.72],metal:1,rough:.25,bake:[.5,.5,.5]});
  G.mat('tapete',{color:[.075,.08,.095],map:car,uv:[1.5,1.5],rough:.95});G.mat('noche',{color:[.0,.0,.0],map:pantalla(256,384,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1230');g.addColorStop(.55,'#1b2858');g.addColorStop(.72,'#33406f');g.addColorStop(1,'#141b3a');c.fillStyle=g;c.fillRect(0,0,w,h);const r=X.rng(3);for(let i=0;i<34;i++){c.fillStyle=`rgba(255,255,255,${.4+r()*.6})`;c.beginPath();c.arc(r()*w,r()*h*.6,.7+r()*1.1,0,7);c.fill();}for(let i=0;i<16;i++){c.fillStyle=`rgba(${120+r()*40|0},${135+r()*40|0},190,.16)`;c.beginPath();c.ellipse(r()*w,h*(.74+r()*.24),40+r()*70,8+r()*13,0,0,7);c.fill();}}),emi:[.75,.8,1.0],em:[.03,.035,.06]});
  G.mat('marco_v',{color:[.80,.80,.80],rough:.35});G.mat('luz_c',{color:[0,0,0],em:[1.15,1.35,2.4],emi:[1.5,1.8,3.1]});G.mat('luz_w',{color:[0,0,0],em:[3.1,2.15,1.25],emi:[3.6,2.5,1.5]});G.mat('luz_p',{color:[0,0,0],em:[0,0,0],emi:[9,7.6,5.6]});
  G.mat('vid',{color:[.6,.7,.8],glass:1,alpha:.02,rough:.05,nocast:1,specK:1.6});
  G.mat('rojo',{color:[.60,.03,.045],rough:.45});
  // piso
  G.quad([-1.7,0,4],[1.7,0,4],[1.7,0,-8],[-1.7,0,-8],'tapete',{d:.35,n:8,m:12});for(const s of[-1,1])for(const q of[.55,1.35])G.box(s*q,0,-2,.05,.012,12,'metal',{d:.15});
  for(const s of[-1,1])G.box(s*.27,0,-2,.02,.008,12,'luz_w',{});
  const len=[4,-8];
  for(const s of[-1,1]){ // laterales
    G.patch((u,v)=>{const[x,y]=wall(v);return[s*x,y,mix(len[0],len[1],u)];},40,14,'panel',{flip:s>0,d:.55});
    G.patch((u,v)=>{const y=mix(.02,.17,v);return[s*(1.60+.0*v),y,mix(len[0],len[1],u),-s,0,0];},2,2,'gris',{d:.2});
    // ventanas: bisel ovalado + vidrio nocturno
    for(let i=-2;i<22;i++){const z=2.62-i*.533,cy=1.02,xw=wall(cy/1.62)[0];const se=(a,rx,ry)=>{const C=cos(a),S=sin(a),e=.62;return[Math.sign(C)*abs(C)**e*rx,Math.sign(S)*abs(S)**e*ry];};
      G.patch((u,v)=>{const a=u*PI*2,k=[[.175,.235,.000],[.165,.225,.012],[.150,.208,.016],[.125,.182,.010],[.112,.168,-.004]][Math.round(v*4)],q=se(a,k[0],k[1]);const y=cy+q[1];return[s*(wall(y/1.62)[0]-k[2]-.004),y,z+q[0]];},37,5,'marco_v',{flip:s<0,d:1.6});
      G.patch((u,v)=>{const a=u*PI*2,q=se(a,.114*(1-v),.170*(1-v)),y=cy+q[1];return[s*(xw-.002),y,z+q[0],-s,0,0];},25,2,'noche',{fit:1});
      const P=G.P[G.P.length-1];{const n=P.nu;P.planar=[];for(let j=0;j<2;j++)for(let k=0;k<n;k++){const q=se(k/(n-1)*PI*2,(1-j),(1-j));P.planar.push(.5+.5*q[0],.5+.5*q[1]);}}
      if((i+2)%3===0){G.patch((u,v)=>{const y=mix(.18,1.60,v);return[s*(wall(y/1.62)[0]-.001),y,z+.266+(u-.5)*.007,-s,0,0];},2,14,'junta',{d:.3});}}
    // portaequipajes
    const B=[[1.74,1.60],[1.30,1.585],[1.12,1.60],[1.045,1.66],[1.02,1.76],[1.035,1.88],[1.08,1.98],[1.14,2.05]];
    G.patch((u,v)=>{const t=v*(B.length-1),i=min(B.length-2,t|0),f=t-i;return[s*mix(B[i][0],B[i+1][0],f),mix(B[i][1],B[i+1][1],f),mix(len[0],len[1],u)];},40,15,'bin',{flip:s>0,d:.55});
    for(let i=0;i<12;i++){const z=3.6-i*1.02;G.patch((u,v)=>{const t=1.4+v*5.55,k=min(B.length-2,t|0),f=t-k;return[s*(mix(B[k][0],B[k+1][0],f)-.0025),mix(B[k][1],B[k+1][1],f)-.001,z+(u-.5)*.009,-s,-.2,0];},2,12,'junta',{d:.3});G.rbox(s*1.052,1.665,z-.51,.018,.026,.13,.008,'gris',{k:1});}
    // unidades de lectura y luz
    for(let i=0;i<ROWS;i++){const z=rowZ(i)+.18;G.rbox(s*1.34,1.565,z,.34,.025,.20,.01,'gris_c',{k:1});for(const q of[-.10,0,.10]){G.cyl(s*(1.34+q),1.558,z+.05,.016,.008,'junta',{seg:10,bot:1});G.cyl(s*(1.34+q),1.556,z+.05,.010,.004,(s<0&&i===3&&q<0||s>0&&(i%4===1)&&q>0)?'luz_p':'gris',{seg:8,bot:1});}G.box(s*1.34,1.562,z-.05,.10,.002,.03,'junta',{bottom:1});}
    G.patch((u,v)=>[s*(1.145+.05*v),2.055+.012*v,mix(len[0],len[1],u),-s*.3,1,0],2,2,'luz_c');
    G.patch((u,v)=>[s*(1.66+.06*v),1.592-.004*v,mix(len[0],len[1],u),0,-1,0],2,2,'luz_w');}
  // techo
  G.patch((u,v)=>{const x=mix(-1.22,1.22,v);return[x,2.06+.20*Math.sqrt(max(0,1-(x/1.24)**2)),mix(4,-8,u)];},40,17,'techo',{d:.5});
  for(let i=0;i<7;i++){const z=3.4-i*1.9;G.patch((u,v)=>{const x=mix(-1.1,1.1,v);return[x,2.058+.20*Math.sqrt(max(0,1-(x/1.24)**2)),z+(u-.5)*.01,0,-1,0];},2,17,'junta',{d:.3});}
  // mamparo del fondo con cortina
  G.box(0,0,-7.9,3.7,2.3,.05,'panel',{d:.3});G.patch((u,v)=>[mix(-.45,.45,u),mix(.05,2.0,v),-7.82+.03*sin(u*40)],60,2,'rojo',{d:.8,flip:false});
  G.box(0,0,3.96,3.7,2.3,.05,'panel',{d:.3});
  // sillas Recaro: cuero negro con costura roja
  const silla=(x,z)=>G.at(x,0,z,0,()=>{const w=.445;
    G.rbox(0,.385,.03,w,.10,.47,.045,'cuero',{k:3,shape:v=>[1,0]});G.rbox(0,.335,.0,w-.03,.06,.44,.02,'gris',{k:1});
    const rec=-.115;G.at(0,.43,-.235,0,()=>{G.rbox(0,0,0,w,.56,.075,.035,'cuero',{k:3,shape:v=>[1-.02*v,.020*sin(v*PI*1.6)]});for(const s of[-1,1])G.rbox(s*(w/2-.035),.02,.022,.055,.50,.075,.026,'cuero',{k:2});
      G.rbox(0,.535,.004,w-.045,.205,.095,.042,'cuero',{k:3});G.rbox(0,.533,.006,w-.03,.010,.090,.004,'costura',{k:1});for(const s of[-1,1])G.box(s*(w/2-.072),.05,.0405,.005,.46,.002,'costura');
      G.rbox(0,.03,-.052,w-.02,.66,.03,.014,'gris',{k:2});G.rbox(0,.20,-.076,w-.05,.27,.022,.01,'gris_c',{k:1});G.rbox(0,.445,-.074,.07,.022,.018,.006,'metal',{k:1});G.rbox(0,.02,-.075,w-.06,.15,.02,.009,'cuero',{k:1});},rec);
    // cinturón
    G.box(0,.487,.10,.05,.006,.02,'metal',{bottom:1,ry:.3});G.patch((u,v)=>[mix(-.2,.2,u),.489+.004*sin(u*9),.10+.035*(v-.5)+.05*sin(u*4),0,1,0],10,2,'junta',{d:.8});});
  for(let i=0;i<ROWS;i++){const z=rowZ(i);for(const s of[-1,1]){for(let k=0;k<3;k++)silla(s*(.565+k*.475),z);
      for(let k=0;k<=3;k++){const x=s*(.565+(k-.5)*.475);if(abs(x)>1.68)continue;G.rbox(x,.615,-.03+z,.045,.032,.36,.014,'gris_c',{k:2});G.rbox(x,.42,z-.13,.03,.20,.05,.01,'gris_c',{k:1});}
      for(const q of[.55,1.35])for(const f of[-.12,.16])G.rod([s*q,.01,z+f*1.5],[s*q,.35,z+f],.016,'metal',{seg:6});G.rod([s*.4,.33,z+.12],[s*1.7,.33,z+.12],.02,'metal',{seg:6});}}
  // luz de lectura sobre YO y algunas más
  G.spot([-1.44,1.54,rowZ(3)+.24],[-.08,-1,-.02],[1.55,1.25,.88],{a0:15,a1:34,r:.02});for(const i of[1,5,9])G.spot([1.44,1.54,rowZ(i)+.24],[.02,-1,0],[1.0,.82,.6],{a0:14,a1:30,r:.02});
  // bandeja abierta de YO (respaldo de la fila 2)
  const tz=rowZ(2)-.34;G.rbox(-1.515,.665,tz-.12,.42,.022,.27,.01,'gris_c',{k:2,d:1.4});for(const s of[-1,1])G.rod([-1.515+s*.17,.655,tz-.02],[-1.515+s*.17,.60,tz+.06],.008,'metal');
  G.probeGrid(-1.6,1.6,-7,3,.4,1.0);S.G=G;return S;}
const TR=.687;
// comida chatarra dibujada en 2D (palitos): bolsas, galletas, gaseosa, dulces
function banquete(pen,o){const c=pen.c,k=(x,y,w,h,rot,col,c2,t)=>{c.save();c.translate(x,y);c.rotate(rot);pen.poly([[-w/2,0],[w/2,0],[w/2*1.04,h*.12],[w/2*.94,h*.5],[w/2*1.03,h*.9],[w/2,h],[-w/2,h],[-w/2*1.03,h*.9],[-w/2*.94,h*.5],[-w/2*1.04,h*.12]]);pen.fs(col);c.fillStyle=c2;if(t==='papas'){c.beginPath();c.ellipse(0,h*.45,w*.32,h*.2,.3,0,7);c.fill();pen.curve([[-w*.2,h*.45],[0,h*.55],[w*.2,h*.42]],.5);}else if(t==='rayas'){for(const q of[.28,.52,.74])pen.line([[-w*.42,h*q],[w*.42,h*q]],1.1,c2);}else{c.beginPath();c.arc(0,h*.48,w*.24,0,7);c.fill();}pen.line([[-w/2,h*.1],[w/2,h*.1]],.45);pen.line([[-w/2,h*.9],[w/2,h*.9]],.45);c.restore();};
  k(-.155,0,.12,.17,.10,'#e23b2e','#ffd34d','papas');k(.165,0,.11,.155,-.12,'#2f6fc4','#f4f0e4','o');k(.055,.0,.10,.14,.05,'#f2a81d','#7a3517','rayas');
  // vaso con pitillo
  pen.line([[-.052,.10],[-.040,.185],[-.015,.20]],1.6);pen.line([[-.052,.10],[-.040,.185],[-.015,.20]],.7,'#e23b2e');pen.poly([[-.085,0],[-.035,0],[-.022,.115],[-.098,.115]]);pen.fs('#fffaf0');c.fillStyle='#c8202f';c.fillRect(-.092,.035,.066,.045);pen.ell(-.06,.115,.040,.010,'#fff',INK,.7);
  // galletas y chocolate
  for(const[x,y]of[[.008,.014],[.012,.036],[.004,.058]]){pen.ell(x,y,.032,.013,'#c98a4b',INK,.7);c.fillStyle='#4a2714';for(const q of[-.016,.002,.016])c.fillRect(x+q,y-.002,.005,.005);}
  k(.115,-.006,.04,.085,-1.35,'#5b2c83','#ffd34d','o');}
const S={build,setup(E){this.st=new Stage(E,{sk:0,ck:0,gain:1.55,min:.10});this.st.pg=this.G.pg;E.U.uFogP.value.set(0,0,0);E.U.uOcc.value=2.4;E.env([0,1.35,-1.2],[-1.8,0,-8],[1.8,2.2,4],128);E.reflOn=false;const f=E.mFin.uniforms;f.ex.value=1.55;f.bk.value=.08;f.lift.value.set(.008,.011,.028);f.con.value=.32;f.sat.value=1.12;f.vig.value=.42;E.bloomTh=1.3;this.def=[...Array(60)].map((_,i)=>passenger(i+101));},
  update(E,t,shot){const s=this.st,cam=E.cam;s.begin();
    const seat=(id,def,row,x,h,o={})=>{const P=o.P||basePose();P.sit=1;P.hipU=-(def.leg+.07)+.555;P.hipF=-.10;P.L={f:.36,u:0,p:0};P.R={f:.36,u:0,p:0};P.lean=P.lean===2?-7:P.lean;s.actor(id,def,P,x,rowZ(row)-.02,h,{shadow:0,bias:.05,k:.22,box:[-.55,.55,-.2,1.75],...o});return P;};
    look(cam,[-.10+.05*sin(t*.4),1.34,rowZ(2)+.62-.05*t],[-1.27,.955,rowZ(3)-.10],50);cam.near=.05;cam.updateProjectionMatrix();E.focus=1.55;E.ap=17;E.maxFar=5.5;E.maxNear=15;
    // YO en la ventana, dos sillas vacías
    const yo=CAST.yo,P=basePose();P.lean=-5;P.tilt=5+1.5*sin(t*2.2);P.head=14;P.nod=2+2.5*sin(t*4.4);P.face={...FACE,smile:1,open:.55,eye:'happy',mw:16,by:.012};P.aR={t:[.10,.30+.02*sin(t*7),-.23],o:0,pole:[-.2,-.6,-1]};P.aL={t:[.33,-.20,.02]};
    const def={...yo,pack:null};seat('yo',def,3,-1.50,2,{P,gain:1.0,box:[-.62,.62,-.2,1.75]});
    // bandeja con comida (dibujos)
    s.actor('comida',{leg:.8},{...basePose(),none:1},-1.515,rowZ(2)-.46,0,{y:TR,shadow:0,bias:.03,box:[-.26,.26,-.05,.26],k:0,only:banquete});
    // otros pasajeros
    const D=this.def,zz=[[1,4,-1.515,'d'],[2,4,-1.04,0],[4,5,-.565,0],[5,3,.565,'l'],[6,3,1.515,'d'],[8,4,1.04,0],[9,4,.565,0],[11,5,1.515,0],[12,5,.565,0],[14,6,-1.515,0],[15,6,-.565,0],[17,6,1.04,0],[18,7,.565,0],[20,7,-1.04,0],[22,8,-.565,0],[23,8,.565,0]];
    zz.forEach(([k,row,x,m],i)=>{const d=D[k],p=basePose();p.tilt=m==='d'?16:3*sin(i*3);p.nod=m==='d'?-10+1.5*sin(t*1.3+i):-6;p.head=m==='d'?14:14*sin(t*.4+i*2);p.face={...FACE,smile:(i%4)*.2-.1,blink:m==='d'||((t*.3+i*.3)%1)<.04?1:0};if(i%3===1){p.aR={t:[.27,-.18,.05]};p.nod=-15;}seat('p'+k,{...d,pack:null},row,x,(x<0?8:-8),{P:p});});
    // auxiliar en el pasillo mirando la montaña de empaques
    const a=basePose();a.head=-46;a.nod=-14;a.tilt=-4;a.face={...FACE,eye:'wide',by:.028,ba:-.35,smile:-.05,mw:8,open:.35,gx:-.3};a.aL={t:[.17,-.25,-.09]};a.aR={t:[.19,-.23,.08]};s.actor('aux',CAST.auxiliar,a,.02,rowZ(4)+.10,-8,{shadow:0,bias:.02,box:[-.6,.6,-.28,2.0]});
    s.end();},
};
export default S;
