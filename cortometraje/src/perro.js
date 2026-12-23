// El yorkshire como actor: trote propio con patas que pisan fijo, nariz, orejas y cola con inercia; y la correa que lo une a la mano del papá.
import {pista} from './act.js';import {rng} from './tex.js';import {basePose,fur,INK} from './chars.js';
const {sin,cos,PI,max,min,abs,atan2,exp,hypot}=Math,R=PI/180,DT=1/96,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const CH={sit:[2.6,.8],up:[7,.6],hf:[4.2,.62],hu:[4.2,.62],nod:[4.6,.6],tilt:[3.6,.5],head:[4.6,.66],wag:[2.2,.9],sad:[3,1],earD:[5.5,.36],open:[9,.8],eye:[5,.9],wind:[2,1]},DEF={eye:1.05};
export class Perro{
  constructor(o){this.o=o;this.T0=o.t0??-1.6;this.T1=o.t1??10;const N=this.N=Math.ceil((this.T1-this.T0)/DT)+1,fv=pista(o.v||[[0,0]]),fh=pista(o.h||[[0,0]]),X=this.X=new Float64Array(N),Z=this.Z=new Float64Array(N),H=this.H=new Float64Array(N),V=this.V=new Float64Array(N),W=this.W=new Float64Array(N),i0=Math.round(-this.T0/DT),z=this.z=o.z0||1.2;
    for(let i=0;i<N;i++){const t=this.T0+i*DT;V[i]=max(0,fv(t));H[i]=fh(t);}X[i0]=o.x;Z[i0]=o.z;const st=(i,j,s)=>{X[j]=X[i]+s*V[j]*sin(H[j]*R)*DT;Z[j]=Z[i]+s*V[j]*cos(H[j]*R)*DT;};for(let i=i0+1;i<N;i++)st(i-1,i,1);for(let i=i0-1;i>=0;i--)st(i+1,i,-1);
    this.amp=v=>.022+.052*ss(.1,1.3,v);let ph=0;for(let i=0;i<N;i++){W[i]=ph;const giro=i?abs(H[i]-H[i-1])/DT:0;ph+=(V[i]*.6/(2*this.amp(V[i])*z)+min(2.6,giro/85)*(1-ss(.1,.5,V[i])))*DT;}
    const key={};for(const[t,m]of o.k||[])for(const c in m)(key[c]=key[c]||[]).push([t,m[c]]);for(const c in key)key[c]=pista(key[c].sort((a,b)=>a[0]-b[0]));
    const C=this.C={},lk=o.look||[],r=rng((o.seed||1)*97);for(const c in CH){C[c]=new Float32Array(N);const[f,q]=CH[c],w=PI*2*f;let x=null,v=0;for(let i=0;i<N;i++){const t=this.T0+i*DT;let g=key[c]?key[c](t):DEF[c]||0;
        if(c==='head'||c==='nod'){let L=null;for(const q of lk)if(t>=q[0])L=q[1];if(L){const dx=L[0]-X[i],dz=L[2]-Z[i];let a=atan2(dx,dz)/R-H[i];a=((a+540)%360+360)%360-180;g+=c==='head'?cl(a,-95,95):cl(atan2(L[1]-.42,hypot(dx,dz))/R*.8,-30,42);}}
        if(c==='earD'&&i>2)g+=cl(-(C.up[i]-C.up[i-1])/DT*.9,-1,1)+(V[i]>.4?.22*sin(W[i]*4*PI+.8):0);
        if(x===null)x=g;v+=(w*w*(g-x)-2*q*w*v)*DT;x+=v*DT;C[c][i]=x;}}
    this.wp=new Float64Array(N);let a=0;for(let i=0;i<N;i++){a+=(6.5+7*cl(C.wag[i]))*DT*2*PI*.5;this.wp[i]=a;}this.B=[];let t=this.T0+r();while(t<this.T1){this.B.push(t);t+=1.1+r()*2.6;}}
  at(A,t){const x=cl((t-this.T0)/DT,0,this.N-1.001),i=x|0;return mix(A[i],A[i+1],x-i);}
  pos(t){return[this.at(this.X,t),this.at(this.Z,t),this.at(this.H,t)];}
  pose(t){const c=n=>this.at(this.C[n],t),v=this.at(this.V,t),h0=this.at(this.H,t-.03),h1=this.at(this.H,t+.03),mv=v>.03||abs(h1-h0)/.06>12;let bl=0;for(const q of this.B){const d=t-q;if(d>0&&d<.15)bl=1;}
    return{z:this.z,walk:this.at(this.W,t),moving:mv?1:0,amp:this.amp(v)*(mv?1:0),lift:.018+.03*ss(.2,1.2,v),sit:cl(c('sit')),up:max(0,c('up')),hf:c('hf'),hu:c('hu')+(mv?.007*sin(this.at(this.W,t)*4*PI+.5):.003*sin(t*2.3)),nod:c('nod'),tilt:c('tilt'),head:c('head'),sad:c('sad'),earD:c('earD'),open:c('open')>.06?c('open'):0,eye:c('eye'),wind:max(0,c('wind')),wag:c('wag')*sin(this.at(this.wp,t))*1.2,blink:bl};}
  put(st,id,t,o={}){const[x,z,h]=this.pos(t);this.tt=t;return st.actor(id,'dog',this.pose(t),x,z,h,{box:[-.62,.62,-.18,.95],bias:.12,...o});}
  pasos(){const L=[];for(let i=1;i<this.N;i++)for(const p of[0,.5]){const a=Math.floor(this.W[i-1]+p),b=Math.floor(this.W[i]+p);if(b>a)L.push([this.T0+i*DT,this.X[i],this.Z[i],this.V[i],p?1:0]);}return L;}
}
// correa: de la mano del papá al collar, con la caída que da el largo que sobra
export function correa(st,id,amo,perro,t,o={}){const s=o.lado??1,L=o.largo||1.45,P=amo.pose(t),[ax,az,ah]=amo.pos(t),D=amo.def,a=P[s>0?'aL':'aR'].t,ln=P.lean*R,h=ah*R,f=P.hipF+sin(ln)*(D.tor||.47)*.93+a[0],l=s*(D.sh||.165)+a[2],hand=[ax+sin(h)*f+cos(h)*l,(D.leg||.8)+.07+P.hipU+cos(ln)*(D.tor||.47)*.93+a[1],az+cos(h)*f-sin(h)*l];
  const[px,pz,ph]=perro.pos(t),Q=perro.pose(t),q=ph*R,col=[px+sin(q)*.15*1.2,(.285+Q.up+Q.hu*.6)*1.2,pz+cos(q)*.15*1.2],cam=st.E.cam.position,ca=atan2(cam.x-px,cam.z-pz),Rx=cos(ca),Rz=-sin(ca),pl=p=>[(p[0]-px)*Rx+(p[2]-pz)*Rz,p[1]],A=pl(hand),B=pl(col),d=hypot(hand[0]-col[0],hand[1]-col[1],hand[2]-col[2]),sag=d>=L?0:Math.sqrt(L*L-d*d)*.42+.02*sin(t*7.3);
  st.actor(id,{leg:.8},{...basePose(),none:1},px,pz,0,{shadow:0,bias:o.bias??.05,k:0,box:o.box||[-1.7,1.7,-.12,1.9],only:pen=>{const n=16,p=[];for(let i=0;i<=n;i++){const u=i/n;p.push([mix(A[0],B[0],u),max(.03,mix(A[1],B[1],u)-sag*4*u*(1-u)*(.75+.5*u))]);}pen.curve(p,2.3);pen.curve(p,1.05,'#c8303a');}});}

// dormido, hecho un rosco: lomo redondo con el saco de rayas, la cola le tapa las patas y la barbilla descansa adelante. E = {r: respiración 0..1, oreja, pata, sonrisa}
export function rosco(pen,E){const lw0=pen.lw;pen.lw=lw0*.62;const c=pen.c,G='#4b4a50',TN='#b57a45',TN2='#d6a56c',r=E.r,H=.150+.007*r;
  fur(pen,.095,.070,.085,.070,17,.018,12,G,{g:.7});                                   // anca
  const L=[[-.125,.03],[-.135,.085],[-.085,H*.98],[0,H*1.10],[.085,H*.98],[.135,.08],[.125,.03],[0,.012]];pen.smooth(L);pen.fs(G);c.save();pen.smooth(L);c.clip();
  const col=['#c22f35','#efe9dc','#2f7a48','#efe9dc'];for(let i=0;i<9;i++){const a=-.125+i*.0225;c.fillStyle=col[i%4];c.beginPath();c.moveTo(a,-.02);c.quadraticCurveTo(a-.012+.02*(a+.05),.09,a*.62-.01,.20);c.lineTo((a+.024)*.62-.01,.20);c.quadraticCurveTo(a+.012+.02*(a+.05),.09,a+.024,-.02);c.fill();}c.restore();pen.curve([[.078,.02],[.072,.09],[.046,.155]],.8);
  c.save();c.translate(.055,.030+.004*E.pata);c.rotate(.12+.10*E.pata);fur(pen,0,0,.085,.024,17,.012,31,'#1f1d20');c.restore();                 // cola enroscada
  pen.ell(-.045,.024,.040,.019,TN,INK,.8);pen.ell(-.005+.004*E.pata,.020+.003*E.pata,.034,.017,TN2,INK,.8);                                    // patas delanteras
  c.save();c.translate(-.125,.086+.004*r);c.rotate(.20+.03*r+.05*E.oreja);
  for(const[s,x]of[[1,.052],[-1,-.040]]){const k=s>0?E.oreja:E.oreja*.4,t=[x+s*(.030+.018*k),.112+.020*k];pen.poly([[x-.030,.050],[t[0]-s*.004,t[1]],[x+.026,.046]]);pen.fs('#57413a');pen.poly([[x-.014,.056],[t[0]-s*.006,t[1]-.022],[x+.012,.054]]);c.fillStyle='#c9907c';c.fill();}
  fur(pen,0,0,.090,.080,20,.018,8,'#75747c',{g:.5});c.save();fur(pen,0,0,.090,.080,20,.018,8,'#75747c',{nofs:1});c.clip();fur(pen,-.010,-.024,.074,.066,14,.013,4,TN,{nofs:1});c.fillStyle=TN;c.fill();c.restore();
  fur(pen,-.012,-.050,.036,.024,12,.010,17,TN2,{g:.8});pen.ell(-.014,-.036,.0125,.0085,'#100d0d',INK,.3);c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(-.011,-.033,.0025,0,7);c.fill();pen.curve([[-.032,-.050],[-.014,-.058-.003*E.sonrisa],[.004,-.050+.003*E.sonrisa]],.8);
  for(const x of[-.050,.024]){pen.curve([[x-.017,.008],[x,-.006],[x+.017,.008]],1.35);pen.curve([[x-.013,.031],[x,.037],[x+.013,.031]],1.1,'#3a2418');}c.restore();pen.lw=lw0;}
