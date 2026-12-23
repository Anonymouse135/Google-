// Actuación: cada actor es una interpretación propia, no un ciclo. Se simula una sola vez y se lee por tiempo (determinista).
//  - el cuerpo se mueve por el mundo con velocidad y rumbo (v, h) y los pies se plantan en puntos fijos del piso
//  - la cadera sale de la geometría de las piernas; los brazos cuelgan como péndulos con inercia
//  - mirada → cabeza → torso, con retraso y rebote distintos para cada quien
import {rng} from './tex.js';import {basePose,FACE,suitcase} from './chars.js';
const {sin,cos,PI,max,min,abs,sqrt,hypot,floor,atan2,exp}=Math,R=PI/180,TAU=PI*2,DT=1/96;
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
// interpolación cúbica monótona: pasa por los momentos clave sin inventar oscilaciones
export function pista(k){const n=k.length;if(n===1){const v=k[0][1];return()=>v;}const x=k.map(q=>q[0]),y=k.map(q=>q[1]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/((x[i+1]-x[i])||1e-6));m[0]=0;m[n-1]=0;for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const h0=x[i]-x[i-1],h1=x[i+1]-x[i],w1=2*h1+h0,w2=h1+2*h0;m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]);}}
  return t=>{if(t<=x[0])return y[0];if(t>=x[n-1])return y[n-1];let i=0;while(t>x[i+1])i++;const h=x[i+1]-x[i],q=(t-x[i])/h,a=q*q,b=a*q;return y[i]*(2*b-3*a+1)+h*m[i]*(b-2*a+q)+y[i+1]*(3*a-2*b)+h*m[i+1]*(b-a);};}
// ruido suave sin período (para respiración, dudas y peso)
function ruido(seed,f){const r=rng(seed),v=[...Array(512)].map(()=>r()*2-1),o=r()*200;const g=x=>{const i=floor(x),q=x-i,e=q*q*q*(q*(6*q-15)+10);return mix(v[i&511],v[(i+1)&511],e);};return t=>{const x=(t+o)*f;return g(x)*.68+g(x*2.13+31)*.32;};}
const NUM=['lean','twist','tilt','nod','head','shrug','hipU','hipF','hipS','headF','duck','gx','gy','by','ba','smile','open','mw','blush','sweat','fog','glow','cold','wavy','wL','wR','Lf','Lu','Ls','Rf','Ru','Rs','sit','bagh','p1','p2'];
const FC=new Set(['gx','gy','by','ba','smile','open','mw','blush','sweat','fog','glow','cold','wavy']);
// inercia por grupo: [Hz, amortiguación]
const SPR={lean:[1.9,.72],twist:[2.1,.66],tilt:[2.3,.62],nod:[2.7,.66],head:[2.6,.70],shrug:[2.6,.8],hipU:[2.4,.8],hipF:[1.8,.8],hipS:[1.6,.85],headF:[2.2,.8],arm:[2.9,.66]};

export class Act{
  // o: {seed, x,z, v:[[t,m/s]], h:[[t,grados]], gait, quirks, k:[[t,{canal:valor}]], look:[[t,[x,y,z]|null]], eye:[[t,'dot']], blink:[t…], sit, item*, bag}
  constructor(def,o){this.def=def;this.o=o;this.T0=o.t0??-1.6;this.T1=o.t1??10;this.sim();}
  sim(){const o=this.o,D=this.def,T0=this.T0,N=this.N=Math.ceil((this.T1-T0)/DT)+1,seed=o.seed||1,r=rng(seed*131+7);for(let i=0;i<6;i++)r();
    const leg=D.leg||.8,tor=D.tor||.47,hipW=D.hip||.07,alto=leg+.07+tor+.05+(D.r||.18);
    // manera de caminar: cada actor trae la suya; lo que no se escribe sale de su semilla
    const g=this.g={S:1.26,v0:1.25,du:.60+.04*r(),lift:.055+.04*r(),heel:14+8*r(),toe:40+14*r(),arm:.72+.5*r(),armA:.8+.4*r(),b:14+14*r(),o:5+5*r(),lean:1.5+3*r(),sway:.012+.016*r(),twist:4+5*r(),soft:.010+.014*r(),wide:.85+.5*r(),asym:(r()-.5)*.03,fwd:0,drag:.5+.5*r(),bobH:.6+.8*r(),...o.gait};g.S*=leg/.8;
    const sp={};for(const k in SPR){const a=(o.spr||{})[k]||[1,1];sp[k]=[SPR[k][0]*a[0]*(.88+.24*r()),SPR[k][1]*a[1]*(.9+.2*r())];}
    // 1. trayecto
    const fv=pista(o.v||[[0,0]]),fh=pista(o.h||[[0,0]]);const X=new Float64Array(N),Z=new Float64Array(N),H=new Float64Array(N),V=new Float64Array(N),i0=Math.round(-T0/DT);for(let i=0;i<N;i++){const t=T0+i*DT;H[i]=fh(t);V[i]=max(0,fv(t));}
    X[i0]=o.x||0;Z[i0]=o.z||0;for(let i=i0+1;i<N;i++){const a=(H[i]+(o.crab||0))*R;X[i]=X[i-1]+V[i]*sin(a)*DT;Z[i]=Z[i-1]+V[i]*cos(a)*DT;}for(let i=i0-1;i>=0;i--){const a=(H[i]+(o.crab||0))*R;X[i]=X[i+1]-V[i]*sin(a)*DT;Z[i]=Z[i+1]-V[i]*cos(a)*DT;}
    const W=new Float64Array(N);for(let i=1;i<N;i++)W[i]=(H[i]-H[i-1])/DT;
    // 2. pisadas: la fase avanza con el camino recorrido, y al frenar termina el paso y junta los pies
    const PH=new Float64Array(N),off=[0,.5+g.asym],du=g.du;const quieto=i=>V[i]<.04&&abs(W[i])<9;
    const E=[[],[]];let ph=(o.p0??(quieto(0)?du-.5+.004+(r()<.5?.5:0):r()))+4;
    const ev=(j,p,i)=>{const f=p+off[j],n=floor(f),q=f-n,L=E[j];let s=L[L.length-1];if(!s||s.n!==n){s={n,a:i,m:-1,b:-1,q0:q};L.push(s);if(q>du*.5)s.m=i;}if(s.m<0&&(q>=du*.5||quieto(i)))s.m=i;if(s.b<0&&q>=du)s.b=i;return[s,q];};
    for(let i=0;i<N;i++){const v=V[i];let c=v>.04?v/(g.S*Math.pow(cl(v/g.v0,.06,1.6),.52)):0;c+=min(1.5,abs(W[i])/125)*(v>.5?0:1);
      const A=ev(0,ph,i),B=ev(1,ph,i);if(quieto(i)){const lejos=[A,B].some(([s,q],j)=>{if(q>=du)return true;return hypot(X[s.m]-X[i],Z[s.m]-Z[i])>.05;});c=lejos?.95:0;}
      PH[i]=ph;ph+=c*DT;}
    for(const L of E)for(const s of L){if(s.m<0)s.m=N-1;if(s.b<0)s.b=N;}
    const plant=(j,s)=>{const i=s.m,a=H[i]*R,sd=(j?-1:1)*(hipW*1.02*g.wide+(o.stance||0));return[X[i]+cos(a)*sd+sin(a)*g.fwd,Z[i]-sin(a)*sd+cos(a)*g.fwd];};
    for(let j=0;j<2;j++)for(const s of E[j])s.p=plant(j,s);
    const ft=[0,1].map(()=>({f:new Float64Array(N),u:new Float64Array(N),s:new Float64Array(N),p:new Float64Array(N),w:new Float64Array(N)}));
    const pv=(a)=>{a*=R;const b=.115;return[b-(b*cos(a)+.07*sin(a))+.14*sin(a),b*sin(a)+.07*cos(a)-.07];};// giro sobre la punta
    for(let j=0;j<2;j++){let e=0;const L=E[j],F=ft[j];for(let i=0;i<N;i++){while(e<L.length-1&&L[e+1].a<=i)e++;const s=L[e],nx=L[e+1],f=PH[i]+off[j],q=f-floor(f),vs=cl(V[i]/g.v0,0,1.15),a=H[i]*R,fw=[sin(a),cos(a)],lf=[cos(a),-sin(a)];let x,z,u=0,p=0,df=0,w;
        if(q<du||!nx){const k=min(1,q/du);[x,z]=s.p;if(k<.14){p=g.heel*vs*(1-k/.14);u=.055*sin(p*R);}else if(k>.60){const a2=g.toe*vs*ss(.60,1,k);[df,u]=pv(a2);p=-a2;}w=ss(0,.13,k)*(1-ss(.84,1,k));}
        else{const k=(q-du)/(1-du),t0=g.toe*vs,[d0,u0]=pv(t0),e2=mix(k,k<.5?2*k*k:1-2*(1-k)*(1-k),.72);x=mix(s.p[0],nx.p[0],e2);z=mix(s.p[1],nx.p[1],e2);df=d0*(1-e2);const h1=.055*sin(g.heel*vs*R),dist=hypot(nx.p[0]-s.p[0],nx.p[1]-s.p[1]);u=mix(u0,h1,ss(0,.8,k))+(g.lift*cl(.30+dist/g.S,0,1.1))*sin(PI*k)**1.15;p=k<.45?mix(-t0,7*vs,ss(0,.45,k)):mix(7*vs,g.heel*vs,ss(.45,1,k));w=0;}
        const dx=x-X[i],dz=z-Z[i];F.f[i]=dx*fw[0]+dz*fw[1]+df;F.s[i]=dx*lf[0]+dz*lf[1];F.u[i]=u;F.p[i]=p;F.w[i]=w;}}
    this.X=X;this.Z=Z;this.H=H;this.V=V;this.ft=ft;this.E=E;
    // 3. intención: momentos clave escritos por escena
    const keys={};for(const[t,m]of o.k||[])for(const c in m){if(c==='hL'||c==='hR'){for(let q=0;q<3;q++)(keys[c+q]=keys[c+q]||[]).push([t,m[c][q]]);}else(keys[c]=keys[c]||[]).push([t,m[c]]);}
    for(const c in keys){keys[c].sort((a,b)=>a[0]-b[0]);keys[c]=pista(keys[c]);}
    const K=(c,t,d=0)=>keys[c]?keys[c](t):d;const nz={};[['lean',.21],['tilt',.17],['nod',.26],['head',.19],['hipS',.13],['hipF',.16],['twist',.15],['hL',.23],['hR',.2],['br',.09],['gx',.6],['gy',.47],['smile',.2]].forEach(([c,f],i)=>nz[c]=ruido(seed*17+i*5+3,f*(.8+.45*r())));const nk=o.nerv??1;
    // mirar algo real del lugar: ojos primero, después la cabeza y un poco el torso
    const lk=(o.look||[]).map(q=>[q[0],q[1],q[2]??1]);const alv=t=>{let c=null;for(const q of lk)if(t>=q[0])c=q;return c;};
    const st={};const C=this.C={};for(const c of[...NUM,'hL0','hL1','hL2','hR0','hR1','hR2','ey','sw','sv','pk'])C[c]=new Float32Array(N);
    const res=(c,i,goal,f,z)=>{let s=st[c];if(!s)s=st[c]={x:goal,v:0};const w=TAU*f;s.v+=(w*w*(goal-s.x)-2*z*w*s.v)*DT;s.x+=s.v*DT;C[c][i]=s.x;return s.x;};
    const hipRaw=new Float64Array(N);for(let i=0;i<N;i++){let m=9;for(let j=0;j<2;j++){const F=ft[j],d2=F.f[i]**2+(F.s[i]-(j?-1:1)*hipW)**2;m=min(m,sqrt(max(.02,(leg*.9965)**2-d2))+F.u[i]-leg);}hipRaw[i]=m;}
    const sm=(A,s)=>{const n=Math.ceil(s*2.5/DT),w=[];let S=0;for(let k=-n;k<=n;k++){const q=exp(-.5*(k*DT/s)**2);w.push(q);S+=q;}const B=new Float64Array(N);for(let i=0;i<N;i++){let a=0;for(let k=-n;k<=n;k++)a+=A[cl(i+k,0,N-1)]*w[k+n];B[i]=a/S;}return B;};
    const hs=sm(hipRaw,.035),ac=sm(V.map((v,i)=>i?(v-V[i-1])/DT:0),.10),wl=sm(ft[0].w,.06),wr=sm(ft[1].w,.06);
    let br=r()*9,bphase=r()*TAU;const brv=(o.breath||1)*(.24+.06*r());const swing=[0,1].map(()=>({x:0,v:0}));let pH=0;
    for(let i=0;i<N;i++){const t=T0+i*DT,vs=cl(V[i]/g.v0,0,1.3),still=1-ss(.1,.6,vs),a=H[i]*R;bphase+=TAU*brv*(1+.25*nz.br(t))*DT;const bre=sin(bphase)+.22*sin(2*bphase+.6);
      const dF=(ft[1].f[i]-ft[0].f[i])/(g.S*.62);// + = pie derecho adelante
      // mirada
      let hy=0,hn=0,ey=0;const L=alv(t);if(L&&L[1]){const q=L[1],dx=q[0]-X[i],dz=q[2]-Z[i];let an=atan2(dx,dz)/R-H[i];an=((an+540)%360+360)%360-180;hy=an*L[2];hn=atan2(q[1]-(alto-.08),hypot(dx,dz))/R*.62*L[2];}
      const tw=cl(hy*.24,-26,26),gh=cl(hy-tw,-74,74);
      const hg=K('head',t)+gh+(5.5*nz.head(t)*still+1.5*nz.head(t))*nk-K('twist',t)*0;res('head',i,hg,...sp.head);C.ey[i]=cl(hg-C.head[i],-40,40);
      res('nod',i,K('nod',t)+hn+(2.2*nz.nod(t))*nk+g.bobH*(1.6*vs)*sin(2*TAU*PH[i]+.9),...sp.nod);
      res('twist',i,K('twist',t)+tw+g.twist*vs*-dF+2*nz.twist(t)*still*nk,...sp.twist);
      res('lean',i,K('lean',t,1.5)+g.lean*vs+cl(ac[i],-2.5,2.5)*3.4+1.1*nz.lean(t)*nk,...sp.lean);
      res('tilt',i,K('tilt',t)+1.8*nz.tilt(t)*nk+g.sway*46*vs*(wl[i]-wr[i])-(W[i]||0)*.014,...sp.tilt);
      res('shrug',i,K('shrug',t)+.0045*bre,...sp.shrug);res('hipF',i,K('hipF',t)+.007*nz.hipF(t)*still,...sp.hipF);
      const peso=(wl[i]-wr[i])*g.sway*(.3+vs);res('hipS',i,K('hipS',t)+(.016*nz.hipS(t)*still)*nk,...sp.hipS);C.hipS[i]+=peso;
      res('hipU',i,K('hipU',t),...sp.hipU);C.hipU[i]+=(o.sit?0:min(hs[i],hipRaw[i]+g.soft*.6)-g.soft-(o.quad||0));
      res('headF',i,K('headF',t),...sp.headF);res('duck',i,K('duck',t),...sp.headF);
      // brazos: péndulo movido por la zancada contraria, mezclado con lo que hace la mano
      for(const[j,c,s]of[[0,'L',1],[1,'R',-1]]){const am=j?g.armR??1:g.armL??1,dr=26*g.arm*am*vs**.8*dF*s*(j?g.armA:1);const q=swing[j],w=TAU*(1.55+.25*sin(seed+j));q.v+=(w*w*(dr*1.05-q.x)-2*.42*w*q.v)*DT;q.x+=q.v*DT;const A=(q.x+3+2*nz['h'+c](t)*still-C.lean[i]*.35)*R,e=A+(g.b+max(0,q.x)*.55+6*vs)*R,O=(g.o+(o.arms||0)+1.5*nz['h'+c](t+40))*R,La=D.arm||.265,sv=[La*(sin(A)+sin(e)),-La*(cos(A)+cos(e))*cos(O),s*La*2*sin(O)];
        const w2=cl(K('w'+c,t),0,1);res('w'+c,i,w2,3.2,.95);const m=cl(C['w'+c][i],0,1);for(let n=0;n<3;n++){const kk=K('h'+c+n,t,sv[n]);const id='h'+c+n;let S=st[id];const go=mix(sv[n],kk,m)+(n===1?.0035*bre:0)+m*.004*nz['h'+c](t*1.7+n*20);if(!S)S=st[id]={x:go,v:0};const f=mix(9,sp.arm[0],ss(0,.5,m)),z=mix(1,sp.arm[1],ss(0,.5,m)),W2=TAU*f;S.v+=(W2*W2*(go-S.x)-2*z*W2*S.v)*DT;S.x+=S.v*DT;C[id][i]=S.x;}}
      for(const c of['by','ba','smile','open','mw','blush','sweat','fog','glow','cold','wavy'])res(c,i,K(c,t,FACE[c]??0)+(c==='smile'?.07*nz.smile(t):c==='by'?.002*nz.gx(t):0),c==='smile'||c==='blush'?4:6.5,.85);
      const sac=x=>Math.round(x*2.2)/2.2;res('gx',i,K('gx',t)+.28*sac(nz.gx(t))*nk,11,.9);res('gy',i,K('gy',t)+.22*sac(nz.gy(t))*nk,11,.9);
      for(const c of['Lf','Lu','Ls','Rf','Ru','Rs','sit','bagh','p1','p2'])C[c][i]=K(c,t,c==='sit'?(o.sit?1:0):0);
      // pelo, tela y morral reaccionan tarde
      const hv=i?(C.head[i]-C.head[i-1])/DT+W[i]:0;res('sw',i,cl(-hv*.055,-16,16),2.1,.34);const uv=i?(C.hipU[i]-pH)/DT:0;pH=C.hipU[i];res('sv',i,cl(-uv*.09,-.05,.05),2.8,.3);res('pk',i,cl(-uv*.05,-.03,.03),3.2,.34);}
    // parpadeos: a destiempo, dobles a veces, y al mover rápido la cabeza
    const B=this.B=[...(o.blink||[])];let t=T0+r()*3;while(t<this.T1){B.push(t);if(r()<.18)B.push(t+.24);t+=1.3+(-Math.log(1-r()*.95))*2.1;}let last=-9;for(let i=6;i<N;i++){const v=abs(C.head[i]-C.head[i-6])/(6*DT);if(v>95&&T0+i*DT-last>1.1){last=T0+i*DT;B.push(last);}}}
  at(A,t){const x=cl((t-this.T0)/DT,0,this.N-1.001),i=floor(x);return mix(A[i],A[i+1],x-i);}
  pos(t){return[this.at(this.X,t),this.at(this.Z,t),this.at(this.H,t)];}
  pose(t){const o=this.o,c=n=>this.at(this.C[n],t),P=basePose(),F=P.face={...FACE};for(const k of['lean','twist','tilt','nod','head','shrug','hipU','hipF','hipS','headF','duck'])P[k]=c(k);
    if(!o.sit)for(const[j,k]of[[0,'L'],[1,'R']]){const f=this.ft[j];P[k]={f:this.at(f.f,t)+c(k+'f'),u:max(0,this.at(f.u,t)+c(k+'u')),s:this.at(f.s,t)+c(k+'s'),p:this.at(f.p,t)};}
    else{const D=this.def;P.sit=1;P.hipU+=-(D.leg+.07)+o.sit.h;P.hipF+=o.sit.f??-.1;const q=o.sit.feet||[[.34,.07],[.36,-.07]];P.L={f:q[0][0]+c('Lf'),u:c('Lu'),s:q[0][1]+c('Ls'),p:0};P.R={f:q[1][0]+c('Rf'),u:c('Ru'),s:q[1][1]+c('Rs'),p:0};}
    P.aL={t:[c('hL0'),c('hL1'),c('hL2')],...(o.L||{})};P.aR={t:[c('hR0'),c('hR1'),c('hR2')],...(o.R||{})};
    for(const k of['gx','gy','by','ba','smile','open','mw','blush','sweat','fog','glow','cold','wavy'])F[k]=c(k);F.open=max(0,F.open);if(F.sweat<.03)F.sweat=0;F.cold=F.cold>.4?1:0;F.wt=t*7;P.ey=c('ey');P.sw=c('sw');P.sv=c('sv');P.pk=c('pk');P.p1=c('p1');P.p2=c('p2');
    let b=0;for(const q of this.B){const d=t-q;if(d>-.02&&d<.19)b=max(b,d<.05?ss(-.02,.05,d):1-ss(.07,.19,d));}F.blink=b;for(const q of o.eye||[])if(t>=q[0])F.eye=q[1];if(F.eye==='happy')F.blink=0;
    if(o.bag)P.bag={hand:1,h:.60,handle:.40,...o.bag,...(o.bagAt?o.bagAt(t,P,this):{})};if(o.extra)o.extra(P,t,this);return P;}
  // dibuja en el escenario
  // para el sonido: cada pisada (momento, lugar, peso) y el recorrido
  pasos(){const L=[];for(let j=0;j<2;j++)for(const s of this.E[j]){const i=s.a;if(i>2&&i<this.N-2&&s.n>this.E[j][0].n)L.push([this.T0+i*DT,s.p[0],s.p[1],this.V[i],j]);}return L.sort((a,b)=>a[0]-b[0]);}
  put(st,id,t,opt={}){this.tt=t;const[x,z,h]=this.pos(t),P=this.pose(t);if(this.o.monta){const m=this.o.monta(t);return st.actor(id,this.def,P,m[0],m[1],m[2]??h,{shadow:0,y:m[3]||0,...(this.o.st||{}),...opt});}return st.actor(id,this.def,P,x,z,h,{...(this.o.st||{}),...(this.o.cosa?cosa(this.o.cosa,t):{}),...opt});}
  // control de calidad: cuánto resbala un pie apoyado (m) y cuánto se estira de más una pierna
  audit(t0,t1){let sl=0,ov=0;const D=this.def,leg=D.leg||.8,hipW=D.hip||.07,L=[null,null];for(let t=t0;t<t1;t+=1/24){const P=this.pose(t),[x,z,h]=this.pos(t),a=h*R;[['L',1],['R',-1]].forEach(([k,s],j)=>{const g=P[k],f=this.ft[j],w=this.at(f.w,t),pt=this.at(f.p,t);const wx=x+sin(a)*g.f+cos(a)*g.s,wz=z+cos(a)*g.f-sin(a)*g.s;if(w>.98&&abs(pt)<.5){if(L[j])sl=max(sl,hypot(wx-L[j][0],wz-L[j][1]));L[j]=[wx,wz];}else L[j]=null;const dv=leg+P.hipU-g.u,d=hypot(g.f-P.hipF,g.s-(P.hipS+s*hipW),dv);if(!this.o.sit)ov=max(ov,d-leg);});}return[sl,ov];}
}
// objeto rodante delante de la persona: se dibuja antes si queda más lejos que ella
function cosa(fn,t){const w=lado=>(pen,P,yaw,k)=>{const y=yaw*R,cy=cos(y),sy=sin(y);if((cy>=-.05)!==lado)return;const pr=(f,u,s)=>{const d=f*cy-s*sy;return[f*sy+s*cy,u-d*k,d];};fn(pen,pr,y,t,P);};return{pre:w(false),draw:w(true)};}
export const carritoEquipaje=(L)=>(pen,pr,y,t)=>{const c=pen.c,j=.004*sin(t*31)+.003*sin(t*47);const ln=(a,w=2.6,col='#8b9097')=>{const q=a.map(p=>pr(...p));pen.line(q,w+1.6);pen.line(q,w,col);};
  ln([[.42,.16+j,-.24],[1.12,.12+j,-.24],[1.12,.12+j,.24],[.42,.16+j,.24]],2.2);for(const s of[-.24,.24])ln([[.42,.16+j,s],[.34,1.0+j,s]],2);let u=.17+j;for(const b of L){suitcase(pen,pr,{f:.74+(b.f||0),s:b.s||0,u:u,wheel:0,a:0,handle:0,yaw:90,w:b.w||.62,d:b.d||.40,h:b.h||.24,c:b.c,c2:b.c2||'#222'},y);u+=(b.h||.24)+.035;}
  ln([[.34,1.0+j,-.26],[.34,1.0+j,.26]],2.8,'#c8442f');for(const[f,s]of[[1.05,-.2],[1.05,.2],[.46,-.22],[.46,.22]]){const q=pr(f,.06,s);pen.circ(q[0],q[1],.055,'#2a2b2f');}};
export const coche=(col='#3f6f8f',c2='#2b4d64')=>(pen,pr,y,t)=>{const c=pen.c,j=.003*sin(t*37);for(const s of[-.2,.2]){const q=[[.33,.98,s],[.55,.50+j,s],[.98,.12,s]].map(p=>pr(...p));pen.line(q,3.4);pen.line(q,1.8,'#9aa0a8');const r=[[.80,.52+j,s],[.50,.12,s]].map(p=>pr(...p));pen.line(r,3.4);pen.line(r,1.8,'#9aa0a8');}
  const a=pr(.52,.62+j,0),b=pr(1.0,.60+j,0),w=.13+.10*abs(cos(y)),x0=min(a[0],b[0])-w*.8,x1=max(a[0],b[0])+w*.8,m=(a[1]+b[1])/2;pen.smooth([[x0,m+.10],[x0+.02,m-.13],[(x0+x1)/2,m-.19],[x1-.02,m-.13],[x1,m+.10]]);pen.fs(col);const h=pr(.60,.80+j,0),bb=pr(.86,.76+j,0);pen.circ(bb[0],bb[1],.075,'#f6d9c2');c.fillStyle='#1d1311';c.beginPath();c.arc(bb[0]+.02*sin(t*1.3),bb[1]+.008,.009,0,7);c.fill();pen.curve([[bb[0]-.02,bb[1]-.022],[bb[0],bb[1]-.034],[bb[0]+.02,bb[1]-.022]],.55);c.beginPath();c.arc(h[0],h[1]-.05,.19,.1,PI-.1);c.closePath();pen.fs(c2);
  for(const[f,s]of[[.98,-.2],[.98,.2],[.50,-.2],[.50,.2]]){const q=pr(f,.075,s);pen.circ(q[0],q[1],.07,'#2a2b2f');c.fillStyle='#9aa0a8';c.beginPath();c.arc(q[0],q[1],.025,0,7);c.fill();}};
/* ---------- objetos de mano (dibujados, mismo trazo) ---------- */
const INK='#15120f';
export const celular=(col='#22252b')=>(pen,h,pr,p)=>{const c=pen.c,dx=p[2][0]-p[1][0],s=dx>=0?1:-1;c.save();c.translate(h[0]+s*.012,h[1]+.05);c.rotate(-s*.30);pen.poly([[-.021,-.045],[.021,-.045],[.021,.045],[-.021,.045]]);pen.fs(col,INK,.8);c.fillStyle='#a9d4ff';c.fillRect(-.015,-.036,.030,.068);c.restore();};
export const cafe=(col='#f7f2e6',b='#b0432f')=>(pen,h)=>{const c=pen.c;pen.poly([[h[0]-.022,h[1]-.02],[h[0]+.022,h[1]-.02],[h[0]+.030,h[1]+.075],[h[0]-.030,h[1]+.075]]);pen.fs(col,INK,.8);c.fillStyle=b;c.fillRect(h[0]-.026,h[1]+.012,.052,.030);pen.line([[h[0]-.033,h[1]+.078],[h[0]+.033,h[1]+.078]],1.7);};
export const papel=(w=.10,hh=.13,col='#fffdf5')=>(pen,h,pr,p)=>{const c=pen.c,s=p[2][0]>=p[1][0]?1:-1;c.save();c.translate(h[0]+s*.02,h[1]+.05);c.rotate(-s*.18);pen.poly([[-w/2,-hh/2],[w/2,-hh/2],[w/2,hh/2],[-w/2,hh/2]]);pen.fs(col,INK,.75);for(let i=0;i<4;i++)pen.line([[-w*.34,hh*(.28-i*.17)],[w*(i===3?.05:.34),hh*(.28-i*.17)]],.4,'#8b8577');c.restore();};
export const pasaporte=(col='#7a1f2b')=>(pen,h)=>{const c=pen.c;c.save();c.translate(h[0],h[1]+.045);c.rotate(-.2);pen.poly([[-.03,-.042],[.03,-.042],[.03,.042],[-.03,.042]]);pen.fs(col,INK,.8);c.strokeStyle='#e6c25a';c.lineWidth=pen.lw*.45;c.beginPath();c.arc(0,.006,.012,0,7);c.stroke();c.restore();};
export const bolsa=(col='#c9483b',c2='#f3e6c8')=>(pen,h)=>{const c=pen.c,x=h[0],y=h[1];pen.curve([[x-.035,y-.08],[x,y+.03],[x+.035,y-.08]],.9);pen.poly([[x-.075,y-.08],[x+.075,y-.08],[x+.082,y-.27],[x-.082,y-.27]]);pen.fs(col,INK,.9);c.fillStyle=c2;c.beginPath();c.arc(x,y-.18,.026,0,7);c.fill();};
export const regalo=(col='#2f7a48',c2='#f4d35e')=>(pen,h)=>{const c=pen.c,x=h[0],y=h[1]-.01;pen.poly([[x-.10,y],[x+.10,y],[x+.10,y+.15],[x-.10,y+.15]]);pen.fs(col,INK,.9);c.fillStyle=c2;c.fillRect(x-.013,y,.026,.15);c.fillRect(x-.10,y+.065,.20,.022);pen.ell(x-.026,y+.17,.026,.015,c2,INK,.6,.4);pen.ell(x+.026,y+.17,.026,.015,c2,INK,.6,-.4);};
export const peluche=(col='#c79a6b')=>(pen,h)=>{const c=pen.c,x=h[0],y=h[1]-.13;for(const s of[-1,1]){pen.ell(x+s*.05,y-.10,.024,.035,col,INK,.7);pen.circ(x+s*.042,y+.085,.022,col,INK,.7);}pen.ell(x,y-.04,.055,.065,col,INK,.8);pen.circ(x,y+.05,.05,col,INK,.8);c.fillStyle=INK;for(const s of[-1,1]){c.beginPath();c.arc(x+s*.017,y+.055,.006,0,7);c.fill();}};
export const maletin=(col='#3a2c22')=>(pen,h)=>{const x=h[0],y=h[1];pen.curve([[x-.05,y-.05],[x,y+.02],[x+.05,y-.05]],1.4);pen.poly([[x-.16,y-.05],[x+.16,y-.05],[x+.16,y-.27],[x-.16,y-.27]]);pen.fs(col,INK,.9);pen.line([[x-.16,y-.13],[x+.16,y-.13]],.6);};
export const sanduche=()=>(pen,h)=>{pen.ell(h[0],h[1]+.045,.052,.028,'#d99a4e',INK,.8);pen.line([[h[0]-.045,h[1]+.045],[h[0]+.045,h[1]+.045]],.8,'#7fae4a');};
// EL sándwich: pan de molde en triángulo, jamón que se asoma y una bolsita transparente
export const jamon=(s=1)=>(pen,h)=>{const c=pen.c;c.save();c.translate(h[0],h[1]+.02);c.scale(s,s);c.rotate(-.10);const tri=(dy,col)=>{pen.smooth([[-.115,.015+dy],[.115,.015+dy],[.105,.035+dy],[.012,.150+dy],[-.012,.150+dy],[-.105,.035+dy]]);pen.fs(col,INK,.9);};
  tri(-.026,'#c98b4b');pen.poly([[-.118,.010],[-.07,-.008],[-.02,.008],[.03,-.010],[.08,.006],[.120,.010],[.106,.034],[-.106,.034]]);pen.fs('#f08f9c',INK,.7);pen.poly([[-.108,.020],[.108,.020],[.102,.034],[-.102,.034]]);pen.fs('#f7cf4d',INK,.5);tri(.018,'#f3d9a6');pen.curve([[-.05,.075],[0,.085],[.05,.075]],.5,'#caa06a');
  pen.poly([[-.145,-.05],[.145,-.05],[.150,.15],[.10,.205],[-.10,.205],[-.150,.15]]);c.fillStyle='rgba(225,238,248,.26)';c.fill();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=pen.lw*.7;c.stroke();pen.line([[-.12,.10],[-.09,-.01]],.7,'rgba(255,255,255,.9)');pen.line([[.10,.16],[.12,.08]],.7,'rgba(255,255,255,.8)');c.restore();};
