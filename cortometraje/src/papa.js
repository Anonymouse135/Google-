// Cabeza de PAPÁ según sus fotos: pelo corto peinado de lado con canas, frente alta, cejas gruesas y candado. Unidades = r.
import {rng} from './tex.js';import {INK} from './chars.js';
const {sin,cos,PI,max,min,abs,hypot,sign}=Math,R=PI/180,TAU=PI*2,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const PIEL='#e8b994',SOMBRA='#c98a63',PELO='#2a2321',CANA='#9b9690',MED='#5b524d';
const EDGE=[[0,.70],[16,.73],[32,.80],[44,.78],[54,.56],[61,.26],[66,-.02],[71,-.20],[78,-.18],[82,.14],[98,.18],[104,-.12],[114,-.40],[140,-.52],[180,-.56]];
const edge=az=>{az=abs(((az+540)%360)-180);let i=0;while(i<EDGE.length-2&&az>EDGE[i+1][0])i++;const p=EDGE[i],q=EDGE[i+1];return mix(p[1],q[1],ss(0,1,(az-p[0])/(q[0]-p[0])));};
const RW=y=>y>.05?.985*Math.pow(max(0,1-Math.pow((y-.05)/1.18,2.5)),.5):.985-.20*Math.pow(.05-y,1.5);
const F0=[[.62,.80],[.87,.40],[.91,.08],[.915,-.15],[.90,-.38],[.86,-.60],[.77,-.80],[.62,-.97],[.43,-1.09],[.22,-1.15],[0,-1.17]];
const S0=[[.70,.80],[.87,.42],[.885,.12],[.90,-.06],[1.05,-.27],[.925,-.40],[.94,-.56],[.92,-.74],[.90,-.92],[.76,-1.08],[.52,-1.17]];
const S1=[[-.62,.80],[-.88,.40],[-.86,.08],[-.74,-.1],[-.56,-.30],[-.42,-.50],[-.28,-.70],[-.12,-.86],[.06,-1.0],[.22,-1.10],[.40,-1.16]];
export function headPapa(pen,r,yh,P,F){const c=pen.c,lw0=pen.lw;c.save();c.scale(r,r);pen.lw=lw0/r;const sy=sin(yh),cy=cos(yh),sg=sy>=0?1:-1,s=abs(sy),nd=(P.nod||0)*.013*cy,st=ss(.42,.97,s);
  const p=(az,y,rad=1)=>{const a=az*R+yh;return[.90*rad*sin(a)*(1-.07*max(0,-y)**2),y+nd*max(0,cos(a)),cos(a)];};
  const H=(az,y,o=0)=>{const a=az*R+yh;return[(RW(y)+o)*sin(a),y+nd*max(0,cos(a))*.6,cos(a)];};
  const lock=([a0,y0,a1,y1,w,b=0,o=0,fino=0])=>{const n=9,L=[],Q=[],Z=[];let z=0;for(let i=0;i<=n;i++){const t=i/n,q=H(mix(a0,a1,t)+b*sin(t*PI),mix(y0,y1,t),o*sin(t*PI*.5));z+=q[2];Z.push(q);}for(let i=0;i<=n;i++){const t=i/n,A=Z[max(0,i-1)],B=Z[min(n,i+1)],l=hypot(B[0]-A[0],B[1]-A[1])||1,h=fino?w*sin(t*PI)**.8:w*Math.pow(1-t,.65)*(.8+.5*sin(t*PI));L.push([Z[i][0]-(B[1]-A[1])/l*h,Z[i][1]+(B[0]-A[0])/l*h]);Q.push([Z[i][0]+(B[1]-A[1])/l*h,Z[i][1]-(B[0]-A[0])/l*h]);}return{q:[...L,...Q.reverse()],z:z/(n+1)};};
  const cap=back=>{const q=[],y0=-yh/R,N=80;for(let i=0;i<=N;i++){const sc=(back?90:-90)+180*i/N,y=edge(sc+y0)+(back?0:nd*max(0,cos(sc*R))*.6);q.push([RW(y)*sin(sc*R),y]);}const e=q[q.length-1],b=q[0],d=back?-1:1,T=26,w=y=>1+.010*sin(y*17+d);for(let i=1;i<=T;i++){const y=mix(e[1],1.23,sin(i/T*PI/2));q.push([d*RW(y)*w(y),y]);}for(let i=T-1;i>=0;i--){const y=mix(b[1],1.23,sin(i/T*PI/2));q.push([-d*RW(y)*w(-y),y]);}return q;};
  const union=sh=>{for(const q of sh){pen.poly(q);c.strokeStyle=INK;c.lineWidth=pen.lw*2;c.lineJoin='round';c.stroke();}for(const q of sh){pen.poly(q);c.fillStyle=PELO;c.fill();}};
  union([cap(true)]);
  const ear=(q,z)=>{const e=p(q*90,-.10);if((e[2]>.12)!==z||e[2]<-.62)return;const w=.085+.125*max(0,abs(cos(yh+q*90*R)));pen.ell(e[0]+(z?0:q*cy*.055),e[1],w,.265,PIEL,INK,.9,z?-.12*sg:0);if(z||abs(e[0])>.75)pen.curve([[e[0]+(z?-sg*.07:q*.06),e[1]+.13],[e[0]+(z?-sg*.13:q*.10),e[1]],[e[0]+(z?-sg*.03:q*.04),e[1]-.13]],.5,SOMBRA);};
  ear(1,false);ear(-1,false);
  const pt=[],bk=[];for(let i=0;i<11;i++){pt.push([sg*mix(F0[i][0],S0[i][0],st),mix(F0[i][1],S0[i][1],st)]);bk.push([sg*mix(-F0[i][0],S1[i][0],st),mix(F0[i][1],S1[i][1],st)]);}const fp=[[0,1.0],...pt,...bk.reverse()];
  pen.smooth(fp);pen.fs(PIEL);c.save();pen.smooth(fp);c.clip();
  if(F.blush)for(const q of[1,-1]){const a=p(q*44,-.36);if(a[2]>0){c.fillStyle=`rgba(214,84,70,${.40*F.blush})`;c.beginPath();c.ellipse(a[0],a[1],.2*max(.35,a[2]),.12,0,0,TAU);c.fill();}}
  // candado: bigote unido a la barba del mentón, con canas
  if(cos(yh)>-.75){const w=F.mw/15,ox=1+.10*st,on=F.open*.20,up=[],lo=[],q=(a,y)=>{const k=p(a,y);return[k[0]*ox,k[1],k[2]];};
    const O=[[0,-.475],[6,-.445],[13,-.460],[19,-.53],[23.5,-.64],[25,-.77],[25.5,-.92],[24,-1.08],[19,-1.25],[0,-1.32]],I=[[0,-.605],[8,-.590],[15,-.615],[18.5*max(.8,w),-.69],[17,-.80-on],[11,-.865-on],[5,-.875-on],[3.5,-.93-on],[0,-.945-on]];
    const ring=A=>[...A.map(([a,y])=>q(a,y)),...A.slice(1,-1).reverse().map(([a,y])=>q(-a,y))];pen.smooth(ring(O));c.fillStyle=PELO;c.fill();c.strokeStyle=INK;c.lineWidth=pen.lw*.45;c.stroke();pen.smooth(ring(I));c.fillStyle=PIEL;c.fill();
    c.save();pen.smooth(ring(O));c.clip();const g=rng(12);for(let i=0;i<46;i++){const a=(g()*2-1)*24,top=i%3===0,y=top?-.475-.05*g():-.96-.17*g(),k=q(a,y);if(k[2]<.12||(top&&(abs(a)<3||abs(a)>16)))continue;const dx=a*.0022,l=.05+.035*g();c.beginPath();c.moveTo(k[0]-.007,k[1]);c.lineTo(k[0]+.007,k[1]);c.lineTo(k[0]+dx,k[1]-l);c.fillStyle=i%2?CANA:MED;c.fill();}c.restore();
    const M=q(0,-.885-on);if(M[2]>.2){pen.smooth([[M[0]-.05,M[1]+.015],[M[0]+.05,M[1]+.015],[M[0]+.02,M[1]-.06],[M[0]-.02,M[1]-.06]]);c.fillStyle=PELO;c.fill();}}
  c.restore();
  if(cos(yh)>-.55){const LW=pen.lw;pen.lw=LW*.78;
    {const w=F.mw/15*(14+9*st),n=12,ln=[],on=F.open;for(let i=0;i<=n;i++){const x=i/n*2-1,q=p(x*w,-.70);if(q[2]<-.02)continue;ln.push([q[0]*(1+.05*st),q[1]+(x*x-.40)*(F.smile*.15+.01)+(F.wavy||0)*sin(x*7+(F.wt||0))*.035,x]);}
      if(ln.length>3){if(on>.06){const a=ln.map(([x,y,t])=>[x,y+on*.03*(1-t*t)]),b=ln.map(([x,y,t])=>[x,y-on*.22*(1-t*t)]).reverse();pen.poly([...a,...b]);c.fillStyle='#6e1f22';c.fill();c.strokeStyle=INK;c.lineWidth=pen.lw;c.stroke();}else pen.curve(ln.map(q=>[q[0],q[1]]),1.05);}}
    if(st<.8){const a=p(0,-.29),g=s>.12?sg:-1;pen.curve([[a[0]-g*.02,a[1]+.16],[a[0]+g*.115,a[1]+.0],[a[0]+g*.07,a[1]-.06],[a[0]-g*.06,a[1]-.05]],.95,'#94583a');}
    for(const q of[1,-1]){const e=p(q*25,.10);if(e[2]<.07)continue;const k=max(.2,e[2])**.85,W=.16*k,b=F.blink,[x,y]=e,o=q*sign(cy||1);
      if(F.eye==='happy')pen.curve([[x-W,y-.03],[x,y+.12],[x+W,y-.03]],1.15);else if(b>.6)pen.curve([[x-W*.8,y+.01],[x,y-.045],[x+W*.8,y+.01]],1.2);
      else{const wd=F.eye==='wide',gx=x+F.gx*.09*k,gy=y+F.gy*.06;c.fillStyle='#1d1311';c.beginPath();c.ellipse(gx,gy,.076*max(.6,k),(wd?.125:.105)*(1-b*.8),0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(gx+.026*k,gy+.04*(1-b),.027,0,TAU);c.fill();pen.curve([[x-W*.9,y+.105+(o>0?.015:-.025)],[x,y+.165-.09*b],[x+W*.9,y+.105+(o>0?-.025:.015)]],.5,'#8a5637');}
      const f=max(.35,F.smile)*(F.eye==='happy'?1.2:1);for(const[dy,l]of[[.03,.10],[-.06,.09]]){const h=p(q*46,.08+dy),j=p(q*(46+l*90*f),.08+dy*2.3);if(h[2]>.15)pen.line([[h[0],h[1]],[j[0],j[1]]],.42,SOMBRA);}
      const i=p(q*12,.385),m=p(q*26,.435),t=p(q*41,.325),by=F.by*4.5,ba=F.ba*.085;if(m[2]>.08){pen.curve([[i[0],i[1]+by-ba],[mix(i[0],m[0],.6),m[1]+by-ba*.4],[m[0],m[1]+by],[t[0],t[1]+by+ba]],2.05,PELO);}}
    {const a=p(-19,.525),m=p(0,.545),b=p(19,.525);if(m[2]>.35)pen.curve([[a[0],a[1]],[m[0],m[1]],[b[0],b[1]]],.42,SOMBRA);}
    pen.lw=LW;}
  ear(1,true);ear(-1,true);
  // pelo de adelante: mechones peinados desde la raya hacia un lado y atrás
  const A=cap(false),SW=[[-30,.90,-4,1.10,.09,4,.05],[-18,.86,12,1.08,.10,5,.08],[-4,.84,28,1.03,.10,5,.10],[10,.84,40,.95,.09,4,.08],[24,.88,50,.86,.07,3,.05]];
  union([A,...SW.map(lock).filter(l=>l.z>.05).map(l=>l.q)]);
  c.save();pen.poly(A);c.clip();const g=rng(8);for(let i=0;i<22;i++){const az=-46+i*4.6,y0=.76+g()*.10,l=lock([az,y0,az+26+g()*10,min(1.16,y0+.24+g()*.16),.013+g()*.012,5,0,1]);if(l.z>.15){pen.poly(l.q);c.fillStyle=i%4===0?CANA:MED;c.fill();}}
  for(let i=0;i<34;i++){const sd=i%2?1:-1,az=sd*(60+g()*105),e=edge(az),y0=mix(e,.75,.25+g()*.55),l=lock([az,y0,az+sd*7,mix(e,y0,.18),.010+g()*.011,sd*2,0,1]);if(l.z>.10){pen.poly(l.q);c.fillStyle=abs(az)<108&&g()<.7?CANA:MED;c.fill();}}c.restore();
  if(F.sweat){const q=p(-sg*56,0),x=q[0],y=.05-F.sweat*.75;c.beginPath();c.moveTo(x,y+.25);c.quadraticCurveTo(x+.15,y-.01,x,y-.09);c.quadraticCurveTo(x-.15,y-.01,x,y+.25);pen.fs('#8fd0f5',INK,.6);}
  pen.lw=lw0;c.restore();}
