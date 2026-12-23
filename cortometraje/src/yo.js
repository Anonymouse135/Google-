// Cabeza del protagonista, medida sobre sus fotos y videos (unidades = r). az>0 = lado izquierdo de él.
import {rng} from './tex.js';import {INK} from './chars.js';
const {sin,cos,PI,max,min,abs,sqrt,hypot,sign}=Math,R=PI/180,TAU=PI*2,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const PIEL='#f3d0b5',SOMBRA='#dda98b',LABIO='#d68f80',PELO='#211a19',LUZ='#57443e',LUZ2='#3b2e2b';
// borde inferior del pelo según el ángulo: arco abierto en la frente, lados hasta las gafas, oreja libre, nuca larga
const EDGE=[[0,.70],[10,.66],[20,.57],[30,.58],[39,.47],[48,.30],[58,.13],[70,.19],[82,.17],[93,.10],[99,-.14],[106,-.44],[118,-.70],[140,-.80],[180,-.84]];
const r0=rng(5),RD=[...Array(80)].map(()=>r0());
function edge(az){az=((az+540)%360)-180;const a=abs(az);let i=0;while(i<EDGE.length-2&&a>EDGE[i+1][0])i++;const p=EDGE[i],q=EDGE[i+1];const y=mix(p[1],q[1],cl((a-p[0])/(q[0]-p[0])));
  const per=a<62?9.5:a<96?13:12,u=(az+180)/per,k=Math.floor(u),f=u-k,rd=RD[(k*7+(az<0?3:0)+80)%80],amp=a<34?.15:a<62?.15:a<96?.045:.20;const t=f<.62?f/.62:(1-f)/.38;return y+.05-amp*.18*(.4+rd)*t;}
const RW=y=>y>.12?1.07*Math.pow(max(0,1-Math.pow((y-.12)/1.36,2.3)),.5):1.07-.27*Math.pow(.12-y,1.35);
const F0=[[.58,.80],[.83,.40],[.855,.08],[.85,-.10],[.83,-.30],[.785,-.49],[.70,-.68],[.575,-.86],[.41,-1.02],[.21,-1.14],[0,-1.17]];
const S0=[[.62,.80],[.84,.42],[.86,.12],[.90,-.08],[1.06,-.30],[.90,-.40],[.945,-.56],[.955,-.74],[.86,-.86],[.875,-1.05],[.60,-1.19]];
const S1=[[-.62,.80],[-.88,.40],[-.86,.08],[-.74,-.1],[-.56,-.30],[-.42,-.47],[-.28,-.64],[-.14,-.80],[.05,-.95],[.24,-1.09],[.42,-1.17]];
export function headYo(pen,r,yh,P,F,D){const c=pen.c,lw0=pen.lw;c.save();c.scale(r,r);pen.lw=lw0/r;const L=1,sy=sin(yh),cy=cos(yh),sg=sy>=0?1:-1,s=abs(sy),nd=(P.nod||0)*.013,st=ss(.42,.97,s);
  const p=(az,y,rad=1)=>{const a=az*R+yh;return[.86*rad*sin(a)*(1-.10*max(0,-y)**2),y+nd*max(0,cos(a)),cos(a)];};
  // --- pelo de atrás
  const N=46,wave=(x,y)=>{const a=Math.atan2(y-.1,x);return 1+.012*sin(a*5+1.2)+.010*sin(a*9+.4);};
  const cap=(back)=>{const q=[];const y0=-yh/R;for(let i=0;i<=N*2;i++){const sc=back?90+180*i/(N*2):-90+180*i/(N*2),az=sc+y0,y=edge(az)+(back?0:nd*max(0,cos(sc*R))*.6),k=RW(y);q.push([k*sin(sc*R),y]);}
    const e=q[q.length-1],b=q[0],dir=back?-1:1;const T=30;for(let i=1;i<=T;i++){const t=i/T,y=mix(e[1],1.475,sin(t*PI/2));q.push([dir*RW(y)*wave(dir*RW(y),y),y*(y>.5?wave(dir*RW(y),y):1)]);}for(let i=T-1;i>=0;i--){const t=i/T,y=mix(b[1],1.475,sin(t*PI/2));q.push([-dir*RW(y)*wave(-dir*RW(y),y),y*(y>.5?wave(-dir*RW(y),y):1)]);}return q;};
  const H=(az,y,o=0)=>{const a=az*R+yh;return[(RW(y)+o)*sin(a),y+nd*max(0,cos(a))*.6,cos(a)];};
  // mechón: [az base, y base, az punta, y punta, ancho, curva, separación de la punta]
  const lock=([a0,y0,a1,y1,w,b=0,o=0,fino=0])=>{const n=9,L=[],Q=[];let vis=0;const P0=[];for(let i=0;i<=n;i++){const t=i/n,q=H(mix(a0,a1,t)+b*sin(t*PI),mix(y0,y1,t),o*t*t);vis+=q[2];P0.push(q);}for(let i=0;i<=n;i++){const t=i/n,A=P0[max(0,i-1)],B=P0[min(n,i+1)],l=hypot(B[0]-A[0],B[1]-A[1])||1,h=fino?w*sin(t*PI)**.8:w*Math.pow(1-t,.7)*(.8+.5*sin(t*PI));L.push([P0[i][0]-(B[1]-A[1])/l*h,P0[i][1]+(B[0]-A[0])/l*h]);Q.push([P0[i][0]+(B[1]-A[1])/l*h,P0[i][1]-(B[0]-A[0])/l*h]);}return{q:[...L,...Q.reverse()],z:vis/(n+1)};};
  const union=(sh)=>{for(const q of sh){pen.poly(q);c.strokeStyle=INK;c.lineWidth=pen.lw*1.9;c.lineJoin='round';c.stroke();}for(const q of sh){pen.poly(q);c.fillStyle=PELO;c.fill();}};
  const NUCA=[[104,-.15,101,-.66,.10,2,.02],[114,-.4,111,-.84,.11,-2,.05],[125,-.5,121,-.95,.11,3,.07],[137,-.5,140,-.90,.12,-3,.05],[149,-.5,146,-1.0,.12,3,.05],[161,-.5,166,-.92,.12,-2,.03],[174,-.5,171,-1.02,.12,3,.03],[187,-.5,192,-.93,.12,-2,.03],[199,-.5,196,-1.0,.12,3,.04],[211,-.5,214,-.90,.12,-2,.05],[223,-.5,226,-.98,.11,2,.06],[236,-.5,240,-.88,.11,-2,.06],[247,-.4,250,-.80,.10,2,.05],[256,-.15,259,-.64,.10,-2,.02]];
  const nuca=z=>NUCA.map(lock).filter(l=>z?l.z>.02:l.z<=.02).map(l=>l.q);
  union([cap(true),...nuca(false)]);
  // --- orejas
  const ear=(q,z)=>{const e=p(q*90,-.13,1.0);if((e[2]>.12)!==z||e[2]<-.62)return;const w=.075+.115*max(0,abs(cos(yh+q*90*R)));pen.ell(e[0]+(z?0:q*cy*.045),e[1],w,.235,PIEL,INK,.85,z?-.12*sg:0);if(z||abs(e[0])>.75)pen.curve([[e[0]+(z?-sg*.07:q*.05),e[1]+.12],[e[0]+(z?-sg*.13:q*.09),e[1]+.0],[e[0]+(z?-sg*.03:q*.03),e[1]-.12]],.45,SOMBRA);};
  ear(1,false);ear(-1,false);
  // --- cara
  const pt=[];for(let i=0;i<11;i++)pt.push([sg*mix(F0[i][0],S0[i][0],st),mix(F0[i][1],S0[i][1],st)]);const bk=[];for(let i=0;i<11;i++)bk.push([sg*mix(-F0[i][0],S1[i][0],st),mix(F0[i][1],S1[i][1],st)]);
  const fp=[[0,.98],...pt,...bk.reverse()];pen.smooth(fp);pen.fs(PIEL);c.save();pen.smooth(fp);c.clip();
  if(F.blush)for(const q of[1,-1]){const a=p(q*44,-.36);if(a[2]>0){c.fillStyle=`rgba(232,96,88,${.42*F.blush})`;c.beginPath();c.ellipse(a[0],a[1],.21*max(.35,a[2]),.12,0,0,TAU);c.fill();}}
  // sombra suave bajo el flequillo
  {const q=[];for(let i=0;i<=30;i++){const a=-90+6*i,y=edge(a-yh/R);q.push([RW(y)*sin(a*R),y-.055]);}q.push([1.3,1.4],[-1.3,1.4]);pen.poly(q);c.fillStyle='rgba(176,112,84,.38)';c.fill();}
  // lunares (lado derecho de él, como en el video sin espejo)
  for(const[a,y,k]of[[-41,-.47,1],[-31,-.225,.95],[-9,-.505,.62],[-22,-.90,.8],[-45,-.03,.55],[33,-.36,.7]]){const q=p(a,y);if(q[2]>.1){c.fillStyle='#6d4331';c.beginPath();c.ellipse(q[0],q[1],.029*k*max(.5,q[2]),.029*k,0,0,TAU);c.fill();}}
  c.restore();
  const face=cos(yh)>-.55,LW=pen.lw;pen.lw=LW*.74;
  if(face){
    // --- boca con labios
    {const w=F.mw/15*(19+15*st),ym=-.70,n=12,ln=[],on=F.open;for(let i=0;i<=n;i++){const x=i/n*2-1,q=p(x*w,ym);if(q[2]<-.02)continue;const cv=(x*x-.40)*(F.smile*.17+.012)+(F.wavy||0)*sin(x*7+(F.wt||0))*.035;ln.push([q[0],q[1]+cv,x]);}
      if(ln.length>3){const up=ln.map(([x,y,t])=>[x,y+(.088*(1-t*t)**.75-.030*Math.exp(-t*t*60))*(1-.35*max(0,F.smile))+on*.05*(1-t*t)]),lo=ln.map(([x,y,t])=>[x,y-(.110*(1-t*t)**.65)*(1-.30*max(0,F.smile))-on*.20*(1-t*t)]);
        pen.poly([...up,...lo.slice().reverse()]);c.fillStyle=LABIO;c.fill();
        if(on>.06){const a=ln.map(([x,y,t])=>[x,y+on*.05*(1-t*t)]),b=ln.map(([x,y,t])=>[x,y-on*.20*(1-t*t)]).reverse();pen.poly([...a,...b]);c.fillStyle='#5a1c20';c.fill();if(on>.3){c.save();pen.poly([...a,...b]);c.clip();pen.poly([...a,...a.map(q=>[q[0],q[1]-.055]).reverse()]);c.fillStyle='#fff';c.fill();c.restore();}pen.poly([...a,...b]);c.strokeStyle=INK;c.lineWidth=pen.lw*.75;c.stroke();}
        else pen.curve(ln.map(q=>[q[0],q[1]]),.72,'#74392f');
        const m=lo[lo.length>>1];pen.curve([[m[0]-.09,m[1]-.045],[m[0],m[1]-.062],[m[0]+.09,m[1]-.045]],.4,SOMBRA);}}
    // --- nariz
    {const a=p(0,-.29,1.0),g=s>.12?sg:-1,o=(1-st);if(st<.8){c.fillStyle='rgba(205,135,105,.34)';c.beginPath();c.moveTo(a[0]-g*.075,a[1]+.40);c.quadraticCurveTo(a[0]-g*.05,a[1]+.15,a[0]-g*.13,a[1]+.02);c.quadraticCurveTo(a[0]-g*.02,a[1]+.05,a[0]-g*.02,a[1]+.40);c.fill();const k=1-.45*s,o=g*.03*s;pen.curve([[a[0]-.125*k+o,a[1]+.045],[a[0]-.135*k+o,a[1]-.02],[a[0]-.07*k+o,a[1]-.03],[a[0]+o,a[1]-.062],[a[0]+.07*k+o,a[1]-.03],[a[0]+.135*k+o,a[1]-.02],[a[0]+.125*k+o,a[1]+.045]],.62,F.cold?'#b8362e':'#9a5c48');}
      if(F.cold){c.fillStyle='rgba(226,80,70,.42)';c.beginPath();c.ellipse(a[0]+sg*.04*s,a[1]+.02,.13,.10,0,0,TAU);c.fill();}}
    // --- cejas (debajo del pelo)
    for(const q of[1,-1]){const i=p(q*13,.50),m=p(q*27,.545),o=p(q*43,.50);if(m[2]<.08)continue;const by=F.by*5.4,ba=F.ba*.085;pen.curve([[i[0],i[1]+by-ba],[m[0],m[1]+by],[o[0],o[1]+by+ba]],1.9,'#2f2420');}
    // --- ojos
    const eye=q=>{const e=p(q*27,.10);if(e[2]<.07)return null;const k=max(.2,e[2])**.85;return{x:e[0],y:e[1],k,q};},E=[eye(1),eye(-1)].filter(Boolean);
    for(const{x,y,k,q}of E){const W=.168*k,b=F.blink,wd=F.eye==='wide',H=(wd?.150:.098)*(1-b),t=q*sign(cy)*(.012+F.ba*.04);
      if(F.eye==='happy'){pen.curve([[x-W,y-.03],[x,y+.13],[x+W,y-.03]],1.0);continue;}
      if(b>.6){pen.curve([[x-W,y+.0],[x,y-.055],[x+W,y+.0]],.95);continue;}
      const al=()=>{c.beginPath();c.moveTo(x-W,y-t);c.bezierCurveTo(x-W*.55,y+H*1.25,x+W*.55,y+H*1.25,x+W,y+t);c.bezierCurveTo(x+W*.5,y-H*.95,x-W*.5,y-H*.95,x-W,y-t);c.closePath();};
      al();c.fillStyle='#fffdf8';c.fill();c.save();al();c.clip();const ir=wd?.082:.100,gx=x+F.gx*.085*k,gy=y+.012+F.gy*.05;c.fillStyle='#2b1a14';c.beginPath();c.ellipse(gx,gy,ir*max(.55,k),ir,0,0,TAU);c.fill();c.restore();c.fillStyle='#fff';c.beginPath();c.arc(gx+.032*k,gy+.036,.024,0,TAU);c.fill();
      c.beginPath();c.moveTo(x-W*1.04,y-t);c.bezierCurveTo(x-W*.55,y+H*1.25,x+W*.55,y+H*1.25,x+W*1.06,y+t);c.strokeStyle='#1b1210';c.lineWidth=pen.lw*.72;c.stroke();pen.curve([[x-W*.8,y+H*.95+.02],[x,y+H*1.25+.055],[x+W*.8,y+H*.95+.02]],.35,'#a8745c');}
    // --- gafas: grandes, más gruesas arriba
    const LX=.385,LY=.345,lens=(x,y,k,a0=0,a1=TAU,rev)=>{const n=40;for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n),C=cos(a),Sn=sin(a),e=Sn>0?.60:.80;const X=x+k*LX*sign(C)*abs(C)**(Sn>0?.62:.82)*(1-(Sn<0?.03*abs(Sn):0)),Y=y+LY*sign(Sn)*abs(Sn)**e;i||rev?c.lineTo(X,Y):c.moveTo(X,Y);}};
    const GL=[1,-1].map(q=>{const e=p(q*27.5,.075);return e[2]<.05?null:{x:e[0],y:e[1],k:max(.18,e[2])**.82,q};}).filter(Boolean);
    for(const g of GL){c.save();c.beginPath();lens(g.x,g.y,g.k);c.closePath();c.fillStyle='rgba(215,228,255,.10)';c.fill();c.clip();
      if(F.glow){c.fillStyle=`rgba(70,130,255,${F.glow*.85})`;c.fillRect(-2,-2,4,4);}
      if(F.fog){c.fillStyle=`rgba(240,245,249,${F.fog*.93})`;c.fillRect(-2,-2,4,4);}
      else{const x=g.x+.17*g.k,y=g.y-.15,q=g.x>0===sy<=0?1:.72;c.fillStyle='rgba(98,112,255,.42)';c.beginPath();c.moveTo(x-.045*g.k*q,y+.075*q);c.lineTo(x+.055*g.k*q,y+.09*q);c.lineTo(x+.04*g.k*q,y-.075*q);c.lineTo(x-.055*g.k*q,y-.08*q);c.fill();c.fillStyle='rgba(255,255,255,.30)';c.beginPath();c.moveTo(g.x-.30*g.k,g.y+.06);c.lineTo(g.x-.12*g.k,g.y+.30);c.lineTo(g.x-.05*g.k,g.y+.30);c.lineTo(g.x-.30*g.k,g.y-.03);c.fill();}
      c.restore();}
    for(const g of GL){const e=p(g.q*62,.25),t=p(g.q*88,.12);if(e[2]>-.35){const o=g.x+sign(e[0]-g.x||g.q)*LX*g.k*.97;pen.line([[o,g.y+LY*.55],[t[0],t[1]]],1.05);}}
    for(const g of GL){c.beginPath();lens(g.x,g.y,g.k);c.closePath();c.strokeStyle='#17131a';c.lineWidth=pen.lw*.95;c.stroke();c.beginPath();lens(g.x,g.y,g.k,.12,PI-.12);c.lineWidth=pen.lw*1.35;c.stroke();c.beginPath();c.lineWidth=pen.lw*.3;}
    if(GL.length){const m=p(0,.22,1.03);if(m[2]>.02){const l=GL.map(g=>[g.x-sign(g.x-m[0])*LX*g.k*.93,g.y+LY*.38]);if(l.length===2)pen.curve([l[0],[m[0],m[1]+.035],l[1]],1.15);else pen.curve([l[0],[mix(l[0][0],m[0],.6),m[1]+.07],[m[0]*.985,m[1]-.02]],1.15);}}
  }
  pen.lw=LW;ear(1,true);ear(-1,true);
  // --- pelo de adelante
  const A=cap(false);
  const FLE=[[-86,.55,-79,-.02,.10,4],[-70,.6,-69,.06,.13,3],[-58,.7,-61,.04,.13,3,.03],[-47,.80,-51,.22,.12,3],[-37,.9,-42,.36,.12,2],[-27,.98,-32,.44,.11,2],[-18,1.02,-22,.56,.10,2],[-9,1.05,-10,.50,.075,-4],[-2,1.05,2,.60,.085,3],[7,1.05,13,.44,.10,-3],[17,1.02,23,.50,.11,-2],[28,.98,33,.38,.12,-2],[38,.9,43,.32,.12,-2],[48,.8,52,.17,.12,-3,.02],[59,.65,61,.08,.13,-3],[70,.6,68,-.03,.12,-3,.02],[86,.55,79,.03,.10,-4]];
  const tuft=(a,l,w,d)=>{const at=t=>{const y=.12+1.36*cos(t*R);return[RW(y)*sign(t||1)*.97,y*.985];};const P1=at(a-w*d),P2=at(a+w*d),nx=sin(a*R),ny=cos(a*R),T=[at(a)[0]+nx*l+d*ny*l*1.3,at(a)[1]+ny*l-d*nx*l*1.3];return[[P1[0]*.9,P1[1]*.9],P1,[mix(P1[0],T[0],.55)+nx*l*.35,mix(P1[1],T[1],.55)+ny*l*.35],T,[mix(P2[0],T[0],.35),mix(P2[1],T[1],.35)],[P2[0]*.9,P2[1]*.9]];};
  const TUF=[[-74,.05,10,-1],[-52,.06,10,-1],[-31,.05,9,-1],[-10,.06,9,-1],[14,.065,9,1],[37,.05,9,1],[60,.055,10,1]].map(t=>tuft(...t));
  union([A,...TUF,...FLE.map(lock).filter(l=>l.z>.10).map(l=>l.q),...nuca(true)]);
  c.save();pen.poly(A);c.clip();
  const r1=rng(31),mech=(L,col)=>{const l=lock(L);if(l.z<.18)return;pen.poly(l.q);c.fillStyle=col;c.fill();};
  // brillo por mechones: caen desde la coronilla siguiendo el corte
  for(let i=0;i<26;i++){const az=-178+i*13.8+r1()*6,a=abs(az),d=az>=0?1:-1,e=edge(az),fr=a<62,y0=1.30-r1()*.22,y1=fr?mix(y0,e,.62+r1()*.2):mix(y0,e,.50+r1()*.25);mech([az*.82,y0,az+d*(fr?5:2),y1,.030+r1()*.022,d*(4+r1()*5),0,1],i%3===1?LUZ:LUZ2);if(r1()<.75)mech([az+7,mix(y0,e,.45),az+7+d*4,mix(y0,e,.86),.018+r1()*.012,-d*4,0,1],i%4===0?LUZ:LUZ2);}
  c.restore();
  // hebras sueltas sobre la frente y la coronilla
  for(const[a0,y0,a1,y1,b]of[[-13,.75,-16,.36,4],[3,.8,-3,.42,-4],[9,.75,6,.50,3]]){const q=[];for(let i=0;i<=6;i++){const t=i/6,h=H(mix(a0,a1,t)+b*sin(t*PI),mix(y0,y1,t));if(h[2]>.25)q.push([h[0],h[1]]);}if(q.length>3)pen.curve(q,.42,PELO);}
  for(const[a,l,b]of[[-33,.13,.5],[4,.14,-.5],[40,.13,.5]]){const y=.12+1.36*cos(a*R),x=RW(y)*sign(a);pen.curve([[x*.97,y*.97],[x+sin(a*R)*l*.6+b*.03,y+cos(a*R)*l*.6],[x+sin(a*R)*l+b*.14,y+cos(a*R)*l*.75]],.42);}
  // --- AirPods en la oreja
  for(const q of[1,-1]){const e=p(q*88,-.17,1.0),f=p(q*73,-.40,1.0);if(e[2]<.02||cy<-.25)continue;const k=pen.lw;pen.lw=k*.55;const ox=e[2]<.3?q*cy*.055:0;pen.tube([[e[0]+ox,e[1]],[f[0]+ox,f[1]]],.055,'#fff');pen.circ(e[0]+ox,e[1],.075,'#fff');pen.lw=k;c.fillStyle='#8d9099';c.beginPath();c.arc(e[0]+ox+sg*.012,e[1]+.01,.02,0,TAU);c.fill();}
  if(F.sweat){const q=p(-sg*56,.0),x=q[0],y=.02-F.sweat*.75;c.beginPath();c.moveTo(x,y+.25);c.quadraticCurveTo(x+.15,y-.01,x,y-.09);c.quadraticCurveTo(x-.15,y-.01,x,y+.25);pen.fs('#8fd0f5',INK,.6);}
  pen.lw=lw0;c.restore();}
