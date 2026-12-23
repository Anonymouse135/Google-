// NICO: el que llega. Gorro mostaza, chaqueta roja, bufanda a rayas y una maleta que pesa demasiado.
import {K,ss,lerp,clamp,n1,E} from './util.js';
import {INK,SKIN,O,mix,pol,D2R,ik,out2,limb,line,shape,ell,at,hand,eye,mouth,brow,blush,marsh,dot,suitcase} from './draw.js';
const RED='#d8402f',PANT='#33406b',BOOT='#6a4128',HAT='#f0ad2c';
function head(g,x,y,r,f){at(g,x,y,r,c=>{ // f: lx,ly mirada; drop gorro; eyes(); mouth()
  const lx=clamp(f.lx||0,-5,5),ly=f.ly||0,s=f.sq||0;for(let i=0;i<5;i++)limb(c,[[-13+i*2-lx,-1-i*.6],[-17+i*2.4-lx*1.5,-10-(i%2)*3]],2.6,'#5b3822',.8);
  ell(c,0,0,17*(1+s),17*(1-s),0,SKIN);
  if(f.blush)for(const e of[-1,1])if(Math.abs(e*9.5+lx)<13.4)blush(c,e*9.5+lx,-5+ly,f.blush);
  for(const e of[-1,1])eye(c,e*6+lx*1.12,1+ly,f.op??1,{hap:f.hap,rx:2.1,ry:3.2,white:f.white,px:f.px,py:f.py});
  if(f.brow!=null)for(const e of[-1,1])brow(c,e*6.4+lx*1.12,7.5+ly+(f.br||0),e*f.brow);
  mouth(c,(f.mx||0)+lx*1.05,-7+ly,f.mw||4,f.mo||0,f.mc??1.4,{teeth:f.teeth,round:f.mr});if(f.extra)f.extra(c,lx,ly);
  at(c,0,f.drop?-f.drop:0,f.hr||0,h=>{shape(h,q=>{q.moveTo(-18,5);q.bezierCurveTo(-19,27,19,27,18,5);q.quadraticCurveTo(0,10,-18,5)},HAT);for(let i=-2;i<=2;i++)line(h,[[i*6,9],[i*4.6,19]],1,'rgba(140,80,0,.5)');limb(h,[[-17,7],[0,11],[17,7]],5.2,'#ffc75a');ell(h,(f.pom||0),25,5.4,5.4,0,'#fff3d8');if(f.twig){line(h,[[9,20],[17,30],[22,31]],1.7,'#6b4a2c');line(h,[[15,27],[14,34]],1.5,'#6b4a2c');at(h,24,31,.4,l=>shape(l,q=>q.ellipse(0,0,4.5,2.3,0,0,7),'#6f9a3c',1.2))}})})}
function coat(g,hip,neck,w=13){const a=Math.atan2(neck[1]-hip[1],neck[0]-hip[0])-Math.PI/2;for(let i=0;i<4;i++){const p=mix(hip,neck,.06+i*.27);ell(g,p[0],p[1],w-(i==3?2.5:i==0?1:0),8.6,a,RED);}const m=mix(hip,neck,.04),n=mix(hip,neck,.86);line(g,[m,n],1.2,'rgba(90,10,10,.7)')}
function scarf(g,n,wind,t,dir=-1){const pts=[];for(let i=0;i<=6;i++){const u=i/6;pts.push([n[0]+dir*(4+u*30*wind),n[1]-2-u*(26-wind*20)+Math.sin(t*9-u*5)*4*u*wind])}
  for(let i=0;i<6;i++){limb(g,[pts[i],pts[i+1]],6.5,i%2?'#f6ead0':'#2f8f8b',i?1.1:1.1)}for(let i=0;i<6;i++)line(g,[pts[i],pts[i+1]],6,i%2?'#f6ead0':'#2f8f8b');limb(g,[[n[0]-10,n[1]+.5],[n[0],n[1]-3],[n[0]+10,n[1]+.5]],7,'#2f8f8b')}
const boot=(g,p,r=0,d=1)=>at(g,p[0],p[1],r,c=>shape(c,q=>{q.moveTo(-4*d,8);q.lineTo(4*d,8);q.lineTo(4.5*d,4);q.quadraticCurveTo(11*d,4,11*d,-1.5);q.lineTo(-4.5*d,-1.5)},BOOT));
const leg=(g,h,f,b,far)=>{const p=ik(h,[f[0],f[1]+7],38,38,b);limb(g,p,5.6,far?'#262f52':PANT);return p};
const arm=(g,s,h,b,far,l=25)=>{const p=ik(s,h,l,l,b);limb(g,p,6.6,far?'#a82c22':RED);hand(g,p[2]);return p[2]};

// ---- TOMA 1: arrastra, se atora, forcejea, vuela
const V=98,T1=2.3,X1=V*T1;const S=90;
export const path0=t=>{const x=V*Math.min(t,T1);return x};
export function nicoPath(g,t,cx){
  const X=v=>v-cx,x0=path0(t),ph=x0/S+.22;
  const foot=i=>{const c=ph+i*.5,n=Math.floor(c),f=c-n;const k=i?-.5:0,base=(n+.36+k-.22)*S;const u=clamp((f-.62)/.38);const e=E.io(u);return[base+e*S,Math.sin(u*Math.PI)*13,u>0?Math.sin(u*Math.PI*1.3)*-.55:0]};
  const walk=t<T1,step=Math.abs(Math.sin(ph*Math.PI*2));
  let hx=x0+K(t,[[2.3,0],[2.42,15,'out'],[2.62,-9],[2.8,-4],[2.95,6],[3.05,17,'out'],[3.2,8],[3.32,24,'out'],[3.46,13],[3.6,30,'out'],[3.79,33],[4.06,82,'out'],[4.2,85]]);
  let hy=walk?71+step*3.2:K(t,[[2.3,73],[2.42,69],[2.62,74],[2.95,68],[3.05,60],[3.2,64],[3.32,55],[3.46,59],[3.6,50],[3.79,49],[3.9,58,'out'],[4.07,11,'in'],[4.15,17,'out'],[4.24,11,'in']]);
  let lean=walk?16+5*Math.sin(ph*Math.PI*4+.6):K(t,[[2.3,16],[2.42,37,'out'],[2.62,-14],[2.85,2],[3.05,-24,'out'],[3.2,-12],[3.32,-34,'out'],[3.46,-20],[3.6,-42,'out'],[3.79,-46],[4.08,-36],[4.3,-10],[4.6,-14],[5.0,2]]);
  const strain=ss(2.95,3.1,t)*(1-ss(3.76,3.8,t)),vib=strain*Math.sin(t*88)*(1+ss(3.4,3.75,t)*1.4);hx+=vib;
  const hip=[X(hx),hy],a=(90-lean)*D2R,neck=pol(hip,a,45),sh=pol(hip,a,38);
  // maleta
  let sx=x0-66,sy=0,sr=.62+(walk?n1(t*13)*.07:0),caseF=false;const pull=K(t,[[2.95,0],[3.05,.10],[3.2,.03],[3.32,.16],[3.46,.06],[3.6,.22],[3.79,.26]]);
  if(walk)sy=Math.abs(n1(t*17,2))*5.5;else sr=.62*(1-ss(2.35,2.8,t)*.45)-pull;
  const gr=t=>[Math.sin(-sr)*-1,Math.cos(sr)];
  let hd=[X(sx)+Math.sin(sr)*92,sy+Math.cos(sr)*92];
  if(t>3.79){const u=clamp((t-3.79)/.66);sx=lerp(x0-66,x0+176,u);sy=Math.sin(u*Math.PI)*128*(1-.12*u);sr=lerp(.36,Math.PI*4,E.lin(u));if(u>=1){sr=0;const q=(t-4.45);sy=Math.max(0,Math.sin(q*16)*7*Math.exp(-q*9))}caseF=u<1;}
  const squash=t>4.45?1-.16*Math.exp(-(t-4.45)*13)*Math.cos((t-4.45)*30):1;
  const drawCase=()=>at(g,X(sx),sy+3+(caseF?28:0),-sr,c=>{if(caseF)c.translate(0,-28);suitcase(c,{handle:t<3.79?36:lerp(36,0,ss(3.79,4.1,t))})},2-squash,squash);
  if(t>3.79&&t<4.45){for(let i=1;i<4;i++){const u=clamp((t-3.79-i*.03)/.66),px=X(lerp(x0-66,x0+176,u)),py=Math.sin(u*Math.PI)*128*(1-.12*u)+30;g.strokeStyle=`rgba(230,240,255,${.28-.07*i})`;g.lineWidth=3;g.beginPath();g.arc(px,py,20+i*4,-u*12,-u*12+1.3);g.stroke()}}
  // pies
  let f0,f1;if(walk){f0=foot(0);f1=foot(1);f0[0]=X(f0[0]);f1[0]=X(f1[0])}else{const s=Math.min(ss(2.42,2.7,t),1);const c=T1*V/S+.22;const w=foot(0),v=foot(1);
    f0=[X(K(t,[[2.3,w[0]],[2.6,x0-14],[2.95,x0-38],[3.79,x0-38],[3.95,x0+22],[4.1,x0+124,'out'],[4.3,x0+130]])),K(t,[[2.3,w[1]],[2.6,0],[2.78,14],[2.95,9],[3.79,9],[3.98,64,'out'],[4.2,52],[4.42,0,'in']]),K(t,[[2.8,0],[2.95,.5],[3.8,.5],[4.0,1.2],[4.42,.35]])];
    f1=[X(K(t,[[2.3,v[0]],[2.45,x0+22],[2.62,x0+18],[3.0,x0+26],[3.79,x0+30],[4.0,x0+70],[4.16,x0+140,'out'],[4.3,x0+142]])),K(t,[[2.3,v[1]],[2.4,8],[2.5,0],[3.79,0],[4.02,74,'out'],[4.22,40],[4.36,0,'in']]),K(t,[[3.8,0],[4.02,1.4],[4.36,.45]])]}
  if(t<3.79)drawCase();
  const dir=t>2.8&&t<3.8?-1:1,bnd=t>2.8&&t<3.8?-1:1; // hacia dónde mira
  const flat=t>4.0;
  // brazo lejano
  const sw=Math.sin(ph*Math.PI*2);let hb,hf;
  if(walk){hb=hd;hf=[neck[0]+14-sw*16,hip[1]+16+Math.abs(sw)*5]}else{
    hb=t<3.79?hd:null;const h2=[hd[0]+7,hd[1]-2];hf=t<2.62?[neck[0]+K(t,[[2.3,20],[2.42,36],[2.62,-8]]),neck[1]+K(t,[[2.3,-20],[2.42,12],[2.62,24]])]:mix([neck[0]-8,neck[1]+24],h2,ss(2.64,2.9,t));
    if(t>=3.79){const u=t;hb=[hip[0]+K(u,[[3.79,-55],[3.95,-34],[4.1,-28]]),hip[1]+K(u,[[3.79,30],[3.95,60],[4.08,-8,'in']])];hb[1]=Math.max(hb[1],3);
      const up=ss(4.46,4.56,u)*(1-ss(4.72,4.95,u));hf=[lerp(hip[0]+K(u,[[3.79,-40],[4,46],[4.12,20]]),neck[0]+19,up),lerp(Math.max(3,hip[1]+K(u,[[3.79,30],[4,66],[4.12,-9,'in']])),neck[1]+24,up)]}}
  arm(g,sh,t<3.79?hb:hb,t<2.62?-1:t<3.79?-1:-1,true);
  leg(g,hip,f1,1,true);boot(g,f1,f1[2]||0,dir);
  const l0=leg(g,hip,f0,1,false);boot(g,f0,f0[2]||0,dir);
  scarf(g,neck,walk?.55:K(t,[[2.3,.55],[2.45,1.1],[2.8,.2],[3.8,.3],[3.95,1.2],[4.2,.15]]),t,dir==1?-1:1);coat(g,hip,neck);
  // cabeza
  const drop=K(t,[[2.36,0],[2.46,11,'out'],[4.52,12],[4.66,-1.5,'back'],[4.8,0]]),lag=K(t,[[2.3,0],[2.42,-12],[2.55,14,'out'],[2.8,0],[3.95,-16],[4.1,20,'out'],[4.35,0]]);
  const hp=pol(neck,a+K(t,[[3.0,0],[3.1,.25],[3.79,.45],[4.1,.1],[4.4,0]]),17);
  const lx=K(t,[[0,5],[2.3,5],[2.5,6],[2.75,-1],[2.9,-6],[3.79,-6],[3.9,0],[4.1,3],[4.44,6],[5,6.4]]);
  const awe=ss(4.62,4.82,t);
  head(g,hp[0],hp[1],-(lean*.45+lag)*D2R+(walk?Math.sin(ph*12.566)*.05:0),{lx,ly:K(t,[[0,-1.5],[2.3,-1.5],[2.8,0],[4.1,2],[4.7,1.5]]),drop,hr:K(t,[[2.36,0],[2.5,-.18],[4.5,-.15],[4.66,0]]),pom:walk?Math.sin(ph*12.566+1)*1.6:-lag*.25,
    op:awe>0?.6+.6*awe:walk?(t%1.7<.1?0:.62):.0,brow:walk?.28:awe>0?-.25:.4,br:awe*3,mo:strain>.2?.3+.12*Math.sin(t*50):walk?.18+.14*Math.max(0,Math.sin(ph*12.566)):t>2.33&&t<2.6?.6:t>3.79&&t<4.2?.8:awe*.38,mw:strain>.2?5:4,teeth:strain>.2,mc:awe>0?-.8:.4,mr:t>2.33&&t<2.6||t>3.79&&t<4.2,blush:.2+awe*.35,
    extra:c=>{if(strain>.1||walk&&t>.4){for(let i=0;i<2;i++){const q=(t*1.6+i*.5)%1;c.fillStyle='rgba(170,215,255,.9)';c.beginPath();c.ellipse(-lx*1.6-16-q*9,9+q*8-q*q*20+i*5,1.5,2.5,.5,0,7);c.fill()}}}});
  if(t<3.79)arm(g,sh,hf,dir==1?-1:-1,false);else {const p=out2([sh[0]+4,sh[1]],hf,25,25,1);limb(g,p,6.6,RED);hand(g,p[2])}
  if(t>=3.79)drawCase();
}

// ---- TOMA 3: aparece con la maleta en la cabeza, la suelta e intenta verse casual
export const arrX=t=>K(t,[[9.2,-6.55],[9.62,-6.02],[9.72,-6.0],[10.08,-5.5],[10.2,-5.5],[10.42,-5.28]]);
export function nicoArrive(g,t){
  const s1=ss(9.2,9.62,t),s2=ss(9.72,10.08,t),X=arrX(t)*100,W=v=>v*100-X;
  const wob=Math.sin(t*7.5)*(1-ss(10.2,10.4,t)),drop=K(t,[[10.38,0],[10.56,1,'in']]);
  const hipY=K(t,[[9.2,70],[9.42,75],[9.62,66],[9.9,75],[10.08,65],[10.25,72],[10.4,76],[10.56,60],[10.75,70],[11.05,70],[11.18,56,'in'],[11.3,60]]);
  const lean=wob*7+K(t,[[10.4,0],[10.56,10],[10.8,-4],[10.92,13],[11.05,14],[11.18,34,'in'],[11.32,26]]);
  const hip=[wob*3+K(t,[[10.4,0],[10.6,2],[10.9,12],[11.1,13],[11.18,20]]),hipY],a=(90-lean)*D2R,neck=pol(hip,a,45),sh=pol(hip,a,37);
  const FL=[W(K(t,[[9.2,-6.9],[9.62,-5.95],[10.2,-5.95],[10.4,-5.40]])),K(t,[[9.2,0],[9.4,17],[9.62,0],[10.2,0],[10.3,8],[10.4,0]])],FR=[W(K(t,[[9.2,-6.3],[9.72,-6.3],[10.08,-5.18]])),K(t,[[9.72,0],[9.9,19],[10.08,0]])];
  // piernas cruzadas al apoyarse
  const cr=ss(10.76,10.94,t)*(1-ss(11.08,11.16,t));FL[0]+=cr*34;FL[1]+=Math.sin(cr*Math.PI)*8;
  leg(g,hip,FL,1,true);boot(g,FL,cr*-.6);leg(g,hip,FR,1,false);boot(g,FR,0);
  const hr=(-lean*.4+K(t,[[10.42,0],[10.56,-14],[10.76,4],[10.94,-12],[11.06,-12],[11.18,20,'in']]))*D2R,hp=pol(neck,a,17);
  // maleta: de la cabeza al piso
  const cs=[lerp(hp[0]-2+wob*5,46,K(t,[[10.36,0],[10.56,1,'lin']])),lerp(hp[1]+17,3,drop)+K(t,[[10.36,0],[10.44,15,'out'],[10.56,0,'in']])],cr2=lerp(Math.PI/2+wob*.13,0,K(t,[[10.36,0],[10.54,1]]));
  const sq=t>10.56?1-.2*Math.exp(-(t-10.56)*12)*Math.cos((t-10.56)*32):1;
  const cas=()=>at(g,cs[0]+Math.sin(cr2)*29,cs[1]+Math.sin(cr2)*19,cr2,c=>suitcase(c,{}),2-sq,sq);
  const up=ss(10.4,10.5,t);let hL=[cs[0]-24,cs[1]+4],hR=[cs[0]+20,cs[1]+4];
  hL=mix(hL,[neck[0]-22,hip[1]+8],up);const elbow=[46-6,63];hR=mix(hR,[34,66],up);
  if(t>10.72&&t<11.08){hR=mix(hR,[neck[0]+17,neck[1]+9],ss(10.72,10.9,t))}if(t>=11.08)hR=mix([neck[0]+17,neck[1]+9],[58,30],ss(11.08,11.18,t));
  const wave=ss(10.62,10.78,t);hL=mix(hL,[neck[0]-27+Math.sin(t*21)*7*(1-ss(11.05,11.1,t)),neck[1]+31],wave*(1-ss(11.08,11.18,t)));if(t>11.08)hL=mix([neck[0]-27,neck[1]+31],[neck[0]-40,neck[1]+8],ss(11.08,11.2,t));
  const front=t>10.5;if(front&&t<11.08||t<=10.5)0;
  arm(g,sh,hL,t<10.45?1:-1,true);scarf(g,neck,.25+drop*.2,t);coat(g,hip,neck);
  const slip=ss(11.08,11.16,t),cool=ss(10.7,10.85,t)*(1-slip);
  head(g,hp[0],hp[1],hr,{twig:true,lx:K(t,[[9.2,3],[10.3,3],[10.6,5],[11.2,6]]),ly:K(t,[[9.2,-3],[10.3,-3],[10.6,1],[11.1,1],[11.2,-2]]),op:slip?1.35:cool>.3?.62:t<10.3?.45:1,hap:t>10.56&&t<10.74,brow:cool>.3?-.2:slip?-.5:.3,br:cool*2+slip*4,mo:t<10.3?.22+.12*Math.sin(t*14):slip?.75:t>10.56&&t<10.74?.6:.02,mc:1.8,mr:slip>0,mw:cool>.3?5:4,blush:.45,drop:slip*3,pom:wob*2,hr:slip*.2});
  cas();
  if(t>10.72&&t<11.1||t>11.08){}arm(g,sh,hR,t<10.45?-1:-1,false);
  if(t>10.56&&t<11.0){const q=(t-10.56)/.44;g.fillStyle=`rgba(190,165,140,${.4*(1-q)})`;for(const s of[-1,1]){g.beginPath();g.ellipse(46+s*(24+q*22),4+q*6,7+q*9,4+q*5,0,0,7);g.fill()}}
}

// ---- TOMA 5: abre la maleta como mago
export function nicoOpen(g,t){
  const pop=ss(15.62,15.74,t),hipX=K(t,[[14.6,-4],[15.0,2],[15.6,4],[15.76,-16,'out'],[16.2,-9]]),hipY=K(t,[[14.6,40],[15.0,36],[15.55,33],[15.74,42,'out'],[16.1,37]]);
  const lean=K(t,[[14.6,8],[14.95,26],[15.2,29],[15.35,24],[15.56,33],[15.74,-22,'out'],[16.05,-4,'back'],[17.5,-2],[17.75,16],[19.2,18]]);
  const hip=[hipX,hipY],a=(90-lean)*D2R,neck=pol(hip,a,44),sh=pol(hip,a,37);
  limb(g,[hip,[hipX-6,8],[hipX-36,5]],5.6,'#262f52');boot(g,[hipX-38,3],-1.3);limb(g,[hip,[hipX+27,38],[hipX+25,7]],5.6,PANT);boot(g,[hipX+25,0]);
  const click=t>15.12&&t<15.62;const lat=[[62,30],[88,30]];let hL=mix([neck[0]+18,neck[1]-20],lat[0],ss(14.7,15.05,t)),hR=mix([neck[0]+30,neck[1]-26],lat[1],ss(14.8,15.12,t));
  if(click){const k=Math.exp(-Math.pow((t-15.2)*24,2)),k2=Math.exp(-Math.pow((t-15.4)*24,2));hL[1]+=k*8;hR[1]+=k2*8}
  const ta=ss(15.95,16.15,t),wob=Math.sin((t-16)*13)*Math.exp(-(t-16)*3)*4*ta;hL=mix(hL,[neck[0]-34,neck[1]+16],pop);hR=mix(hR,[neck[0]+30,neck[1]+24],pop);hL=mix(hL,[neck[0]-40,neck[1]+20+wob],ta);hR=mix(hR,[neck[0]+42,neck[1]+15-wob],ta);
  const sus=ss(17.55,17.8,t);hL=mix(hL,[hip[0]-14,hip[1]+12],sus);hR=mix(hR,[neck[0]+13,neck[1]+7],sus);
  arm(g,sh,hL,t<15.6?-1:sus>.5?1:-1,true);scarf(g,neck,.12+pop*(1-ta)*1.0,t);coat(g,hip,neck);
  const hp=pol(neck,a,17),face=t<15.62;
  head(g,hp[0],hp[1],(-lean*.35+K(t,[[15.6,0],[15.76,12],[16.05,-7,'back'],[17.5,-6],[17.8,8]]))*D2R,{twig:true,lx:K(t,[[14.6,3],[15.0,6],[15.62,6],[15.8,3],[16.1,1],[17.4,1],[17.7,6],[19.2,6.4]]),ly:K(t,[[14.6,0],[15,-3],[15.62,-3],[15.8,1],[17.5,1],[17.75,-3]]),
    op:sus>.3?1.25:face?.7:1.15,hap:t>15.98&&t<17.4,brow:face?.12:sus>.3?-.45:-.2,br:face?0:sus*4+pop*2,mo:face?.03:t<15.98?.6:t<17.5?.72:.0,mc:face?2.6:sus>.3?-.9:2,mw:t>15.98&&t<17.5?6.4:sus>.3?2.6:4.5,teeth:t>15.98&&t<17.5,mr:t>15.62&&t<15.98,blush:.5,hr:K(t,[[15.62,0],[15.74,.3],[16,0]]),drop:-K(t,[[15.62,0],[15.74,7,'out'],[16,0]]),pom:-pop*(1-ta)*6,
    extra:(c,lx)=>{if(face)return}});
  arm(g,sh,hR,t<15.6?-1:sus>.5?-1:-1,false);
}

// ---- TOMA 6: por fin sentado; recibe el malvavisco perfecto
export function nicoSit(g,t){
  const br=Math.sin(t*2.1)*.8,melt=ss(21.95,22.6,t),hip=[0,45],lean=K(t,[[19.2,-3],[20.2,4],[20.9,12],[21.3,3],[21.75,8],[22.0,-8,'back'],[23,-4],[25,-6]])+Math.sin(t*2.9)*melt*2.5,a=(90-lean)*D2R,neck=pol(hip,a,44+br),sh=pol(hip,a,37+br);
  const kick=melt*Math.max(0,Math.sin(t*9))*7;limb(g,[hip,[-13,50],[-12,8]],5.6,'#262f52');boot(g,[-13,0],0,-1);limb(g,[hip,[15,51],[16+kick,8+kick*.7]],5.6,PANT);boot(g,[16+kick,kick*.7],kick*.05);
  // mano derecha: toma el palito, muerde, estira
  const take=[42,58],mo0=[neck[0]+8,neck[1]+9];let hR=K(t,[[19.2,[16,62]],[20.3,[18,64]],[20.95,take],[21.15,take],[21.55,[mo0[0]+3,mo0[1]-1]],[21.78,[mo0[0]+3,mo0[1]-1]],[22.1,[mo0[0]+33,mo0[1]-7],'out'],[22.9,[mo0[0]+26,mo0[1]-15]],[25,[mo0[0]+24,mo0[1]-19]]]);
  const hL=K(t,[[19.2,[-14,60]],[21.5,[-14,58]],[22.2,[neck[0]-15,neck[1]+7]],[25,[neck[0]-15,neck[1]+8]]]);
  scarf(g,neck,.05,t);coat(g,hip,neck);const hp=pol(neck,a,17);
  const bite=t>21.5&&t<21.85,chew=t>22.1&&t<23.6;
  head(g,hp[0],hp[1],(-lean*.5+K(t,[[20,0],[20.9,-7],[21.4,0],[21.7,-9],[22.05,10,'back'],[23,8]])+Math.sin(t*2.9)*melt*4)*D2R,{twig:true,lx:K(t,[[19.2,4],[21.2,6],[21.6,5],[22.1,1.5],[25,1]]),ly:K(t,[[19.2,0],[20.9,-2],[21.6,0],[22.2,1.5]]),op:t<21.45?1.15+.25*ss(20.2,20.9,t):bite?.0:1,hap:melt>.25,brow:melt>.2?-.3:-.2,br:melt*2+ss(20.2,20.9,t)*2,
    mo:t<20.2?.25:t<21.4?.35:bite?.75:chew?.12+.12*Math.max(0,Math.sin(t*17)):.0,mw:bite?5.2:4.4,mc:2,mr:bite,blush:.35+melt*.5});
  const held=t>21.05;if(held){const at0=[hR[0]+4.5,hR[1]+3];const m=t>21.85?.62:1;line(g,[[hR[0]-3,hR[1]-9],[at0[0]+2,at0[1]+6]],1.8,'#8a5a30');
    if(t>21.85){const L=ss(21.85,22.1,t),snap=ss(22.7,22.85,t),p=[hp[0]+4,hp[1]-7];if(snap<1){const sag=L*7+ss(22.1,22.7,t)*9;for(const o of[-1.2,1.2]){g.strokeStyle=`rgba(255,246,226,${1-snap})`;g.lineWidth=(2.6-1.5*L)*(1-snap*.7);g.beginPath();g.moveTo(p[0],p[1]+o);g.quadraticCurveTo((p[0]+at0[0])/2,(p[1]+at0[1])/2-sag+o,at0[0],at0[1]+6);g.stroke()}}}
    marsh(g,at0[0]+2,at0[1]+7,.3,1.15*m,'#e9a24e')}
  for(const[s,h,k]of[[[sh[0]+5,sh[1]],hR,1],[[sh[0]-5,sh[1]],hL,-1]]){const p=out2(s,h,25,25,k);limb(g,p,6.6,RED);hand(g,p[2])}
  if(melt>0)for(let i=0;i<3;i++){const q=((t-22)*.45+i*.33)%1;if(t-22<i*.6)continue;const x=hp[0]-14+i*13+Math.sin(q*6+i)*4,y=hp[1]+28+q*24,s=(2.6+i*.4)*Math.sin(q*Math.PI);shape(g,c=>{c.moveTo(x,y-s*1.3);c.bezierCurveTo(x-s*2.2,y+s*.4,x-s,y+s*1.8,x,y+s*.6);c.bezierCurveTo(x+s,y+s*1.8,x+s*2.2,y+s*.4,x,y-s*1.3)},'#ff6f6f',.9)}
}
