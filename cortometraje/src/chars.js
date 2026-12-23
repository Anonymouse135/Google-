// Personajes de palitos: esqueleto 3D (f=adelante, u=arriba, s=izquierda del personaje) proyectado a un plano 2D.
import {rng} from './tex.js';import {headYo} from './yo.js';import {headPapa} from './papa.js';
export const LW=.017, INK='#15120f', SKIN='#fae3d1';
const {sin,cos,PI,max,min,abs,sqrt,hypot,atan2}=Math,R=PI/180,TAU=PI*2;
export const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>max(a,min(b,x)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
export const back=(t,k=1.7)=>{t=clamp(t);const c=t-1;return 1+(k+1)*c*c*c+k*c*c;};
function hull(p){p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),l=[],u=[];for(const q of p){while(l.length>1&&c(l[l.length-2],l[l.length-1],q)<=0)l.pop();l.push(q);}for(const q of p.reverse()){while(u.length>1&&c(u[u.length-2],u[u.length-1],q)<=0)u.pop();u.push(q);}l.pop();u.pop();return l.concat(u);}
export class Pen{
  constructor(c){this.c=c;c.lineJoin='round';c.lineCap='round';this.lw=LW;}
  poly(p,close=true){const c=this.c;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath();}
  smooth(p){const c=this.c,n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.beginPath();let s=m(p[n-1],p[0]);c.moveTo(...s);for(let i=0;i<n;i++){const e=m(p[i],p[(i+1)%n]);c.quadraticCurveTo(p[i][0],p[i][1],e[0],e[1]);}c.closePath();}
  fs(fill,ink=INK,k=1){const c=this.c;if(ink){c.strokeStyle=ink;c.lineWidth=2*this.lw*k;c.stroke();}if(fill){c.fillStyle=fill;c.fill();}} // contorno por fuera
  line(p,w=1,col=INK){const c=this.c;this.poly(p,false);c.strokeStyle=col;c.lineWidth=this.lw*w;c.stroke();}
  curve(p,w=1,col=INK){const c=this.c;c.beginPath();c.moveTo(...p[0]);if(p.length===3)c.quadraticCurveTo(...p[1],...p[2]);else{for(let i=1;i<p.length-1;i++){const e=i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];c.quadraticCurveTo(...p[i],...e);}}c.strokeStyle=col;c.lineWidth=this.lw*w;c.stroke();}
  circ(x,y,r,fill,ink=INK,k=1){this.ell(x,y,r,r,fill,ink,k);}
  ell(x,y,rx,ry,fill,ink=INK,k=1,rot=0){const c=this.c;c.beginPath();c.ellipse(x,y,max(.0005,rx),max(.0005,ry),rot,0,TAU);this.fs(fill,ink,k);}
  tubePath(p,r=.07){const c=this.c;c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],d=p[i+1],l=min(hypot(a[0]-b[0],a[1]-b[1]),hypot(d[0]-b[0],d[1]-b[1]))*.6;const q=min(r,l);const A=hypot(a[0]-b[0],a[1]-b[1])||1,D=hypot(d[0]-b[0],d[1]-b[1])||1;c.lineTo(b[0]+(a[0]-b[0])/A*q,b[1]+(a[1]-b[1])/A*q);c.quadraticCurveTo(b[0],b[1],b[0]+(d[0]-b[0])/D*q,b[1]+(d[1]-b[1])/D*q);}const e=p[p.length-1];c.lineTo(e[0],e[1]);}
  tube(p,w,fill,cap='round'){const c=this.c;this.tubePath(p);c.lineCap=cap;c.strokeStyle=INK;c.lineWidth=w+2*this.lw;c.stroke();c.lineCap='round';c.strokeStyle=fill;c.lineWidth=w;c.stroke();}
}
function ik(a,t,l1,l2,pole){let d=[t[0]-a[0],t[1]-a[1],t[2]-a[2]],L=hypot(...d)||1e-6;const mx=(l1+l2)*.998;if(L>mx){t=[a[0]+d[0]/L*mx,a[1]+d[1]/L*mx,a[2]+d[2]/L*mx];d=d.map(x=>x*mx/L);L=mx;}const n=d.map(x=>x/L),k=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-k*k)),dp=pole[0]*n[0]+pole[1]*n[1]+pole[2]*n[2];let p=pole.map((x,i)=>x-dp*n[i]);const pl=hypot(...p)||1;return[[0,1,2].map(i=>a[i]+n[i]*k+p[i]/pl*h),t];}
export const FACE={eye:'dot',gx:0,gy:0,blink:0,by:0,ba:0,smile:.35,open:0,mw:15,blush:0,sweat:0,fog:0};
export const basePose=()=>({yaw:40,hipU:0,hipF:0,hipS:0,lean:2,head:0,tilt:0,nod:0,face:{...FACE},L:{f:0,u:0,p:0},R:{f:0,u:0,p:0},aL:{a:4,b:12,o:7},aR:{a:4,b:12,o:7}});

/* ---------- caminata: pies plantados en función de la distancia recorrida ---------- */
export function walk(def,dist,st='normal',o={}){
  const S={normal:{s:1.12,du:.60,arm:26,lean:3,bob:.022,lift:.10},maleta:{s:1.04,du:.62,arm:22,lean:6,bob:.02,lift:.09},nervioso:{s:.72,du:.64,arm:10,lean:-1,bob:.012,lift:.06},frio:{s:.62,du:.66,arm:4,lean:9,bob:.012,lift:.05}}[st];
  const leg=(def.leg||.8)/.8,s=S.s*leg*(o.k||1),p=dist/s,P=basePose(),half=s*S.du/2;
  const foot=ph=>{ph=((ph%1)+1)%1;if(ph<S.du){const q=ph/S.du,f=half-2*half*q;const pt=q<.14?mix(17,0,q/.14):q>.62?-46*ss(.62,1,q):0;let df=0,du=0;if(pt<0){const a=-pt*R,b=.115;df=b-(b*cos(a)-(.07*sin(a)))+0;du=b*sin(a)+.07*cos(a)-.07;df=b-(b*cos(a)+.07*sin(a))+.14*sin(a);}else if(pt>0){const a=pt*R;du=.055*sin(a);}return{f:f+df,u:du,p:pt};}
    const q=(ph-S.du)/(1-S.du),e=q<.5?2*q*q:1-2*(1-q)*(1-q),e2=mix(q,e,.7);const a0=46*R,f0=-half+.115-(.115*cos(a0)+.07*sin(a0))+.14*sin(a0),u0=.115*sin(a0)+.07*cos(a0)-.07;return{f:mix(f0,half,e2),u:mix(u0,.016,ss(0,.8,q))+S.lift*sin(PI*min(1,q*1.12))*(q<.9?1:(1-q)*10*sin(PI*1)||0+max(0,1-(q-.9)*10)),p:q<.45?mix(-46,8,ss(0,.45,q)):mix(8,17,ss(.45,1,q))};};
  P.L=foot(p);P.R=foot(p+.5);const c=cos(4*PI*(p-S.du/2));P.hipU=-.045*leg-S.bob*c*-1-(st==='frio'?.03:0);P.hipU=-.04*leg+S.bob*cos(4*PI*(p-S.du/2));P.hipS=.014*cos(TAU*(p-S.du/2));
  const w=cos(TAU*(p));P.aL={a:-S.arm*w+4,b:20+12*max(0,-w),o:7};P.aR={a:S.arm*w+4,b:20+12*max(0,w),o:7};P.lean=S.lean+1.2*cos(4*PI*p+.6);P.tilt=1.6*sin(TAU*p-.5);P.nod=1.2*sin(4*PI*p-.9);P.twist=5*w;
  if(st==='maleta'){P.aR={a:-36+2*w,b:-6,o:11};P.bag={hand:1,s:-.24,h:.60,handle:.40};}
  if(st==='nervioso'){P.aL.b=62;P.aR.b=62;P.aL.a+=14;P.aR.a+=14;P.face.ba=-.8;P.face.by=.012;P.face.smile=-.25;}
  if(st==='frio'){P.aL={t:[.17,-.21+.006*sin(dist*60),-.10]};P.aR={t:[.19,-.27,.10]};P.shrug=.035;P.face.ba=-.7;P.face.smile=-.5;P.face.mw=11;}
  return P;}

/* ---------- pelo ---------- */
export const HAIR={
  // copiado de sus fotos: casi negro, con volumen, flequillo de lado hasta las gafas y puntas en la nuca
  wolf:(c='#231b19',c2='#5d4a43')=>{const k=[];const r=rng(11);
    for(const a of[-165,-120,-75,-30,15,60,105,150])k.push([a,70,a+20,50+r()*8,1.27+r()*.05,.034]);
    for(const a of[74,90,106,124,142,160,178,-74,-90,-106,-124,-142,-160])k.push([a,30,a+(a>0?4:-4),4-r()*9,1.25+r()*.06,.046]);
    for(const a of[112,128,144,160,176,-112,-128,-144,-160,-176])k.push([a,4,a+(a>0?-4:4),-33-r()*8,1.20+r()*.12,.038]);
    for(const[a,e,w]of[[-52,20,.034],[-43,31,.036],[-33,27,.030],[-22,38,.038],[-11,30,.028],[1,40,.038],[12,33,.028],[24,41,.036],[35,34,.030],[48,24,.032]])k.push([a*.55+30,62,a-4,e,1.10,w]);
    for(const s of[1,-1])k.push([s*58,44,s*69,3,1.08,.030]);
    return{c,c2,vol:1.21,line:[[0,50],[40,44],[60,29],[78,8],[98,0],[122,-18],[180,-28]],k,shine:1};},
  short:(c='#2b211c',o={})=>{const k=[],r=rng(o.s||3);for(let a=-60;a<=60;a+=20)k.push([a*.8+8,58,a-6,30+r()*7,1.05,.05]);return{c,e:1,line:[[0,38],[50,32],[74,6],[100,-6],[116,-34],[180,-44]],k};},
  largo:(c='#3a241a',o={})=>{const k=[],L=o.l||1.7;for(let a=84;a<=180;a+=12){k.push([a,24,a,-48,L,.066]);if(a<180)k.push([-a,24,-a,-48,L,.066]);}for(const s of[1,-1])k.push([s*64,44,s*76,-20,1.12,.040]);for(const a of[-40,-24,-8,10,26,42])k.push([4,66,a,30,1.05,.05]);return{c,line:[[0,46],[42,38],[62,22],[80,-6],[94,-30],[180,-45]],k};},
  bob:(c='#1f1a19')=>{const k=[];for(let a=84;a<=180;a+=12){k.push([a,24,a,-38,1.26,.066]);if(a<180)k.push([-a,24,-a,-38,1.26,.066]);}for(const s of[1,-1])k.push([s*66,40,s*78,-28,1.14,.045]);for(let a=-42;a<=42;a+=14)k.push([a*.8,60,a,29,1.05,.046]);return{c,line:[[0,40],[45,34],[62,20],[80,-8],[94,-28],[180,-30]],k};},
  mono:(c='#241a16')=>({c,e:1,line:[[0,40],[50,33],[74,8],[100,-4],[116,-30],[180,-42]],k:[],bun:1}),
  cola:(c='#4b2e1e')=>({c,e:1,line:[[0,40],[50,33],[74,8],[100,-4],[116,-30],[180,-42]],k:[[-20,60,-46,18,1.05,.05],[10,62,40,24,1.05,.05]],pony:1}),
  rizo:(c='#221814')=>({c,line:[[0,34],[50,28],[74,2],[100,-20],[118,-36],[180,-46]],k:[],curl:1,e:1}),
  canas:(c='#c9c5bd')=>({c,e:1,line:[[0,46],[45,40],[72,8],[100,-4],[116,-32],[180,-42]],k:[]}),
  calvo:(c='#8f8981')=>({c,e:1,line:[[0,88],[60,60],[78,10],[100,-2],[116,-28],[180,-38]],k:[]}),
};
/* ---------- persona ---------- */
export function person(pen,D,P,o={}){
  const c=pen.c,y=((P.yaw%360)+360)%360*R,sy=sin(y),cy=cos(y),K=o.k??.12; // K: cuánto baja en pantalla lo que está más cerca
  const leg=D.leg||.8,tor=D.tor||.47,sh=(D.sh||.165),hipW=D.hip||.07,r=D.r||.18,F=P.face,k0=P.root||[0,0,0];
  const SK=D.skin||SKIN;
  const pr=(f,u,s)=>{const d=f*cy-s*sy;return[f*sy+s*cy,u-d*K,d];};
  const hipU=leg+.07+P.hipU+k0[1],hF=P.hipF+k0[0],hS=(P.hipS||0)+k0[2],ln=P.lean*R,tw=(P.twist||0)*R;
  const sp=t=>[hF+sin(ln)*tor*t,hipU+cos(ln)*tor*t,hS*(1-t*.6)]; // columna
  const shr=P.shrug||0,T=D.top||{},len=T.len||0;
  // piernas
  const legs=[['L',1],['R',-1]].map(([k,s])=>{const g=P[k],h=[hF,hipU,hS+s*hipW],a=[g.f,(g.y||0)+.07+g.u,(g.s??s*hipW*1.05)];const[kn,an]=ik(h,a,leg*.5,leg*.5,g.pole||[1,.0,s*.12]);return{s,h,kn,an,p:g.p||0,d:(-s*hipW*sy)*2+((kn[0]+an[0])*.5*cy)};}).sort((a,b)=>a.d-b.d);
  const shoe=l=>{const a=l.p*R,ca=cos(a),sa=sin(a),pt=(f,u,s)=>{const F2=f*ca-u*sa,U=f*sa+u*ca;const q=pr(l.an[0]+F2,l.an[1]+U,l.an[2]+s);return q;};const lo=[],up=[],so=[];for(let i=0;i<14;i++){const t=i/14*TAU,C=cos(t),Sn=sin(t);lo.push(pt(.052+.118*C,-.062,.05*Sn));so.push(pt(.052+.118*C,-.04,.05*Sn));up.push(pt(.045+.108*C,-.028,.046*Sn),pt(-.005+.052*C,D.boot?.075:.02,.042*Sn));}
    pen.poly(hull([...lo,...so,...up]));pen.fs(D.shoe||'#f4f2ee');pen.poly(hull([...lo,...so]));c.fillStyle=D.sole||'#ffffff';c.fill();c.strokeStyle=INK;c.lineWidth=pen.lw*.45;c.stroke();};
  const drawLeg=l=>{const a=pr(...l.h),b=pr(...l.kn),e=pr(...l.an);shoe(l);pen.tube([a,b,[e[0],e[1]+(D.boot?.05:.01)]],D.legW||.072,D.bare?SK:D.pants||'#3d4a63');if(D.baggy){const w=(D.legW||.072)/2,dx=e[0]-b[0],dy=e[1]-b[1],q=hypot(dx,dy)||1,nx=-dy/q,ny=dx/q,at=(t,o)=>[b[0]+dx*t+nx*w*o,b[1]+dy*t+ny*w*o];for(const[t,s2]of[[.80,1],[.93,-1]])pen.curve([at(t+.05,s2*.95),at(t-.03,s2*.35),at(t+.02,-s2*.35)],.62);pen.curve([at(-.02,.9),at(.06,.4),at(.02,.0)],.55);}};
  // brazos
  const arms=[['aL',1],['aR',-1]].map(([k,s])=>{const g=P[k],b=sp(.93),S=[b[0]+s*sin(tw)*sh*-1,b[1]+shr*.8,b[2]+s*sh*.93],L=D.arm||.265;let t;if(g.t)t=[S[0]+g.t[0],S[1]+g.t[1],S[2]+g.t[2]*1];else if(g.w)t=g.w;else{const a=g.a*R,e=a+g.b*R,q=(g.o||0)*R;t=[S[0]+L*(sin(a)+sin(e)),S[1]-L*(cos(a)+cos(e))*cos(q),S[2]+s*L*2*sin(q)];}
    const[el,h]=ik(S,t,L,L,g.pole||[-1,-.35,s*.35]);return{k,s,S,el,h,d:-s*sy+(h[0]-S[0])*cy*.9+(g.front?3:0),g};}).sort((a,b)=>a.d-b.d);
  const W=t=>{const lv=T.shape||[[0,.150,.115],[.2,.148,.112],[.6,.150,.108],[.86,.166,.105],[.96,.130,.088],[1.03,.052,.05]];let i=0;while(i<lv.length-2&&t>lv[i+1][0])i++;const a=lv[i],b=lv[i+1],q=clamp((t-a[0])/(b[0]-a[0])),f=T.fat||1;return[mix(a[1],b[1],q)*f*(sh/.165),mix(a[2],b[2],q)*f];};
  const t0=-(.1+len)/tor*1;
  const surf=(t,th)=>{const w=W(max(0,t)),b=sp(t),q=th*R;return[...pr(b[0]+w[1]*cos(q),b[1]+(t>.8?shr*(t-.8)*5*.8:0),b[2]+w[0]*sin(q)),cos(q+y)];};
  const drawTorso=()=>{const l=[],rr=[];const N=11;for(let i=0;i<=N;i++){const t=mix(t0,1.03,i/N),w=W(max(0,t)),b=sp(t),h=hypot(w[0]*cy,w[1]*sy)*(T.flare&&t<.25?1+(.25-t)*T.flare:1),m=pr(b[0],b[1]+(t>.8?shr*(t-.8)*4:0),b[2]);l.push([m[0]-h,m[1]]);rr.push([m[0]+h,m[1]]);}
    const m=[(l[0][0]+rr[0][0])/2,l[0][1]-.022];const p=[...l.reverse(),m,...rr];pen.smooth(p);pen.fs(T.c||'#888');c.save();pen.smooth(p);c.clip();deco(p);c.restore();};
  const band=(t,w,col)=>{const pts=[];for(let i=0;i<=8;i++){const a=-90+180*i/8;const q=surf(t,a-y/R);pts.push([q[0]*1.02,q[1]-.012*cos(a*R)]);}c.lineCap='butt';pen.curve(pts,w/pen.lw,col);c.lineCap='round';};
  const fl=(a,col=INK,w=.8)=>{const q=a.map(([t,th])=>surf(t,th));if(q.every(p=>p[2+1]>-.12))pen.curve(q.map(p=>[p[0],p[1]]),w,col);};
  const fp=(a,fill,w=.7)=>{const q=a.map(([t,th])=>surf(t,th));if(q.filter(p=>p[3]>-.05).length>=q.length*.6){pen.poly(q);if(fill){c.fillStyle=fill;c.fill();}if(w){c.strokeStyle=INK;c.lineWidth=pen.lw*w;c.stroke();}}};
  const deco=()=>{const k=T.k;
    if(T.stripes){for(let i=0;i<T.stripes.length*4;i++){const t=mix(t0,1,i/(T.stripes.length*4));const s=T.stripes[i%T.stripes.length];if(s)band(t,tor*.09,s);}}
    if(T.belt)band(.02,.03,T.belt);
    if(k==='hoodie'){fp([[.02,-58],[.02,58],[.2,50],[.36,30],[.36,-30],[.2,-50]],null);if(D.baggy){band(t0+.05,.055,T.c2);band(t0+.13,.007,INK);}else band(t0+.10,.012,T.c2);fl([[.93,-20],[.8,-19],[.68,-20]],T.cord||'#fff',.9);fl([[.93,20],[.8,19],[.7,20]],T.cord||'#fff',.9);}
    if(k==='chaqueta'||k==='puffer'||k==='abrigo'){if(k==='puffer')for(const t of[.0,.2,.4,.6,.8]){const pts=[];for(let i=0;i<=8;i++){const a=-90+180*i/8,q=surf(t,a-y/R);pts.push([q[0]*1.03,q[1]-.016*cos(a*R)]);}pen.curve(pts,.6,T.c2);}
      if(T.in)fp([[1.05,-34],[.62,-3],[.62,3],[1.05,34]],T.in,.6);fl([[t0,0],[.3,0],[T.in?.62:1,0]],INK,.75);fl([[.12,46],[.26,38]],INK,.7);fl([[.12,-46],[.26,-38]],INK,.7);}
    if(k==='camisa'||k==='oficial'){fl([[t0,0],[.5,0],[.95,0]],INK,.5);if(T.tie)fp([[.95,-9],[.45,-10],[.36,0],[.45,10],[.95,9]],T.tie,.5);fp([[1.03,-40],[.8,-16],[.93,0]],T.collar||T.c,.6);fp([[1.03,40],[.8,16],[.93,0]],T.collar||T.c,.6);}
    if(T.vest){const v=T.vest;for(const s of[1,-1]){fp([[t0-.1,s*2],[.1,s*2],[.55,s*5],[.98,s*34],[1.0,s*62],[.82,s*88],[.3,s*92],[t0-.1,s*92]],v,.7);fp([[t0-.1,s*180],[.3,s*180],[1.0,s*180],[1,s*118],[.82,s*92],[.3,s*90],[t0-.1,s*90]],v,0);}
      if(T.ref){band(.14,.036,T.ref);band(.42,.036,T.ref);}if(T.pouch){fp([[.1,24],[.1,58],[.3,56],[.3,24]],T.pouch,.6);fp([[.1,-24],[.1,-58],[.3,-56],[.3,-24]],T.pouch,.6);fp([[.62,22],[.62,48],[.74,46],[.74,22]],T.tag||'#e9e9e9',.5);fl([[.62,-24],[.62,-50]],INK,.6);}}
    if(T.badge)fp([[.60,24],[.60,42],[.72,42],[.72,24]],T.badge,.5);
    if(k==='navidad'){band(.72,.05,T.c2);band(.72,.018,T.c);band(.28,.03,T.c2);fp([[.34,-24],[.34,24],[.62,0]],'#2f7d4a',.5);}
    if(k==='sueter'){band(t0+.06,.02,T.c2);band(.96,.03,T.c2);}
    if(T.logo)fp([[.44,-20],[.44,20],[.64,20],[.64,-20]],T.logo,.5);};
  const skirt=()=>{const a=pr(...sp(.06)),L=D.skirt.l,b=[hF*1.0+(P.sit?0:0),hipU-L,hS],q=pr(...b),w=hypot(.145*cy,.11*sy),w2=hypot((D.skirt.w||.17)*cy,(D.skirt.w||.17)*.8*sy)+abs(P.L.f-P.R.f)*.18*abs(sy);pen.poly([[a[0]-w,a[1]],[a[0]+w,a[1]],[q[0]+w2,q[1]],[q[0],q[1]-.015],[q[0]-w2,q[1]]]);pen.fs(D.skirt.c);};
  // mochila
  const pack=()=>{const g=D.pack,b=sp(.62),wd=hypot(.135*cy,.085*sy),m=pr(b[0]-.115-.075,b[1]+.01+(P.pk||0),b[2]),h=.185,x=m[0],Y=m[1];const q=[];for(let i=0;i<40;i++){const a=i/40*TAU,e=.45,C=cos(a),S=sin(a);q.push([x+wd*Math.sign(C)*abs(C)**e,Y+h*Math.sign(S)*abs(S)**(S>0?.62:.4)]);}pen.poly(q);pen.fs(g.c);
      c.save();pen.poly(q);c.clip();const sx=x-sy*.055;pen.curve([[x-wd*1.1,Y+h*.3],[x,Y+h*.22],[x+wd*1.1,Y+h*.3]],.5,g.c2);if(cy<.35){const w2=abs(cy)*.095+abs(sy)*.03,px=x-(sy)*(.062);pen.poly([[px-w2,Y-h*.75],[px+w2,Y-h*.75],[px+w2,Y+h*.02],[px-w2,Y+h*.02]]);c.strokeStyle=g.c2;c.lineWidth=pen.lw*.7;c.stroke();pen.line([[px-w2*.7,Y-h*.12],[px+w2*.7,Y-h*.12]],.7,g.c3||'#c9c9c9');}c.restore();
      pen.curve([[x-.03,Y+h],[x,Y+h+.045],[x+.03,Y+h]],1.1);};
  const strap=s=>{const q=[[1.0,s*62],[.9,s*46],[.7,s*42],[.45,s*62],[.36,s*88]].map(([t,th])=>surf(t,th));if(q[1][3]>-.1||q[2][3]>0){const p=q.filter(a=>a[3]>-.25).map(a=>[a[0],a[1]]);if(p.length>2){pen.curve(p,.034/pen.lw+1.5,INK);pen.curve(p,.034/pen.lw,D.pack.c);pen.curve(p,.35,D.pack.c2);}}};
  const drawArm=a=>{const g=a.g,p=[pr(...a.S),pr(...a.el),pr(...a.h)];if(a.k==='aR'&&P.caseR&&a.d<0)0;
    const ql=D.baggy?.60:.9,col=D.sleeve||T.c,q=[p[0],p[1],[mix(p[1][0],p[2][0],ql),mix(p[1][1],p[2][1],ql)]];if(g.under)g.under(pen,p[2],pr);
    if(T.short){pen.tube([p[0],p[1],p[2]],.045,SK);pen.tube([p[0],[mix(p[0][0],p[1][0],.75),mix(p[0][1],p[1][1],.75)]],.068,col);}else{pen.tube(q,D.armW||.06,col);if(T.ref&&T.sleeveRef){const m=[mix(p[1][0],p[2][0],.35),mix(p[1][1],p[2][1],.35)],m2=[mix(p[1][0],p[2][0],.55),mix(p[1][1],p[2][1],.55)];c.lineCap='butt';pen.line([m,m2],.06/pen.lw,T.ref);c.lineCap='round';}
      const e=q[2],dx=p[2][0]-p[1][0],dy=p[2][1]-p[1][1],L=hypot(dx,dy)||1;if(D.baggy&&L>.03){const ux=dx/L,uy=dy/L,w=.034,cu=[mix(p[1][0],p[2][0],.74),mix(p[1][1],p[2][1],.74)];c.lineCap='butt';pen.line([[cu[0]-ux*.004,cu[1]-uy*.004],[cu[0]+ux*.052,cu[1]+uy*.052]],(w*2)/pen.lw+2);pen.line([[cu[0]+ux*.005,cu[1]+uy*.005],[cu[0]+ux*.043,cu[1]+uy*.043]],(w*2)/pen.lw,T.c2);c.lineCap='round';const g=[mix(p[1][0],p[2][0],.45),mix(p[1][1],p[2][1],.45)];pen.curve([[g[0]-uy*.045,g[1]+ux*.045],[g[0]-uy*.012-ux*.012,g[1]+ux*.012-uy*.012],[g[0]+uy*.012,g[1]-ux*.012]],.6);}else if(L>.03&&T.c2)pen.line([[e[0]-dx/L*.012-dy/L*.028,e[1]-dy/L*.012+dx/L*.028],[e[0]-dx/L*.012+dy/L*.028,e[1]-dy/L*.012-dx/L*.028]],.8,INK);}
    if(g.item)g.item(pen,p[2],pr,p);if(!g.hide)pen.circ(p[2][0],p[2][1],D.glove?.036:.031,D.glove||SK);if(g.over)g.over(pen,p[2],pr,p);};
  // cabeza
  const top=sp(1.0),nk=pr(top[0]+.012+(P.headF||0),top[1]+shr*.3,top[2]),hc=[nk[0]+sin(ln)*.05,nk[1]+.055+r*.98-(P.duck||0)];
  const yh=y+(P.head||0)*R,A=(az,el,q=1)=>{az*=R;el*=R;const X=cos(el)*sin(az),Y=sin(el),Zz=cos(el)*cos(az),n=(P.nod||0)*R,Y2=Y*cos(n)+Zz*sin(n),Z2=Zz*cos(n)-Y*sin(n),cY=cos(yh),sY=sin(yh);return[r*q*(X*cY+Z2*sY),r*q*Y2,Z2*cY-X*sY];};
  const H=D.hair||HAIR.short(),lineEl=az=>{az=abs(((az+540)%360)-180);const l=H.line;let i=0;while(i<l.length-2&&az>l[i+1][0])i++;const q=clamp((az-l[i][0])/(l[i+1][0]-l[i][0]));return mix(l[i][1],l[i+1][1],q);};
  const leaf=k=>{const a=A(k[0],k[1],.98),b=A(k[2]+(P.sw||0),k[3]+(P.sv||0)*160,k[4]),dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy)||1e-4,w=k[5]*(r/.18),nx=-dy/L*w,ny=dx/L*w,sg=dx>=0?1:-1;const ox=sg*Math.abs(dy)*.12,oy=.02;c.moveTo(a[0]-nx,a[1]-ny);c.quadraticCurveTo(a[0]+dx*.55-nx*.95+ox,a[1]+dy*.55-ny*.95+oy,b[0],b[1]);c.quadraticCurveTo(a[0]+dx*.45+nx*.95+ox*.3,a[1]+dy*.45+ny*.95,a[0]+nx,a[1]+ny);c.closePath();return[a,b];};
  const under=D.hat&&D.hat.k!=='gorra';const locks=(front)=>{const L=H.k.filter(k=>{if(under&&k[1]>40)return false;const d=(A(k[0],k[1])[2]+A(k[2],k[3])[2]*1.4);return front?d>-.12:d<=-.12;});if(!L.length)return;for(const st of[1,0])for(const k of L){c.beginPath();leaf(k);if(st){c.strokeStyle=INK;c.lineWidth=2*pen.lw;c.stroke();}else{c.fillStyle=H.c;c.fill();}}
    if(H.c2)for(let i=0;i<L.length;i+=2){const k=L[i],a=A(k[0],k[1]),b=A(k[2],k[3],k[4]);pen.line([[mix(a[0],b[0],.4),mix(a[1],b[1],.4)],[mix(a[0],b[0],.78),mix(a[1],b[1],.78)]],.55,H.c2);}};
  const capPath=(f,rad)=>{const yd=yh/R,p=[];for(let i=0;i<=24;i++){const az=-90+180*i/24-yd,q=A(az,f(az),rad);p.push([q[0],q[1]]);}const e=(f(90-yd)+(P.nod||0)*cos((90-yd)*R))*R,s=(f(-90-yd)+(P.nod||0)*cos((-90-yd)*R))*R;for(let i=0;i<=24;i++){const a=mix(e,PI-s,i/24);p.push([r*rad*cos(a),r*rad*sin(a)]);}return p;};
  const facePath=()=>{if(!D.jaw){c.beginPath();c.arc(0,0,r,0,TAU);return;}const j=D.jaw,q=sin(yh)*.10*r,b=-r*1.07;c.beginPath();c.arc(0,0,r,0,PI,false);c.bezierCurveTo(-r*1.0,-r*.50,q-r*(.62-j*.2),b,q,b);c.bezierCurveTo(q+r*(.62-j*.2),b,r*1.0,-r*.50,r,0);c.closePath();};
  const drawHead=()=>{c.save();pen.tube([[nk[0]*1,nk[1]-.04],[hc[0],hc[1]-r*.7]],.05,SK,'butt');if(T.hood>1){const w=.082+.02*abs(cy),x=nk[0]-sy*.012,Y=nk[1]-.004;pen.smooth([[x-w,Y+.030],[x-w*.98,Y-.030],[x-w*.4+sy*.02,Y-.062],[x+sy*.03,Y-.070],[x+w*.4+sy*.02,Y-.062],[x+w*.98,Y-.030],[x+w,Y+.030],[x+w*.55,Y+.004],[x+sy*.02,Y-.016],[x-w*.55,Y+.004]]);pen.fs(T.c);}if(D.scarf){c.save();pen.ell(nk[0],nk[1]+.012,.098,.045,D.scarf.c);pen.curve([[nk[0]-.08,nk[1]+.02],[nk[0],nk[1]-.014],[nk[0]+.08,nk[1]+.02]],.6,D.scarf.c2);const t=surf(.95,28);if(t[3]>-.2){pen.poly([[t[0]-.035,nk[1]-.01],[t[0]+.035,nk[1]-.01],[t[0]+.045+(P.wind||0)*.1,nk[1]-.21],[t[0]-.03+(P.wind||0)*.1,nk[1]-.21]]);pen.fs(D.scarf.c);pen.line([[t[0]-.02,nk[1]-.16],[t[0]+.03,nk[1]-.16]],.7,D.scarf.c2);}c.restore();}
    c.translate(hc[0],hc[1]+(D.mio||D.pa?r*.17:0));c.rotate(-(P.tilt||0)*R);
    if(D.pa){headPapa(pen,r,yh,P,F);c.restore();return;}
    if(D.mio){headYo(pen,r,yh,P,F,D);c.restore();return;}
    if(!D.hatFull){locks(false);}
    if(H.bun){const q=A(180,38,1.22);if(q[2]<=.2)pen.circ(q[0],q[1],r*.36,H.c);}if(H.pony){const a=A(180,32,1.05),b=A(180,-25,1.75+(P.sway||0));pen.poly([[a[0]-.03,a[1]+.03],[a[0]+.03,a[1]-.01],[b[0]*1.0+.02,b[1]-.06],[b[0]-.02,b[1]+.02]]);pen.smooth([[a[0],a[1]+.05],[b[0]*.8,b[1]+.1],[b[0],b[1]-.08],[b[0]*.6,b[1]-.02],[a[0],a[1]-.04]]);pen.fs(H.c);}
    if(H.curl&&!D.hat)for(const st of[1,0])for(let i=0;i<26;i++){const q=A(i*137.5,-12+((i*53)%100),1.02);if(st)pen.circ(q[0],q[1],r*.3,null);else{c.beginPath();c.arc(q[0],q[1],r*.3,0,TAU);c.fillStyle=H.c;c.fill();}}
    // orejas
    for(const s of[1,-1]){const q=A(s*90,-3,1.0);if(abs(q[0])>r*.55||q[2]>0)if(q[2]>-.55){pen.ell(q[0],q[1],.03*max(.45,abs(sin(yh+s*90*R)))+.004,.036,SK,INK,.9);}}
    facePath();pen.fs(SK);
    c.save();facePath();c.clip();
    if(D.moles)for(const[a,e]of D.moles){const q=A(a,e);if(q[2]>.12){c.fillStyle='#6b4433';c.beginPath();c.ellipse(q[0],q[1],.0062*max(.5,q[2]),.0062,0,0,TAU);c.fill();}}
    if(F.blush)for(const s of[1,-1]){const q=A(s*38,-17);if(q[2]>0){c.fillStyle=`rgba(236,120,110,${.55*F.blush})`;c.beginPath();c.ellipse(q[0],q[1],.036*max(.3,q[2]),.022,0,0,TAU);c.fill();}}
    if(D.beard){const yd=yh/R,f=az=>{az=abs(((az+540)%360)-180);return az<22?-19:az<75?mix(-19,-6,(az-22)/53):mix(-6,14,clamp((az-75)/20));},p=[];for(let i=0;i<=28;i++){const az=-90+180*i/28-yd,w=abs(((az+540)%360)-180);const q=A(az,w>100?-60:f(az));p.push([q[0]*1.02,q[1]]);}for(let i=0;i<=16;i++){const t=-i/16*PI;p.push([r*1.1*cos(t),r*1.1*sin(t)]);}pen.poly(p);c.fillStyle=D.beard;c.fill();c.strokeStyle=INK;c.lineWidth=pen.lw*.5;c.stroke();}
    // boca
    {const w=F.mw,e=-31+(D.beard?-2:0),n=7,u=[],l=[],yn=((yh/R+540)%360+360)%360-180,cor=abs(yn)>46&&abs(yn)<112?-Math.sign(yn)*(abs(yn)-46)*.42:0;for(let i=0;i<=n;i++){const x=i/n*2-1,q=A(x*w+cor,e);if(q[2]<-.02)continue;const cv=(x*x-.45)*F.smile*.045,wv=(F.wavy||0)*sin(x*8+ (F.wt||0))*.008;u.push([q[0],q[1]+cv+wv+F.open*.018*(1-x*x)]);l.push([q[0],q[1]+cv+wv-F.open*.055*(1-x*x)]);}
      if(u.length>1){if(D.beard&&F.open<.05){pen.curve(u,3.0,SK);}if(F.open>.05){pen.poly([...u,...l.reverse()]);c.fillStyle='#7c2328';c.fill();c.strokeStyle=INK;c.lineWidth=pen.lw*.9;c.stroke();}else{pen.curve(u,1.0);if(D.lips&&u.length>5&&F.smile>=0&&!F.wavy){const m=u.slice(2,-2);pen.curve(m.map(q=>[q[0],q[1]-.019]),.7,D.lips);}}}}
    {const q=A(0,-9,1);if(q[2]>.1){const g=abs(sin(yh))>.25?Math.sign(sin(yh)):1;pen.curve([[q[0]-g*.004,q[1]+.022],[q[0]+g*.018,q[1]+.002],[q[0]-g*.004,q[1]-.006]],.75,F.cold?'#c0392b':INK);}}
    c.restore();
    // ojos y gafas
    const lens=(lx,ly)=>{if(!D.glasses.big){c.roundRect(-lx,-ly,lx*2,ly*2,.034);return;}c.moveTo(-lx*.80,ly);c.lineTo(lx*.80,ly);c.quadraticCurveTo(lx*1.03,ly,lx,ly*.55);c.bezierCurveTo(lx*1.0,-ly*.45,lx*.86,-ly,lx*.12,-ly);c.lineTo(-lx*.12,-ly);c.bezierCurveTo(-lx*.86,-ly,-lx*1.0,-ly*.45,-lx,ly*.55);c.quadraticCurveTo(-lx*1.03,ly,-lx*.80,ly);c.closePath();};
    const G=D.glasses;for(const s of[1,-1]){const az=s*(G?25:23),q=A(az,3);if(q[2]<.06)continue;const k=max(.22,q[2])**.8;const lx=G&&G.big?.0655:.056,ly=G&&G.big?.056:.05;
      if(G){c.save();c.translate(q[0],q[1]);c.scale(k,1);c.beginPath();lens(lx,ly);c.restore();c.fillStyle=G.tint||'rgba(214,232,245,.55)';c.fill();if(F.glow){c.fillStyle=`rgba(70,150,255,${F.glow})`;c.fill();}}
      if(G&&G.refl&&!F.fog){c.save();c.save();c.translate(q[0],q[1]);c.scale(k,1);c.beginPath();lens(lx,ly);c.restore();c.clip();c.fillStyle=G.refl;c.beginPath();c.moveTo(q[0]+lx*.42*k,q[1]-ly*.18);c.lineTo(q[0]+lx*.72*k,q[1]-ly*.12);c.lineTo(q[0]+lx*.66*k,q[1]-ly*.80);c.lineTo(q[0]+lx*.36*k,q[1]-ly*.84);c.closePath();c.fill();c.restore();}
      const b=F.blink,ex=q[0]+F.gx*.02*k,ey=q[1]+F.gy*.018,E=F.eye;
      if(E==='happy')pen.curve([[ex-.026*k,ey-.008],[ex,ey+.030],[ex+.026*k,ey-.008]],1.15);else if(b>.6)pen.curve([[ex-.024*k,ey],[ex,ey-.012],[ex+.024*k,ey]],1.05);
      else{const big=E==='wide'?1.35:1;if(E==='wide'&&!G)pen.ell(q[0],q[1],.036*k,.042,'#fff',INK,.5);c.fillStyle=INK;c.beginPath();c.ellipse(ex,ey,.0175*k*(E==='wide'?.9:1),.026*big*(1-b*.8)*(E==='wide'?.75:1),0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ex+.006*k,ey+.010,.0062*max(.6,k),0,TAU);c.fill();if(D.lids&&E!=='wide')pen.curve([[ex-.027*k,ey+.019],[ex,ey+.037-.02*b],[ex+.027*k,ey+.019]],.55);}
      if(G){if(F.fog){c.save();c.translate(q[0],q[1]);c.scale(k,1);c.beginPath();lens(lx,ly);c.restore();c.fillStyle=`rgba(238,244,248,${F.fog*.93})`;c.fill();}
        c.save();c.translate(q[0],q[1]);c.scale(k,1);c.beginPath();lens(lx,ly);c.restore();c.strokeStyle=INK;c.lineWidth=pen.lw*.95;c.stroke();pen.line([[q[0]-lx*.55*k,q[1]+ly*.15],[q[0]-lx*.2*k,q[1]+ly*.6]],.55,'rgba(255,255,255,.9)');
        const e=A(s*52,5,1.0),er=A(s*84,3,1.0);if(e[2]>-.2){const ox=q[0]+(s*cos(yh)>0||true?Math.sign((e[0]-q[0])||s):s)*lx*k;pen.line([[ox,q[1]+.012],[er[0],er[1]]],.9);}}}
    if(G){const a=A(25,4),b=A(-25,4),m=A(0,6,1.02);if(m[2]>0){const p=[];if(b[2]>.06)p.push([b[0]+.06*max(.22,b[2])**.8,b[1]]);p.push([m[0],m[1]+.004]);if(a[2]>.06)p.push([a[0]-.06*max(.22,a[2])**.8,a[1]]);if(p.length>1)pen.line(p,.95);}}
    // pelo delantero
    if(!D.hatFull){const p=capPath(lineEl,under?1.01:H.vol||1.055);if(H.line[0][1]<85||cos(yh)<.4){for(const st of[1,0]){pen.poly(p);if(st)pen.fs(null);else{c.fillStyle=H.c;c.fill();}}}locks(true);if(H.line[0][1]<85){pen.poly(capPath(lineEl,under?1.005:(H.vol||1.055)-.005));c.fillStyle=H.c;c.fill();}
      if(H.shine&&!under){for(const[a,e,a2,e2]of[[-30,66,-46,44],[-8,64,-16,40],[18,66,30,42],[95,50,102,24],[-95,50,-102,24],[150,50,156,20],[-150,50,-156,20],[180,40,180,8]]){const q=A(a,e,1.03),w=A(a2,e2,1.06);if(q[2]+w[2]>.15)pen.line([[q[0],q[1]],[w[0],w[1]]],.55,H.c2);}}
      if(H.curl&&!D.hat)for(let i=0;i<26;i++){const el=-12+((i*53)%100),az=i*137.5;if(el<lineEl(az)+6)continue;const q=A(az,el,1.02);if(q[2]<0)continue;c.beginPath();c.arc(q[0],q[1],r*.3,0,TAU);c.fillStyle=H.c;c.fill();pen.curve([[q[0]-.02,q[1]],[q[0],q[1]+.022],[q[0]+.02,q[1]]],.45,'#6b5247');}
      if(H.bun){const q=A(180,38,1.22);if(q[2]>.2)pen.circ(q[0],q[1],r*.36,H.c);}}
    if(H.e&&!D.pods)for(const e of[1,-1]){const q=A(e*92,-5,1.0);if(q[2]>.12){const w=.030*q[2]**.5;pen.ell(q[0],q[1],w,.037,SK,INK,.8);pen.curve([[q[0]-w*.35,q[1]+.014],[q[0]+w*.35,q[1]+.004],[q[0]-w*.1,q[1]-.014]],.45);}}
    // sombreros
    const hat=D.hat;if(hat){const f=()=>hat.el??20;
      if(hat.k==='gorro'||hat.k==='santa'){const p=capPath(f,1.12);if(hat.k==='santa'){const tx=-sin(yh)*.10+.13,ty=r*1.25;pen.smooth([[-r*1.0,r*.42],[-r*.8,r*1.2],[tx*.6,r*1.75],[tx+.06,ty],[tx+.03,ty-.05],[r*1.0,r*.42]]);pen.fs(hat.c);pen.circ(tx+.055,ty-.05,.042,'#fff');}else{pen.poly(p);pen.fs(hat.c);for(let i=-3;i<=3;i++){const a=A(i*26-yh/R,30,1.1),b=A(i*22-yh/R,76,1.1);pen.line([a,b],.45,hat.c2);}if(hat.pom)pen.circ(0,r*1.28,.05,hat.pom);}
        const bd=(e)=>{const q=[];for(let i=0;i<=12;i++){const a=A(-92+184*i/12-yh/R,e,1.13);q.push([a[0],a[1]-.018*cos((-92+184*i/12)*R)]);}return q;};const q=bd(f()+4);pen.curve(q,.062/pen.lw+2);pen.curve(q,.062/pen.lw,hat.k==='santa'?'#fff':hat.c2);}
      if(hat.k==='gorra'){const p=capPath(()=>30,1.08);const b=A(0,28,1.75),s1=A(48,28,1.08),s2=A(-48,28,1.08);const vis=cos(yh)>-.35;if(vis&&true){pen.smooth([[s1[0],s1[1]],[b[0]+abs(cos(yh))*.10*1,b[1]-.02],[b[0]-abs(cos(yh))*.10,b[1]-.02],[s2[0],s2[1]]]);}if(cos(yh)<0&&vis)pen.fs(hat.c2||hat.c);pen.poly(p);pen.fs(hat.c);if(vis){pen.smooth([[s1[0],s1[1]+.012],[b[0]+abs(cos(yh))*.10,b[1]-.02],[b[0]-abs(cos(yh))*.10,b[1]-.02],[s2[0],s2[1]+.012]]);pen.fs(hat.c2||hat.c);}}
      if(hat.k==='casco'){pen.poly(capPath(()=>24,1.14));pen.fs(hat.c);for(const s of[1,-1]){const q=A(s*90,0,1.08);if(q[2]>-.5)pen.ell(q[0],q[1],.035,.055,hat.c2);}}}
    // cejas (siempre visibles, como en caricatura)
    for(const s of[1,-1]){const q=A(s*24,25);if(q[2]<.12)continue;const k=max(.35,q[2]),yy=q[1]+F.by+(G?(G.big?.006:.012):0),d=F.ba*.018*s;if(D.browHalo)pen.curve([[q[0]-.031*k,yy-d-.004],[q[0],yy+.006],[q[0]+.031*k,yy+d-.004]],2.7,SK);pen.curve([[q[0]-.03*k,yy-d-.004],[q[0],yy+.006],[q[0]+.03*k,yy+d-.004]],D.browHalo?1.45:1.2);}
    if(D.pods)for(const s of[1,-1]){const q=A(s*88,-7,1.07);if(q[2]>-.08){const l0=pen.lw;pen.lw=l0*.62;pen.tube([[q[0],q[1]],[q[0]+sin(yh)*.012,q[1]-.040]],.014,'#fff');pen.circ(q[0],q[1],.0165,'#fff',INK,1);pen.lw=l0;c.fillStyle='#b9bcc4';c.beginPath();c.arc(q[0]+sin(yh)*.012,q[1]-.043,.005,0,TAU);c.fill();}}
    if(F.sweat){const s=sin(yh)>=0?-1:1,q=A(s*50,30),yy=q[1]-F.sweat*.17,x=q[0]+.0;c.beginPath();c.moveTo(x,yy+.05);c.quadraticCurveTo(x+.028,yy-.002,x,yy-.018);c.quadraticCurveTo(x-.028,yy-.002,x,yy+.05);pen.fs('#8fd0f5',INK,.65);}
    c.restore();};
  if(P.bag&&P.bag.hand){const h=arms.find(a=>a.k==='aR').h,L=P.bag.h+P.bag.handle,q=clamp((h[1]-.05)/L,.3,1),a=Math.acos(q);P.bag={...P.bag,a:a/R,f:h[0]-sin(a)*L+.07*q,s:h[2]};}
  const cs=()=>{if(P.bag)suitcase(pen,pr,P.bag,y);};
  if(P.bag&&(P.bag.f*cy-P.bag.s*sy)<=0)cs();
  const packFront=cy<-.25;if(D.pack&&!packFront)pack();
  arms.filter(a=>a.d<-.15).forEach(drawArm);
  if(T.hood&&cy>-.2)0;
  if(P.sit&&cy>.2){if(!D.skirt||1)drawTorso();legs.forEach(drawLeg);}else{legs.forEach(drawLeg);if(D.skirt)skirt();if(T.hood&&cy>=-.3){const b=sp(.98),m=pr(b[0]-.07,b[1],b[2]);const hb=T.hood>1?1.22:1;pen.ell(m[0],m[1],(.075+.055*abs(cy))*hb,.062*hb,T.c);}drawTorso();}
  if(D.pack){strap(1);strap(-1);}
  if(T.hood&&cy<-.0){const b=sp(.93),m=pr(b[0]-.09,b[1]+.0,b[2]);const hb=T.hood>1?1.2:1;pen.ell(m[0],m[1],(.05+.07*abs(cy))*hb,.075*hb,T.c);}
  if(D.pack&&packFront)pack();
  const hf=arms.filter(a=>a.d>=-.15&&!a.g.top);hf.forEach(drawArm);drawHead();arms.filter(a=>a.d>=-.15&&a.g.top).forEach(drawArm);
  if(P.bag&&(P.bag.f*cy-P.bag.s*sy)>0)cs();
}
/* ---------- maleta amarilla con negro (caja 3D proyectada) ---------- */
export function suitcase(pen,pr,b,y,o={}){const c=pen.c,C=b.c||'#f6c61b',B=b.c2||'#1d1b1a',w=(b.w||.40)/2,d=(b.d||.25)/2,h=b.h||.60,a=(b.a||0)*R,yw=(b.yaw||0)*R; // apoyada en ruedas; a = inclinación
  const T=(f,u,s)=>{const f1=f*cos(yw)-s*sin(yw),s1=f*sin(yw)+s*cos(yw);const F2=f1*cos(a)+u*sin(a),U=-f1*sin(a)+u*cos(a);return pr(b.f+F2,.0+U+(b.u||0)+d*sin(abs(a))*.0+(b.wheel??.05),b.s+s1);};
  const hd=b.handle??.42;if(hd){const p=[T(-d*.55,h,w*.5),T(-d*.55,h+hd,w*.5),T(-d*.55,h+hd,-w*.5),T(-d*.55,h,-w*.5)];pen.tubePath(p,.02);c.strokeStyle=INK;c.lineWidth=pen.lw*1.7;c.stroke();}
  for(const f of[-d*.75,d*.75])for(const s of[-w*.8,w*.8]){const q=T(f,-.02,s);pen.circ(q[0],q[1],.024,'#444');}
  const V=[];for(const f of[-d,d])for(const u of[0,h])for(const s of[-w,w])V.push([f,u,s]);const all=[];const rr=.05;for(const v of V)for(const k of[0,1,2]){const q=v.map((x,i)=>i===k?x-Math.sign(i===1?x-h/2:x)*rr:x);all.push(T(...q));}
  const H=hull(all);pen.poly(H);pen.fs(C);c.save();pen.poly(H);c.clip();
  const yy=y+yw,face=(n,p,sh)=>{if(n<=.02)return;pen.poly(p.map(q=>T(...q)));if(sh){c.fillStyle=sh;c.fill();}c.strokeStyle=INK;c.lineWidth=pen.lw*.55;c.stroke();};
  const fr=cos(yy),sd=-sin(yy);
  face(abs(fr),[[fr>0?d:-d,0,-w],[fr>0?d:-d,0,w],[fr>0?d:-d,h,w],[fr>0?d:-d,h,-w]],null);face(abs(sd),[[-d,0,sd>0?w:-w],[d,0,sd>0?w:-w],[d,h,sd>0?w:-w],[-d,h,sd>0?w:-w]],'rgba(120,70,0,.16)');
  const X=fr>0?d:-d,S=sd>0?w:-w;
  if(abs(fr)>.08){for(const s of[-.62,-.31,0,.31,.62])pen.line([T(X,h*.1,s*w),T(X,h*.9,s*w)],1.0,B);}
  if(abs(sd)>.08)pen.line([T(0,0,S),T(0,h,S)],1.5,B);
  for(const u of[0,h])for(const s of[-w,w])for(const f of[-d,d]){const q=T(f,u,s);c.beginPath();c.arc(q[0],q[1],.062,0,TAU);c.fillStyle=B;c.fill();}
  c.restore();}

/* ---------- perro: yorkshire terrier ---------- */
function fur(pen,cx,cy,rx,ry,n,amp,seed,fill,o={}){const r=rng(seed),p=[];for(let i=0;i<n;i++){const a=i/n*TAU+(o.rot||0),j=amp*(.6+r()*.8),t=.16*(o.dir||1);p.push([cx+rx*cos(a),cy+ry*sin(a)]);const b=(i+.62)/n*TAU+t*.4+(o.rot||0);const down=(o.g||0)*j;p.push([cx+(rx+j)*cos(b),cy+(ry+j)*sin(b)-down]);}pen.poly(p);if(o.nofs)return;pen.fs(fill);}
export {fur};
export function dog(pen,P){const c=pen.c,y=P.yaw*R,sy=sin(y),cy=cos(y),K=.12,Z=P.z||1.2;const pr=(f,u,s)=>{const d=f*cy-s*sy;return[f*sy*Z+s*cy*Z,(u+(P.up||0))*Z-d*K*Z,d];};
  const W=P.walk||0,on=P.moving?1:0,G='#4b4a50',G2='#75747c',TN='#b57a45',TN2='#d6a56c',sit=P.sit||0,hu=.195-(on?.006*cos(4*PI*W):0),ru=hu-sit*.075;
  const leg=(f,s,ph,rear)=>{const q=((W+ph)%1+1)%1,a=P.amp||.055;let ff=0,u=0;if(on){if(q<.6)ff=a-2*a*q/.6;else{const t=(q-.6)/.4;ff=-a+2*a*t;u=(P.lift||.035)*sin(PI*t);}}const base=rear?ru:hu;const h=pr(f,base-.03,s),e=pr(f+ff+(rear?sit*.07:0),.018+u,s);const col=TN;const kn=pr(f+ff*.4+(rear?-.022+sit*.06:.008),(base)*.48+u*.6,s);pen.tube([h,kn,e],.034*Z,col);
    fur(pen,(kn[0]+e[0])/2,(kn[1]+e[1])/2-.002,.026*Z,.045*Z,9,.012*Z,rear*9+s*40+5,col,{g:.6});pen.ell(e[0]+sy*.012*Z,e[1]-.002,.030*Z,.019*Z,TN2);};
  const L=[[.105,.045,0,0],[.105,-.045,.5,0],[-.108,.045,.5,1],[-.108,-.045,0,1]].map(l=>[...l,-l[1]*sy+l[0]*cy]).sort((a,b)=>a[4]-b[4]);
  const tail=()=>{const w=(P.wag||0),b=pr(-.15,ru+.04,0),m=pr(-.205,ru+.12,w*.05),e=pr(-.20,ru+.205,w*.10);pen.tube([b,m,e],.03*Z,'#1f1d20');const an=atan2(e[1]-b[1],e[0]-b[0]);c.save();c.translate(mix(m[0],e[0],.55),mix(m[1],e[1],.55));c.rotate(an);fur(pen,0,0,.075*Z,.034*Z,15,.022*Z,31,'#1f1d20');c.restore();};
  const hr=pr(.205+(P.hf||0),.335+(P.hu||0)-sit*-.0,0);
  const body=()=>{const a=pr(.09,hu+.015,0),b=pr(-.105,ru+.01,0);const pts=[];const r=rng(5);for(const[q,rad]of[[a,.088],[b,.084]])for(let i=0;i<18;i++){const t=i/18*TAU;pts.push([q[0]+rad*Z*cos(t),q[1]+rad*Z*.98*sin(t)]);}
      // pelaje trasero
      fur(pen,b[0],b[1]-.006,.09*Z,.088*Z,17,.02*Z,12,G,{g:.7});const h=hull(pts);pen.poly(h);pen.fs(G);
      c.save();pen.poly(h);c.clip();
      if(P.sweater!==0){const col=['#c22f35','#efe9dc','#2f7a48','#efe9dc'];const F0=-.10,F1=.20,n=17;for(let i=0;i<n;i++){const f=mix(F0,F1,i/n),f2=mix(F0,F1,(i+1.15)/n);const hw=.10*Z*abs(cy)+.0;const p0=pr(f,mix(ru,hu,(f+.12)/.2)+.0,0),p1=pr(f2,mix(ru,hu,(f2+.12)/.2),0);c.fillStyle=i===0?'#c22f35':col[i%4];const bow=.018*Z*sy;
          if(abs(sy)>.35){c.beginPath();c.moveTo(p0[0]-bow*.4,p0[1]+.13*Z);c.quadraticCurveTo(p0[0]+bow,p0[1],p0[0]-bow*.4,p0[1]-.13*Z);c.lineTo(p1[0]-bow*.4,p1[1]-.13*Z);c.quadraticCurveTo(p1[0]+bow,p1[1],p1[0]-bow*.4,p1[1]+.13*Z);c.fill();}
          else{const q=i/n;c.beginPath();c.ellipse(a[0],a[1]+.02*Z,.12*Z*(1-q)+.02,.125*Z*(1-q)+.02,0,0,TAU);c.fill();}}
        if(abs(sy)>.35){const p=pr(-.10,ru,0);pen.curve([[p[0]-.007*sy,p[1]+.12*Z],[p[0]+.02*sy,p[1]],[p[0]-.007*sy,p[1]-.12*Z]],1);}}
      c.restore();};
  const head=()=>{c.save();c.translate(hr[0],hr[1]);c.rotate(-(P.tilt||0)*R);const yh=y+(P.head||0)*R,r=.088*Z,wd=P.wind||0;const A=(az,el,q=1)=>{az*=R;el*=R;const X=cos(el)*sin(az),Y=sin(el),Zz=cos(el)*cos(az),n=(P.nod||0)*R,Y2=Y*cos(n)+Zz*sin(n),Z2=Zz*cos(n)-Y*sin(n),cY=cos(yh),sY=sin(yh);return[r*q*(X*cY+Z2*sY),r*q*Y2,Z2*cY-X*sY];};
      const ear=s=>{const b1=A(s*28,56,1.0),b2=A(s*78,30,1.0),t=A(s*58,62,2.0+(P.ear||0)*.1);const tx=t[0]-wd*.06,ty=t[1]-(P.earD||0)*.05;pen.smooth([b1,[mix(b1[0],tx,.7),mix(b1[1],ty,.7)],[tx,ty],[mix(b2[0],tx,.6),mix(b2[1],ty,.6)],b2]);pen.poly([b1,[tx,ty],b2]);pen.fs('#57413a');const m=[(b1[0]+b2[0])/2,(b1[1]+b2[1])/2];if(cos(yh+s*20*R)>0){pen.poly([[mix(b1[0],m[0],.4),mix(b1[1],m[1],.4)],[mix(m[0],tx,.72),mix(m[1],ty,.72)],[mix(b2[0],m[0],.4),mix(b2[1],m[1],.4)]]);c.fillStyle='#c98f63';c.fill();}};
      const es=[1,-1].sort((a,b)=>A(a*60,40)[2]-A(b*60,40)[2]);es.forEach(ear);
      fur(pen,-wd*.02,0,r*1.03,r*.98,20,.022*Z*(1+wd*.8),8,G2,{g:.5});
      // máscara café
      const q=A(0,-10,.45);c.save();fur(pen,0,0,r*1.03,r*.98,20,.022*Z,8,G2,{g:.5,nofs:1});c.clip();if(cos(yh)>-.5){fur(pen,q[0]*1.25,q[1]*1.0-.008,r*.80,r*.80,14,.014*Z,4,TN,{nofs:1});c.fillStyle=TN;c.fill();const f=A(0,55,.92);fur(pen,f[0],f[1],r*.34,r*.36,9,.012*Z,2,G,{nofs:1});c.fillStyle='#6a5a50';c.fill();}c.restore();
      const m=A(0,-22,1.0);if(m[2]>-.35){fur(pen,m[0]*.95,m[1]-.004,r*.50,r*.40,13,.013*Z,17,TN2,{g:.8});
        if(P.open)pen.ell(m[0]*1.02,m[1]-.030*Z,.017*Z,.020*Z*P.open,'#e2707c',INK,.55);pen.curve([[m[0]*1.02-.022*Z,m[1]-.018*Z-(P.sad||0)*.008],[m[0]*1.02,m[1]-.026*Z+(P.sad||0)*.01],[m[0]*1.02+.022*Z,m[1]-.018*Z-(P.sad||0)*.008]],.7);pen.ell(m[0]*1.12,m[1]+.012*Z,.017*Z,.013*Z,'#100d0d',INK,.3);c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(m[0]*1.12+.004,m[1]+.018*Z,.0035*Z,0,TAU);c.fill();}
      for(const s of[1,-1]){const e=A(s*32,8);if(e[2]<.1)continue;const k=max(.4,e[2]),b=P.blink||0,B=P.eye||1;if(b>.6)pen.curve([[e[0]-.014*Z*k,e[1]],[e[0],e[1]-.007*Z],[e[0]+.014*Z*k,e[1]]],.9);else{c.fillStyle='#0f0c0c';c.beginPath();c.ellipse(e[0]+(P.gx||0)*.004,e[1],.0155*Z*k*B,.0175*Z*B*(1-b),0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(e[0]+.005*Z,e[1]+.007*Z,.0052*Z*B,0,TAU);c.fill();c.beginPath();c.arc(e[0]-.005*Z,e[1]-.006*Z,.0028*Z*B,0,TAU);c.fill();}
        const w=A(s*32,33),d=(P.sad||0)*.010*s;pen.curve([[w[0]-.015*Z*k,w[1]+d*Z],[w[0],w[1]+.005],[w[0]+.015*Z*k,w[1]-d*Z]],1.1,'#3a2418');}
      c.restore();};
  const collar=()=>{const q=pr(.150,hu+.085,0);pen.curve([[q[0]-.062*Z,q[1]+.022*Z],[q[0],q[1]-.020*Z],[q[0]+.062*Z,q[1]+.022*Z]],2.6);pen.curve([[q[0]-.062*Z,q[1]+.022*Z],[q[0],q[1]-.020*Z],[q[0]+.062*Z,q[1]+.022*Z]],1.3,'#c8303a');};
  const back=cy>.15;const front=()=>{L.filter(l=>l[4]>=-0.02).forEach(l=>leg(...l));};
  if(back)tail();L.filter(l=>l[4]<-.02).forEach(l=>leg(...l));if(cy<-.3)head();front();body();collar();if(!back)tail();if(cy>=-.3)head();
}
