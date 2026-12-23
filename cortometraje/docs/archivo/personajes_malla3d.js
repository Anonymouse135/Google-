import * as T from '/three.module.js';
import {REPARTO} from './reparto.js'; import {dibujarCara,AZ,CW,CH} from './cara.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, cl=(x,a,b)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const COL={}; const rgb=h=>COL[h]||(COL[h]=(c=>[c.r,c.g,c.b])(new T.Color(h)));   // lineal
export const JN=['hips','spine','chest','neck','head','lsho','larm','lfore','lhand','rsho','rarm','rfore','rhand','lup','lleg','lfoot','ltoe','rup','rleg','rfoot','rtoe'];
const RN=['hips','spine','chest','neck','head','lhand','rhand','lfoot','rfoot'];
const FN=['cejaL','cejaR','fruncir','parp','boca','sonrisa','labio','ox','oy','resp','punoL','punoR','golpe','senL','senR'];
export function pose(A,buf,t,fps){            // interpola la actuación en cualquier instante (submuestras del obturador)
  const x=cl(t*fps,0,A.n-1.001), i=Math.floor(x), w=x-i, a=A.off+i*A.ancho, b=a+A.ancho, o={p:{},q:{},f:{}};
  JN.forEach((n,k)=>{o.p[n]=V(lerp(buf[a+k*3],buf[b+k*3],w),lerp(buf[a+k*3+1],buf[b+k*3+1],w),lerp(buf[a+k*3+2],buf[b+k*3+2],w));});
  RN.forEach((n,k)=>{const s=63+k*4,q=new T.Quaternion(buf[a+s],buf[a+s+1],buf[a+s+2],buf[a+s+3]);q.slerp(new T.Quaternion(buf[b+s],buf[b+s+1],buf[b+s+2],buf[b+s+3]),w);o.q[n]=q;});
  FN.forEach((n,k)=>o.f[n]=lerp(buf[a+99+k],buf[b+99+k],w)); return o;}
// ---------- malla dinámica
class Malla{
  constructor(){this.p=[];this.n=[];this.c=[];this.l=[];this.i=[];this.nv=0;this.t=0;}
  v(p,n,c,l,b){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.c.push(c[0],c[1],c[2]);this.l.push(l,b,this.t);return this.nv++;}
  // tubo por puntos con radios (elipse a×b), tapas redondas
  tubo(pts,rad,col,o={}){const N=o.seg||14,lin=o.linea??1,m=pts.length;let ref=o.ref||null;const an=[];
    const T0=[];for(let k=0;k<m;k++){const t=V().subVectors(pts[Math.min(m-1,k+1)],pts[Math.max(0,k-1)]).normalize();T0.push(t);}
    let u=ref?ref.clone():(Math.abs(T0[0].y)<.9?V(0,1,0):V(1,0,0)); const rings=[];
    const anillo=(c,t,a,b,cap)=>{u.addScaledVector(t,-u.dot(t)).normalize();const w=V().crossVectors(t,u),r=[];for(let j=0;j<N;j++){const g=j/N*6.28318530718,cs=Math.cos(g),sn=Math.sin(g);const n=V().addScaledVector(u,cs*b).addScaledVector(w,sn*a);const nn=V().addScaledVector(u,cs*a).addScaledVector(w,sn*b).normalize();if(cap)nn.addScaledVector(t,cap).normalize();const q=typeof col=='function'?col(rings.length,g):col;r.push(this.v(V().copy(c).add(n),nn,q,lin,typeof o.bias=='function'?o.bias(rings.length):Math.max(a,b)*(o.bias??1)));}rings.push(r);};
    const E=o.plano||1; const R=k=>{const r=rad[k];return Array.isArray(r)?r:[r,r*E];};
    if(o.tapaA!==0){const[a,b]=R(0),h=(o.tapaA??1);for(const g of[1.45,1.15,.8,.4]){const s=Math.sin(g),c=Math.cos(g);anillo(V().copy(pts[0]).addScaledVector(T0[0],-s*Math.min(a,b)*h),T0[0],a*c,b*c,-s*1.6);}}
    for(let k=0;k<m;k++){const[a,b]=R(k);anillo(pts[k],T0[k],a,b,0);}
    if(o.tapaB!==0){const[a,b]=R(m-1),h=(o.tapaB??1);for(const g of[.4,.8,1.15,1.45]){const s=Math.sin(g),c=Math.cos(g);anillo(V().copy(pts[m-1]).addScaledVector(T0[m-1],s*Math.min(a,b)*h),T0[m-1],a*c,b*c,s*1.6);}}
    this.coser(rings,true);return this;}
  coser(r,cerrar,inv,tapas=true){for(let k=0;k<r.length-1;k++){const A=inv?r[k+1]:r[k],B=inv?r[k]:r[k+1],N=A.length;for(let j=0;j<(cerrar?N:N-1);j++){const j2=(j+1)%N;this.i.push(A[j],A[j2],B[j],A[j2],B[j2],B[j]);}}
    if(cerrar&&tapas)for(const[R,f]of[[r[0],!!inv],[r[r.length-1],!inv]]){for(let j=1;j<R.length-1;j++)f?this.i.push(R[0],R[j],R[j+1]):this.i.push(R[0],R[j+1],R[j]);}}
  // anillos arbitrarios: f(k,ang)->[punto,normal]
  loft(K,N,f,col,lin,bias,cerrar=true,inv=false){const r=[];for(let k=0;k<K;k++){const a=[];for(let j=0;j<N;j++){const[p,n,c]=f(k/(K-1),j/N*6.28318530718);a.push(this.v(p,n,c||col,lin,bias));}r.push(a);}this.coser(r,cerrar,inv);return r;}
  trazo(pts,w,col){return this.tubo(pts,pts.map((_,i)=>w*Math.max(.25,Math.sin(Math.PI*(i+.6)/(pts.length+.2)))),col,{seg:6,linea:0});}
}
const curva=(a,b,c,k)=>{     // miembro de dos huesos con el codo/rodilla redondeado como tela
  const o=[],m1=V().lerpVectors(b,a,k),m2=V().lerpVectors(b,c,k);for(const t of[0,.25,.5,.75])o.push(V().lerpVectors(a,m1,t));
  for(const t of[0,.25,.5,.75,1]){const p=V().lerpVectors(m1,b,t),q=V().lerpVectors(b,m2,t);o.push(p.lerp(q,t));}for(const t of[.25,.5,.75,1])o.push(V().lerpVectors(m2,c,t));return o;};
const rint=(r,u)=>u<.5?lerp(r[0],r[1],u*2):lerp(r[1],r[2],u*2-1);
// ---------- cabeza
function perfil(c,y){              // y en [-1,1] -> factor de ancho (mandíbula) y de fondo
  const e=y<0?c.mand:2.15, a=Math.pow(Math.max(0,1-Math.pow(Math.abs(y),e)),1/ (y<0?2.0:2.05)); const men=y<0?1-.20*ss(.25,1,-y)*(c.mand>2.5?.85:1):1; return a*men;}
function radio(c,az,y){            // superficie de la cabeza en coords locales (cara a +Z)
  const p=perfil(c,y), s=Math.sin(az),k=Math.cos(az); let x=s*c.w*p, z=k*(k>0?c.d*.96:c.d*1.02)*p*(y<0&&k<0?1-.22*ss(0,.9,-y):1);
  const yy=y*c.h/2; if(k>0){const nz=Math.exp(-Math.pow(az/.16,2)); const b=ss(.10,-.21,y)*ss(-.33,-.225,y); z+=nz*b*c.nariz; z+=Math.exp(-Math.pow(az/.45,2))*ss(-.60,-.80,y)*.006*(c.mand>2.4?1.4:1); z+=Math.exp(-Math.pow(az/.30,2))*Math.exp(-Math.pow((y+.46)/.07,2))*.0035; z-=Math.exp(-Math.pow((Math.abs(az)-.40)/.24,2))*Math.exp(-Math.pow((y-.04)/.12,2))*.004;}
  return V(x,yy,z);}
const EPS=.02;
function normalCab(c,az,y){const a=radio(c,az+EPS,y).sub(radio(c,az-EPS,y)),b=radio(c,az,Math.min(.999,y+EPS)).sub(radio(c,az,Math.max(-.999,y-EPS)));const n=a.cross(b).normalize();if(!(n.lengthSq()>.5))return V(0,Math.sign(y),0);return n;}
function geomCabeza(c){const M=56,N=72,P=[],Nn=[],U=[],I=[];const R=(c.w+c.d)/2;
  for(let i=0;i<=M;i++){const y=-Math.cos(Math.PI*i/M)*.9995;for(let j=0;j<=N;j++){const az=(j/N-.5)*2*Math.PI;const p=radio(c,az,y),n=normalCab(c,az,y);P.push(p.x,p.y,p.z);Nn.push(n.x,n.y,n.z);
    const S=CW/(2*AZ*R);U.push(.5+az/(2*AZ),1-(CH*.47-p.y*S)/CH);}}
  for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,d=a+N+1,e=d+1;I.push(a,b,d,b,e,d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  g.setAttribute('ink',new T.Float32BufferAttribute(new Float32Array(P.length/3*2).map((_,i)=>i%2?.012:1),2));g.setIndex(I);return g;}
// ---------- pelo: casco + mechones con peso (la punta sigue tarde a la cabeza)
const rnd=s=>{let x=s;return()=>{x=(x*16807)%2147483647;return x/2147483647}};
const LINEA={aplastado:a=>.50-.10*Math.cos(a*2),volumen:a=>.56,rapado:a=>.60,copete:a=>.56,crespo:a=>.55,largo:a=>.60,cola:a=>.62,hongo:a=>.42,mona:a=>.60,ondas:a=>.60-.03*Math.cos(a*3)};
function hairline(st,az){const A=Math.abs(az),f=LINEA[st](az),pat=st=='hongo'?.12:st=='largo'?-.05:st=='aplastado'?.05:-.02,nu=st=='rapado'?-.40:st=='volumen'?-.52:-.58;
  if(A<1.05)return f;if(A<1.32)return lerp(f,pat,ss(1.05,1.32,A));if(A<1.78)return pat;return lerp(pat,nu,ss(1.78,2.3,A));}
function mechones(st,c){const r=rnd(st.length*977+13),L=[],Q=(az,y,dir,len,w,cur,ex={})=>L.push({az,y,dir,len,w,cur,...ex}),n=(a,b)=>lerp(a,b,r());
  if(st=='volumen'){ // hacia atrás y a un lado, con cuerpo
    for(let k=0;k<4;k++)for(let i=0;i<13;i++){const az=lerp(-1.18,1.18,i/12)+n(-.05,.05);Q(az,.55+.12*k+n(-.02,.02),[az*.35+.42,1.05-.18*k,.62-.52*k],n(.058,.078)-(Math.abs(az)>.95?.02:0),n(.015,.021),[.25,-1.15,-1.0],{});}
    for(let i=0;i<5;i++)Q(-.50+i*.17,.60,[-.30+.1*i,1.0,.42],n(.046,.060),.0125,[-.40+i*.1,-.75,-.55],{suelto:1});
    for(let i=0;i<16;i++)Q(1.5+n(0,3.28),n(-.05,.55),[0,-.6,0],n(.030,.042),n(.013,.017),[0,-.8,0],{rad:.45});}
  if(st=='aplastado'){for(let i=0;i<15;i++){const az=lerp(-1.25,1.25,i/14);Q(az,.80,[az*.75,-.25,.9],n(.080,.102),n(.012,.017),[az*.1,-1.1,-.25],{pega:1});}
    for(let i=0;i<20;i++)Q(1.35+n(0,3.58),n(.05,.6),[0,-1,0],n(.050,.08),n(.013,.017),[0,-.4,0],{rad:1,pega:1});}
  if(st=='copete'){for(let k=0;k<3;k++)for(let i=0;i<10;i++){const az=lerp(-1,1,i/9);Q(az,.56+.14*k,[az*.5-.3,.85,.75-.45*k],n(.045,.066),n(.011,.015),[-.35,-.35,.2]);}for(let i=0;i<16;i++)Q(1.4+n(0,3.4),n(-.1,.55),[0,-.6,0],n(.034,.05),.013,[0,-.5,0],{rad:1});}
  if(st=='crespo'){for(let i=0;i<78;i++){const az=n(-3.1,3.1),y=Math.max(hairline(st,az)+.05,n(.05,.97));Q(az,y,[0,.45,0],n(.030,.045),n(.014,.019),[n(-1.6,1.6),n(-1.4,.4),n(-1.6,1.6)],{rad:1.1});}}
  if(st=='hongo'){for(let i=0;i<19;i++){const az=lerp(-1.62,1.62,i/18);Q(az,.82,[Math.sin(az)*.95,-.12,Math.cos(az)*.95],n(.100,.112),n(.014,.018),[0,-1.5,0],{pega:1});}for(let i=0;i<22;i++)Q(1.55+n(0,3.18),n(.2,.75),[0,-.8,0],n(.065,.09),.016,[0,-.7,0],{rad:1});}
  if(st=='largo'){for(let i=0;i<40;i++){const u=i/39,az=lerp(.98,2*Math.PI-.98,u);Q(az,.80-.16*(i%3),[Math.sin(az)*.55,-.7,Math.cos(az)*.55],n(.30,.36),n(.019,.024),[Math.sin(az)*-.1,-.8,-.12],{largo:1});}for(let i=0;i<7;i++)Q(-.85+.28*i,.86,[(-.85+.28*i)*1.4,.05,.62],n(.085,.10),.014,[(i-2)*.32,-1.3,-.1],{pega:1});}
  if(st=='cola'){for(let i=0;i<14;i++)Q(Math.PI+n(-.12,.12),.50+n(-.06,.06),[n(-.18,.18),.12,-1],n(.21,.27),n(.015,.020),[n(-.2,.2),-1.7,.35],{largo:1});for(const s of[-1,1])Q(s*1.02,.55,[s*.3,-.6,.5],.085,.0075,[s*-.1,-.6,-.2],{suelto:1});}
  if(st=='mona'){for(const s of[-1,1])Q(s*1.0,.5,[s*.25,-.7,.4],.07,.006,[s*-.1,-.5,-.2],{suelto:1});}
  if(st=='ondas'){for(let k=0;k<3;k++)for(let i=0;i<11;i++){const az=lerp(-1.15,1.15,i/10)+n(-.04,.04);Q(az,.55+.15*k,[az*.55+.25,.75,.85-.45*k],n(.042,.058),n(.015,.019),[.5,-1.25,-.35],{});}for(let i=0;i<22;i++)Q(1.35+n(0,3.58),n(-.10,.65),[n(-.3,.3),-.35,0],n(.026,.036),n(.014,.018),[0,-.9,0],{rad:.5});}
  if(st=='rapado'){for(let i=0;i<12;i++){const az=lerp(-1.0,1.0,i/11);Q(az,.64,[az*.4,.8,.5],n(.016,.024),.010,[0,-.2,-.2]);}}
  return L;}
export class Personaje{
  constructor(nombre,mats){this.nombre=nombre;const c=this.c=REPARTO[nombre];this.grupo=new T.Group();this.mats=mats;
    this.fill=new T.Mesh(new T.BufferGeometry(),mats.relleno());this.line=new T.Mesh(this.fill.geometry,mats.linea());this.line.material.uniforms=this.fill.material.uniforms;
    const cv=this.cv=document.createElement('canvas');cv.width=CW;cv.height=CH;this.g=cv.getContext('2d',{willReadFrequently:true});this.tex=new T.CanvasTexture(cv);this.tex.colorSpace=T.SRGBColorSpace;this.tex.anisotropy=4;this.tex.generateMipmaps=true;this.tex.minFilter=T.LinearMipmapLinearFilter;
    const gc=geomCabeza(c.cab);this.cab=new T.Mesh(gc,mats.relleno(this.tex));this.cab.material.uniforms.pielc.value.set(...rgb(c.piel));this.cabL=new T.Mesh(gc,mats.linea());this.cabL.material.uniforms=this.cab.material.uniforms;
    for(const m of[this.fill,this.line,this.cab,this.cabL]){m.frustumCulled=false;this.grupo.add(m);} this.cab.matrixAutoUpdate=this.cabL.matrixAutoUpdate=false;this.mech=mechones(c.pelo,c.cab);this.ult='';this.des=0;}
  set luz(L){for(const m of[this.fill,this.cab]){const u=m.material.uniforms;u.amb.value=L.amb;u.key.value=L.key;u.kdir.value=L.kdir;u.kvis.value=L.kvis;}}
  actualizar(P,Pd,P2){   // P: pose; Pd: pose hace ~0,07 s (inercia de pelo y tela)
    const c=this.c,M=new Malla(),p=P.p,q=P.q,f=P.f,ink=rgb(c.tinta),W=c.palo*.017,des=this.des,sk=rgb(c.piel),ng=(c.ng||1)*(c.pest?.84:1),gr=c.gordo||0;
    const loc=(o,Q,x,y,z)=>V(x,y,z).applyQuaternion(Q).add(o);
    // --- cuello de palito
    const hc=loc(p.head,q.head,0,c.cab.h*.40,.012); this.centroCab=hc;
    M.t=1;M.tubo([loc(p.neck,q.chest,0,-.07,-.004),loc(p.neck,q.chest,0,.0,.0),p.head.clone().lerp(p.neck,.35),loc(p.head,q.head,0,.012,-.004),loc(p.head,q.head,0,.05,-.004)],[.066,.058,.0535,.053,.053].map(r=>r*ng),sk,{seg:16,linea:.9,bias:.05});M.t=0;
    // --- torso
    const t=c.torso,H=P.H||1.7,qh=q.hips,qc=q.chest,base=loc(p.hips,qh,0,-.055,0),bajo=p.hips.clone(),top=p.neck.clone();
    const dl=V().subVectors(Pd.p.hips,p.hips).multiplyScalar(.30);dl.y*=.4;
    const L1=p.hips.distanceTo(p.neck), eje=u=>{ // curva cadera->cuello
      const a=base,b=p.spine.clone().lerp(p.chest,.35),d=p.chest.clone().lerp(p.neck,.25);const x=1-u;return V().addScaledVector(a,x*x*x).addScaledVector(b,3*x*x*u).addScaledVector(d,3*x*u*u).addScaledVector(top,u*u*u);};
    const sh=p.larm.distanceTo(p.rarm)/2,re=f.resp*.0045;
    const EST=[[0,t.hem,t.fc*.86,t.bc*1.0],[.10,t.hem*1.01,t.fc*.93,t.bc*1.02],[.34,t.cint,t.fc,t.bc*.94],[.58,lerp(t.cint,t.pecho,.75),lerp(t.fc,t.fp,.7),t.bp*.98],[.76,t.pecho,t.fp,t.bp],[.88,Math.max(sh*.93,t.pecho*.9),t.fp*.82,t.bp*.90],[.955,sh*.74,t.fp*.56,t.bp*.66],[1.0,.066*ng,.062*ng,.064*ng]];
    const est=u=>{let k=0;while(k<EST.length-2&&u>EST[k+1][0])k++;const w=cl((u-EST[k][0])/(EST[k+1][0]-EST[k][0]),0,1),s=w*w*(3-2*w);return[1,2,3].map(i=>lerp(EST[k][i],EST[k+1][i],k>4?w:lerp(w,s,.5)));};
    const nudo=(u,g,ex=0)=>{const[a,fr,bk]=est(u),C=eje(u),Q=qh.clone().slerp(qc,ss(.05,.75,u)),sn=Math.sin(g),cs=Math.cos(g),e=.86;const X=Math.sign(sn)*Math.pow(Math.abs(sn),e),Z=Math.sign(cs)*Math.pow(Math.abs(cs),e);const rz=(cs>0?fr+re*ss(.3,.8,u)+gr*.030*Math.exp(-Math.pow((u-.24)/.17,2)):bk);
      const v=V(X*(a+ex),0,Z*(rz+ex)).applyQuaternion(Q).add(C);if(u<.35)v.addScaledVector(dl,1-u/.35);if(u<.30){const w=1-ss(.16,.30,u),D=V().subVectors(v,C);const y0=D.dot(V(0,1,0).applyQuaternion(Q));D.addScaledVector(V(0,1,0).applyQuaternion(Q),-y0);const l0=D.length();if(l0>.01){D.divideScalar(l0);let mx=l0;for(const s of['l','r'])for(const h of[0,.06,.12,.18]){const q0=V().lerpVectors(p[s+'up'],p[s+'leg'],h).sub(C);const lat=q0.clone().addScaledVector(D,-q0.dot(D));if(lat.length()<c.pierna[0]*1.25)mx=Math.max(mx,q0.dot(D)+Math.sqrt(Math.max(0,1.35*c.pierna[0]**2-lat.lengthSq()*.8)));}v.addScaledVector(D,(Math.min(mx,l0+.09)-l0)*w);}}return v;};
    const saco=rgb(c.saco),puno=rgb(c.puno);const nn=(F,u,g)=>{const a=F(u,g+.05).sub(F(u,g-.05)),b=F(Math.min(1,u+.03),g).sub(F(Math.max(0,u-.03),g));return b.cross(a).normalize().negate();};
    const us=[0,.028,.055,.056,.14,.24,.34,.44,.54,.64,.72,.79,.85,.90,.94,.97,1];
    M.loft(us.length,28,(k,g)=>{const u=us[Math.round(k*(us.length-1))];const F=(a,b)=>nudo(a,b);return[nudo(u,g,u<.056?-.004:0),nn(F,u,g),u<.056?puno:saco];},saco,1,.075);
    // camisa por fuera cuando la ropa se desordena
    if(des>0){const s=rgb(c.cuello),A=[];for(let i=0;i<=8;i++){const g=lerp(.15,1.5,i/8);A.push([nudo(.02,g,-.004),nudo(.0,g,.004).addScaledVector(V(0,-1,0),(.035+.022*Math.sin(i*1.1))*des)]);}const r=A.map(a=>a.map(v=>M.v(v,V(0,0,1).applyQuaternion(qh),s,1,.02)));for(let i=0;i<8;i++)M.i.push(r[i][0],r[i][1],r[i+1][0],r[i+1][0],r[i][1],r[i+1][1],r[i][0],r[i+1][0],r[i][1],r[i+1][0],r[i+1][1],r[i][1]);}
    // cuello de camisa y escote en V
    const cu=rgb(c.cuello),cg=(g,u,e)=>nudo(u,g,e);
    {const N=20,r=[];for(let k=0;k<4;k++){const a=[];for(let j=0;j<N;j++){const g=j/N*6.28318,fr=Math.max(0,Math.cos(g));const u=[1.0,.997,.991-.010*fr,.986-.044*Math.pow(fr,3)][k],e=[-.004,.005,.010,.013][k];const v=cg(g,u,e);if(k==0)v.addScaledVector(V(0,1,0).applyQuaternion(qc),.020-.012*fr);a.push(M.v(v,V(Math.sin(g),.35,Math.cos(g)).applyQuaternion(qc).normalize(),cu,.8,.02));}r.push(a);}M.coser(r,true,true,false);}
    if(c.ropa!='casa'){for(const s of[-1,1])M.trazo([cg(s*.05,.895,.004),cg(s*.16,.93,.006),cg(s*.42,.958,.008)],.0042,puno);
      const e0=cg(.62,.80,.004),qx=qc;if(!c.prom)for(const[x,y,z]of[[0,0,.9],[.006,0,.6],[-.006,0,.6]])M.tubo([loc(e0,qx,x,.012,0),loc(e0,qx,x*.6,-.014,0)],[.0062*z+.002,.003],rgb('#c9a94e'),{seg:6,linea:.5});}
    for(const[g0,u0,g1,u1,g2,u2,w]of[[1.25,.80,1.0,.74,.70,.715,.0050],[-1.25,.80,-1.0,.74,-.70,.715,.0050],[1.45,.70,1.2,.665,.95,.66,.0038],[-1.45,.70,-1.2,.665,-.95,.66,.0038],[1.5,.13,1.2,.17,.85,.165,.0042],[-1.5,.12,-1.15,.15,-.8,.14,.0042]])M.trazo([cg(g0,u0,.002),cg((g0+g1)/2,(u0+u1)/2,.003),cg(g1,u1,.003),cg((g1+g2)/2,(u1+u2)/2,.003),cg(g2,u2,.002)],w,ink);
    // pliegues de tela: en la cintura y bajo el brazo, dependen de la postura
    const gir=Math.abs(V(1,0,0).applyQuaternion(qh.clone().invert().multiply(qc)).z);
    if(gir>.12)for(const s of[-1,1])M.trazo([cg(s*1.35,.30,.0015),cg(s*1.0,.335,.0025),cg(s*.70,.36,.0025)],.0030,ink);
    if(c.prom){const z=rgb(c.manga_c);M.tubo([.06,.2,.35,.5,.65,.8,.9].map(u=>cg(0,u,.0035)),[1,1,1,1,1,1,1].map(()=>.0032),z,{seg:6,linea:0});for(const u of[.3,.5,.7])M.tubo([cg(.10,u,.003),cg(.13,u,.003)],[.006,.006],z,{seg:8,linea:0});}
    if(c.delantal){const d=rgb(c.delantal),r=[];for(let i=0;i<=8;i++){const g=lerp(-1.1,1.1,i/8);r.push([.60,.40,.2,.03].map((u,k)=>M.v(cg(g*(k?1:.62),u,.006),V(Math.sin(g),0,Math.cos(g)).applyQuaternion(qc),d,0,.02)).concat(M.v(cg(g,0,.02).add(V(0,-.17,0)),V(Math.sin(g),0,Math.cos(g)).applyQuaternion(qh),d,0,.02)));}{const pv=i=>V(M.p[i*3],M.p[i*3+1],M.p[i*3+2]);for(const L of[r[0],r[8],r.map(a=>a[4]),r.map(a=>a[0])])M.tubo(L.map(pv),L.map(()=>.0030),ink,{seg:6,linea:0});M.tubo([-1.6,-1.1,-.6,0,.6,1.1,1.6].map(g=>cg(g,.40,.010)),[1,1,1,1,1,1,1].map(()=>.008),d,{seg:6,linea:.4});for(const g of[-.35,.35])M.tubo([cg(g*.62,.60,.008),cg(g*.62,.80,.008),cg(g*.75,.955,.010)],[.007,.007,.007],d,{seg:6,linea:.4});}for(let i=0;i<8;i++)for(let k=0;k<4;k++){const a=r[i][k],b=r[i+1][k],e=r[i][k+1],h=r[i+1][k+1];M.i.push(a,e,b,b,e,h,a,b,e,b,h,e);}}
    // --- piernas
    const pant=rgb(c.pant),fal=c.ropa=='falda';
    for(const s of['l','r']){const g=s=='l'?1:-1,up=p[s+'up'],k=p[s+'leg'],a=p[s+'foot'],qf=q[s+'foot'];
      if(fal){M.tubo([up,V().lerpVectors(up,k,.5),k,V().lerpVectors(k,a,.45)],[.060,.054,.043,.040],(M.t=1,sk),{seg:14,linea:1});M.t=0;M.tubo([V().lerpVectors(k,a,.36),V().lerpVectors(k,a,.62),V().lerpVectors(k,a,1.0)],[.046,.043,.032],rgb('#dcd8d0'),{seg:12});}
      else{const fin=V().lerpVectors(a,k,.055),C=curva(V().lerpVectors(up,k,-.02),k,fin,.22),R=C.map((_,i)=>rint(c.pierna,i/(C.length-1)));R[R.length-1]*=1.08;R[R.length-2]*=1.04;
        M.t=1;M.tubo([V().lerpVectors(k,a,.8),a],[.034,.032],sk,{seg:10,linea:.8});M.t=0;M.tubo(C,R,pant,{seg:14,tapaB:.12,ref:V(0,0,1).applyQuaternion(qf)});
        const fd=V().subVectors(V().lerpVectors(up,a,.5),k),fl=fd.length();   // arrugas detrás de la rodilla y sobre el zapato
        const ad=V(0,0,1).applyQuaternion(qf).addScaledVector(V(0,1,0),-V(0,0,1).applyQuaternion(qf).y).normalize(),lt=V().crossVectors(V(0,1,0),ad);
        if(fl>.03){const w=.0022+.018*Math.min(.12,fl);for(const e of[-1,1])M.trazo([k.clone().addScaledVector(ad,-c.pierna[1]*.75).addScaledVector(lt,e*c.pierna[1]*.70),k.clone().addScaledVector(ad,-c.pierna[1]*.05).addScaledVector(lt,e*c.pierna[1]*1.0),k.clone().addScaledVector(ad,c.pierna[1]*.45).addScaledVector(lt,e*c.pierna[1]*.88).add(V(0,-.012,0))],w,ink);}
        const h=V().lerpVectors(a,k,.12);for(const e of[-1,1])M.trazo([h.clone().addScaledVector(ad,c.pierna[2]*.92).addScaledVector(lt,e*.008),h.clone().addScaledVector(ad,c.pierna[2]*.72).addScaledVector(lt,e*c.pierna[2]*.75).add(V(0,.007,0))],.0026,ink);}
      // zapato
      const zap=rgb(c.zap),sue=rgb(c.suela),Lh=.036*P.Hc,Lt=.080*P.Hc+.034,an=.041*(c.palo>1.1?1.12:1),toe=V().subVectors(p[s+'toe'],a).applyQuaternion(qf.clone().invert()),yb=-.043*P.Hc;
      const flex=(z,y)=>{ // punta que dobla: si el talón está arriba los dedos quedan en el piso
        const v=V(0,y,z);if(z>toe.z){const e=new T.Euler().setFromQuaternion(qf,'YXZ');const b=cl(e.x,0,.9);v.sub(V(0,yb,toe.z)).applyAxisAngle(V(1,0,0),-b).add(V(0,yb,toe.z));}return v;};
      const zs=[-Lh-.004,-Lh+.012,-.01,.03,.065,.10,.125,Lt-.018,Lt],ha=[.030,.066,.074,.070,.054,.044,.038,.030,.012],wa=[.55,.86,.88,.84,.95,1.04,1.0,.80,.42];
      for(const[ca,y0,yf,ex,li]of[[zap,.012,1,0,1],[sue,0,0,.004,1]]){M.loft(zs.length,14,(kk,gg)=>{const i=Math.round(kk*(zs.length-1)),sn=Math.sin(gg),cs=Math.cos(gg),hh=yf?ha[i]:.013,wd=an*wa[i]+ex;const y=yb+y0+(yf?(cs*.5+.5)*(hh-y0):(cs*.5+.5)*hh);const X=Math.sign(sn)*Math.pow(Math.abs(sn),.7)*wd*(yf&&cs>0?1-.35*cs:1);const z=zs[i]+(i==0?-ex:i==8?ex:0);const v=flex(z,y);v.x=X;return[v.applyQuaternion(qf).add(a),V(sn,cs*.9,i<1?-1.2:i>7?1.2:0).normalize().applyQuaternion(qf),ca];},ca,li*.9,.03,true,true);}
      if(!fal)for(let i=0;i<3;i++){const y=yb+.068-.007*i,z=.035+.018*i;M.trazo([V(-.014,y,z),V(0,y+.005,z+.002),V(.014,y,z)].map(v=>v.applyQuaternion(qf).add(a)),.0026,rgb(c.suela=='#3a3634'?'#8b8680':'#f2efe8'));}
    }
    if(fal){const fc=rgb(c.falda),kn=V().addVectors(p.lleg,p.rleg).multiplyScalar(.5),hh=V().lerpVectors(p.hips,kn,.82);M.loft(7,30,(u,g)=>{const C=V().lerpVectors(loc(p.hips,qh,0,-.02,0),hh,u),s=Math.sin(g),k=Math.cos(g),fl=1+.045*u*Math.cos(g*10);const sp=Math.abs(V().subVectors(p.lleg,p.rleg).applyQuaternion(qh.clone().invert()).z)*.45*u;const v=V(s*lerp(t.hem*.98,.185,u)*fl,0,k*(lerp(t.fc,.150,u)+sp)*fl).applyQuaternion(qh).add(C);v.addScaledVector(dl,u*3);return[v,V(s,.15,k).applyQuaternion(qh).normalize()];},fc,1,.07,true,true);
      for(let i=0;i<9;i++){const g=(i+.5)/9*6.283;M.trazo([.25,.6,.97].map(u=>{const C=V().lerpVectors(loc(p.hips,qh,0,-.02,0),hh,u),s=Math.sin(g),k=Math.cos(g);const sp=Math.abs(V().subVectors(p.lleg,p.rleg).applyQuaternion(qh.clone().invert()).z)*.45*u;return V(s*lerp(t.hem,.186,u),0,k*(lerp(t.fc,.151,u)+sp)).applyQuaternion(qh).add(C).addScaledVector(dl,u*3);}),.0026,ink);}}
    // --- brazos
    for(const s of['l','r']){const g=s=='l'?1:-1,a=p[s+'arm'],e=p[s+'fore'],h=p[s+'hand'],Q=q[s+'hand'],m=c.manga;
      const fin=V().lerpVectors(e,h,c.pulsera&&s=='l'?.70:.80),ini=V().lerpVectors(a,p[s+'sho'],.38);
      const wr=(c.pest?.0215:.0255)*(1+.14*gr)*(c.nino?.82:1);M.t=1;M.tubo([V().lerpVectors(e,h,.55),V().lerpVectors(e,h,.8),h],[wr*1.18,wr*1.02,wr*.96],sk,{seg:12,linea:.85});M.t=0;
      const C=curva(a,e,fin,.24);C.unshift(ini);C.splice(1,1,V().lerpVectors(ini,C[1],.62),V().lerpVectors(C[1],C[2],.30));const R=C.map((_,i)=>rint(m,Math.max(0,(i-1)/(C.length-2))));R[0]=m[0]*.50;R[1]=m[0]*.74;R[2]=m[0]*.92;C[0].y-=.004;
      const nC=C.length;M.tubo(C,R,c.manga_c?rgb(c.manga_c):saco,{seg:18,tapaB:.15,tapaA:.8,bias:k=>k<7?-.06:k==7?-.01:k==8?.02:m[1]});
      const cp=V().lerpVectors(fin,C[nC-2],.28);M.tubo([cp,fin,V().lerpVectors(fin,h,.05)],[m[2]*1.06,m[2]*1.04,m[2]*.98],puno,{seg:14,tapaA:.1,tapaB:.1});
      if(des>.3&&s=='r'){}
      // arrugas del codo
      const b1=V().subVectors(V().lerpVectors(a,h,.5),e),bl=b1.length();if(bl>.02){b1.normalize();const ax=V().subVectors(h,a).normalize(),lt=V().crossVectors(b1,ax).normalize(),w=.0022+.014*Math.min(.16,bl);if(bl>.10)for(const o of[-1,1])for(const d of[.011])M.trazo([V(b1.x,b1.y,b1.z).multiplyScalar(m[1]*.96),V().addScaledVector(b1,m[1]*.62).addScaledVector(lt,o*m[1]*.80).addScaledVector(ax,o*d*.3+.004),V().addScaledVector(b1,m[1]*.05).addScaledVector(lt,o*m[1]*1.0).addScaledVector(ax,d)].map(v=>v.add(e).addScaledVector(ax,d-.011)),.0030,ink);}
      // pulsera roja tejida
      if(c.pulsera&&s=='l'){const u=V().subVectors(h,e).normalize(),b=V().lerpVectors(e,h,.865);for(const[d,cc]of[[-.0065,'#b3202c'],[0,'#d63a3f'],[.0065,'#a81b28']]){const N=16,o=b.clone().addScaledVector(u,d),x=V(0,1,0).cross(u).normalize(),y=V().crossVectors(u,x),P2=[];for(let i=0;i<=N;i++){const gg=i/N*6.28318,r=wr*1.02+.0030+.0008*Math.sin(i*4.2);P2.push(o.clone().addScaledVector(x,Math.cos(gg)*r).addScaledVector(y,Math.sin(gg)*r));}M.tubo(P2,P2.map(()=>.0042),rgb(cc),{seg:6,linea:.35,tapaA:0,tapaB:0});}
        M.tubo([b.clone().addScaledVector(V(0,-1,0),wr),b.clone().add(V(.002,-wr-.022,.002))],[.0028,.0018],rgb('#c22c36'),{seg:5,linea:.25});}
      // mano de palito: palma y cinco dedos con dos falanges
      M.t=1;const pu=s=='l'?f.punoL:f.punoR,hs=c.nino?.80:c.pest?.93:1.04,hg=(1+.16*gr)*(c.pest?.90:1),X=(x,y,z)=>V(g*x*hs,y*hs,z*hs).applyQuaternion(Q).add(h);
      M.tubo([X(0,0,0),X(.030,0,0),X(.066,0,.0)],[[.0165,.0200],[.0190,.0290],[.0165,.0340]].map(([a,b])=>[b*hs*hg,a*hs*hg]),sk,{seg:14,linea:.75,bias:.25,ref:V(0,1,0).applyQuaternion(Q)});
      const lar=[.066,.074,.070,.055];for(let i=0;i<4;i++){const z=.0215-i*.0145,ab=(1.5-i)*.10*(1-pu),b=X(.066,0,z),cur=pu*(1.45+.05*i)+.06,L=lar[i],pt=[b];let an=0,x=.066,y=0,zz=z;for(const[l,k]of[[.45,.95],[.31,1.15],[.24,.75]]){an+=cur*k;x+=Math.cos(an)*L*l;y-=Math.sin(an)*L*l;zz+=ab*L*l;pt.push(X(x,y,zz));}M.tubo(pt,[.0104,.0100,.0094,.0084].map(r=>r*hs*hg),sk,{seg:10,linea:.55,bias:.25});}
      {const k=pu;M.tubo([X(.014,-.004,.016),X(lerp(.036,.040,k),lerp(-.008,-.018,k),lerp(.044,.036,k)),X(lerp(.062,.062,k),lerp(-.014,-.032,k),lerp(.058,.022,k)),X(lerp(.082,.074,k),lerp(-.018,-.036,k),lerp(.064,.004,k))],[.0150,.0126,.0112,.0096].map(r=>r*hs*hg),sk,{seg:10,linea:.6,bias:.25});}M.t=0;
      this['mano_'+s]=X(.05,-.02,0);
      if((c.celular&&s=='r')||(c.celularD&&s=='r'))this.caja(M,X(.075,-.022,.004),Q,g*.076,.0045,.038,rgb('#17181b'),rgb('#5f7f96'));
      if(c.bolsa&&s=='r'){const b=X(.055,-.02,0),sw=V().subVectors(Pd.p.rhand,p.rhand).multiplyScalar(.9),bb=b.clone().add(V(sw.x,-.34,sw.z));M.tubo([b,V().lerpVectors(b,bb,.4)],[.005,.012],rgb('#e6e0d2'),{seg:6,linea:.6});M.loft(6,14,(u,gg)=>{const r=.03+.085*ss(0,.6,u),C=V().lerpVectors(b,bb,.35+u*.75);return[C.add(V(Math.cos(gg)*r*.62,0,Math.sin(gg)*r)),V(Math.cos(gg),0,Math.sin(gg))];},rgb('#e6e0d2'),1,.05);}
    }
    // --- orejas, pelo, gafas
    const k=c.cab,Lh=(x,y,z)=>V(x,y,z).applyQuaternion(q.head).add(hc),piel=rgb(c.piel);
    const hd=loc(Pd.p.head,Pd.q.head,0,c.cab.h*.40,.012);M.t=1;const atras=v=>v.clone().applyQuaternion(Pd.q.head).add(hd);
    for(const s of[-1,1]){const o=V(s*k.w*.985,-.004,-.012);M.tubo([Lh(o.x,o.y+.024,o.z-.004),Lh(o.x+s*.011,o.y+.014,o.z-.010),Lh(o.x+s*.011,o.y-.006,o.z-.008),Lh(o.x+s*.003,o.y-.026,o.z+.004)],[.009,.013,.012,.008],piel,{seg:10,linea:.85,bias:.3});M.trazo([Lh(o.x+s*.016,o.y+.018,o.z+.002),Lh(o.x+s*.021,o.y+.004,o.z-.001),Lh(o.x+s*.015,o.y-.010,o.z+.004)],.0024,ink);}
    M.t=2;this.pelo(M,c,k,hc,q.head,atras,hd,Pd);M.t=0;
    if(c.gafas){const gc=rgb(c.gafas),kk=k.w/.089;for(const s of[-1,1]){const pt=[];for(let i=0;i<=18;i++){const a=i/18*6.283,x=s*.0345*kk+Math.cos(a)*.0225,y=-.001+Math.sin(a)*.0185;pt.push(Lh(x,y,k.d*.97*Math.sqrt(Math.max(.1,1-Math.pow(x/(k.w*1.15),2)))+.012));}M.tubo(pt,pt.map(()=>.0021),gc,{seg:6,linea:0,tapaA:0,tapaB:0});M.tubo([Lh(s*.0575*kk,.004,k.d*.80+.008),Lh(s*(k.w+.006),.006,k.d*.35),Lh(s*(k.w+.004),.004,-.015)],[.002,.002,.002],gc,{seg:6,linea:0});}M.tubo([Lh(-.012*kk,.001,k.d*.96+.013),Lh(0,.003,k.d*.96+.015),Lh(.012*kk,.001,k.d*.96+.013)],[.002,.002,.002],gc,{seg:6,linea:0});}
    // subir a GPU
    const G=this.fill.geometry,set=(n,a,s)=>{const o=G.getAttribute(n);if(o&&o.array.length>=a.length){o.array.set(a);o.needsUpdate=true;}else G.setAttribute(n,new T.BufferAttribute(new Float32Array(Math.ceil(a.length*1.05/s)*s).map((_,i)=>a[i]||0),s).setUsage(T.DynamicDrawUsage));};
    set('position',M.p,3);set('normal',M.n,3);set('color',M.c,3);set('ink',M.l,3);if(!G.index||G.index.array.length<M.i.length){const I=new Uint32Array(Math.ceil(M.i.length*1.1));I.set(M.i);G.setIndex(new T.BufferAttribute(I,1));}else{G.index.array.set(M.i);G.index.needsUpdate=true;}G.setDrawRange(0,M.i.length);
    this.cab.matrix.compose(hc,q.head,V(1,1,1));this.cabL.matrix.copy(this.cab.matrix);this.cab.matrixWorldNeedsUpdate=this.cabL.matrixWorldNeedsUpdate=true;
  }
  cara(P){const s=Object.values(P.f).map(v=>v.toFixed(3)).join();if(s!=this.ult){dibujarCara(this.g,{...this.c},P.f,this.c.cab);this.tex.needsUpdate=true;this.ult=s;}}
  caja(M,o,Q,a,b,c,col,luz){const cs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];for(const n of cs){const u=n[0]?V(0,1,0):V(1,0,0),N=V(...n),w=V().crossVectors(N,u),s=V(Math.abs(a),b,c),r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>M.v(N.clone().addScaledVector(u,x).addScaledVector(w,y).multiply(s).applyQuaternion(Q).add(o),N.clone().applyQuaternion(Q),n[1]==-1?luz:col,.7,.01));M.i.push(r[0],r[1],r[2],r[0],r[2],r[3]);}}
  pelo(M,c,k,hc,qh,atras,hd,Pd){const st=c.pelo,col=rgb(c.cpelo),C=new T.Color(c.cpelo);const osc=C.r+C.g+C.b<.09,bri=new T.Color(c.cpelo).lerp(new T.Color(osc?'#6a625c':'#f0c890'),osc?.42:.30),br=[bri.r,bri.g,bri.b];
    const esp=st=='rapado'?.006:st=='volumen'?.024:st=='crespo'?.020:st=='aplastado'?.007:st=='hongo'?.017:st=='ondas'?.019:.013;
    // casco
    const N=44,F=14,r=[];const sup=(az,y,e)=>radio(k,az,y).addScaledVector(normalCab(k,az,y),e);
    for(let i=0;i<=F;i++){const a=[];for(let j=0;j<N;j++){const az=(j/N-.5)*6.28318530718,h0=hairline(st,az),u=i/F,y=Math.sin(lerp(Math.asin(h0),Math.PI/2*.999,u)),e=esp*Math.sqrt(ss(0,.22,u))*(1+(st=='volumen'?.55*ss(.2,.8,u)*(Math.cos(az)*.5+.5):0)+.10*Math.sin(az*7+u*5))+.0012;const pt=sup(az,y,e),n=normalCab(k,az,y);a.push(M.v(pt.applyQuaternion(qh).add(hc),n.applyQuaternion(qh),col,.8,.05));}r.push(a);}
    M.coser(r,true,false,false);
    // mechones: la punta sigue a la cabeza con retraso (peso real)
    for(const m of this.mech){const b=sup(m.az,m.y,esp*(m.pega?.55:.35)),n=normalCab(k,m.az,m.y);let d=V(...m.dir);if(m.rad)d=n.clone().multiplyScalar(.55*m.rad).add(d);if(m.pega)d.addScaledVector(n,.30);d.normalize();const cu=V(...m.cur),pt=[],R=[],K=m.largo?9:6;let x=b.clone(),v=d.clone();
      for(let i=0;i<=K;i++){const u=i/K;let w=x.clone();if((m.pega||m.largo||m.rad)&&w.y>-k.h/2){ // no atraviesa la cabeza
            const y=cl(w.y/(k.h/2),-.98,.98),az=Math.atan2(w.x/k.w,w.z/k.d),s=radio(k,az,y),rs=Math.hypot(s.x,s.z),rw=Math.hypot(w.x,w.z),mn=rs+m.w*.45;if(rw<mn){const q=mn/Math.max(rw,1e-4);w.x*=q;w.z*=q;x.copy(w);}}
        const P0=w.clone().applyQuaternion(qh).add(hc),P1=atras(w),s=u*u*(m.largo?.85:m.suelto?.6:.32);P0.lerp(P1,s);if(m.largo&&this.colLargo)this.colLargo(P0,m.w);pt.push(P0);R.push(m.w*(m.largo?(1-.55*u*u*u):Math.max(.10,(1-Math.pow(u,1.7)))*(.75+.45*Math.sin(Math.PI*Math.min(1,u*1.2)))));
        v.addScaledVector(cu,1/K).normalize();x.addScaledVector(v,m.len/K);}
      M.tubo(pt,R,col,{seg:7,linea:osc?.0:.65,tapaA:0,tapaB:.5,plano:.72,bias:.6});
      if(false){const mid=pt.slice(1,K),up=n.clone().applyQuaternion(qh);M.tubo(mid.map((q,i)=>q.clone().addScaledVector(up,R[i+1]*.62).add(V(0,R[i+1]*.45,0))),mid.map((_,i)=>.0016*Math.sin(Math.PI*(i+.7)/(mid.length+.4))),br,{seg:5,linea:0});}
    }
    if(st=='mona'){const b=(x,y,z)=>V(x,y,z).applyQuaternion(qh).add(hc),y=k.h*.30,z=-k.d-.022;M.tubo([b(-.012,y,z),b(.012,y+.004,z)],[.036,.036],col,{seg:16,linea:.8,bias:.5});M.trazo([b(-.030,y+.018,z-.030),b(0,y+.030,z-.030),b(.030,y+.012,z-.030)],.0024,br);}
    if(st=='cola'){const o=V(0,.028,-k.d-.012).applyQuaternion(qh).add(hc),a=V(1,0,0).applyQuaternion(qh);M.tubo([o.clone().addScaledVector(a,-.018),o.clone().addScaledVector(a,.018)],[.017,.017],rgb('#b9485a'),{seg:8,linea:.6});}
  }
}
// ---------- materiales: relleno plano entintado con la luz horneada del lugar + línea de tinta
export function materiales(){
  const U=()=>({amb:{value:Array.from({length:6},()=>new T.Vector3(.8,.8,.8))},key:{value:new T.Vector3()},kdir:{value:new T.Vector3(0,1,0)},kvis:{value:1},mapa:{value:null},px:{value:1/1080},grosor:{value:1},vista:{value:new T.Vector3()},pielc:{value:new T.Vector3(1,1,1)}});
  const luz=`uniform vec3 amb[6];uniform vec3 key;uniform vec3 kdir;uniform float kvis;vec3 ambiente(vec3 n){vec3 q=n*n;return q.x*(n.x>0.?amb[0]:amb[1])+q.y*(n.y>0.?amb[2]:amb[3])+q.z*(n.z>0.?amb[4]:amb[5]);}`;
  const reg=new Set(); const M={todos:reg,
   relleno(tex){const u=U();u.mapa.value=tex||null;const m=new T.ShaderMaterial({uniforms:u,side:tex?T.FrontSide:T.DoubleSide,vertexShader:`${tex?'':'attribute vec3 color;'}attribute vec3 ink;varying float vt;varying vec3 vn,vc,vw;varying vec2 vu;void main(){vt=${tex?'1.':'ink.z'};vn=normalize(mat3(modelMatrix)*normal);${tex?'vu=uv;vc=vec3(1.);':'vc=color;vu=vec2(0.);'}vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
     fragmentShader:`${luz}uniform sampler2D mapa;uniform vec3 vista,pielc;varying vec3 vn,vc,vw;varying vec2 vu;varying float vt;void main(){vec3 a=vc;${tex?'if(abs(vu.x-.5)<.5)a=texture2D(mapa,vu).rgb;else a=pielc;':''}
      vec3 n=normalize(vn);vec3 v=normalize(vista-vw);if(dot(n,v)<0.)n=-n;vec3 pr=(amb[0]+amb[1]+amb[2]*1.4+amb[3]*.6+amb[4]+amb[5])/6.;
      vec3 e=pr+key*kvis*.46;
      vec3 L=normalize(normalize(kdir*vec3(1.,.8,1.))*.95+v*.42+vec3(0.,.12,0.));float nl=dot(n,L);bool piel=vt>.5&&vt<1.5,pelo=vt>1.5;
      vec3 sh=piel?vec3(.70,.50,.47):pelo?vec3(.45,.42,.46):vec3(.50,.49,.58);float s1=smoothstep(-.012,.012,nl-(piel?.24:.34)),s2=smoothstep(-.012,.012,nl+.12);a*=mix(sh,vec3(1.),s1)*mix(.74,1.,s2);
      float sp=dot(n,normalize(L+v));if(pelo){float bd=smoothstep(.0,.02,sp-.90)*(1.-smoothstep(.0,.02,sp-.965));a=mix(a,a*2.6+vec3(.055,.042,.034),bd*.85*s1);}else if(piel)a+=vec3(.16,.13,.11)*smoothstep(.0,.004,sp-.988);else a+=a*.42*smoothstep(.0,.03,sp-.955);
      gl_FragColor=vec4(a*e,1.);}`});reg.add(m);return m;},
   linea(){const m=new T.ShaderMaterial({side:T.BackSide,uniforms:U(),vertexShader:`attribute vec3 ink;uniform float px,grosor;uniform vec3 vista;varying vec3 vw;void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelMatrix)*normal);float d=distance(w.xyz,vista);
      float wpx=2.*d*px/projectionMatrix[1][1];float g=clamp(.0062,1.35*wpx,5.4*wpx)*grosor*ink.x;w.xyz+=n*g;vec3 v=normalize(vista-w.xyz);vec4 c=projectionMatrix*viewMatrix*w;vec4 c2=projectionMatrix*viewMatrix*vec4(w.xyz+v*ink.y*.92,1.);c.z=c2.z/c2.w*c.w;if(ink.x<.01)c=vec4(2.,2.,2.,1.);gl_Position=c;}`,
     fragmentShader:`${luz}void main(){vec3 pr=(amb[0]+amb[1]+amb[2]+amb[3]+amb[4]+amb[5])/6.;gl_FragColor=vec4(vec3(.0072,.0058,.0052)*(.5+pr),1.);}`});reg.add(m);return m;}};
  return M;}
