// En el carro: el papá maneja, él no despega los ojos de la ventana y el perro va dormido en sus piernas.
import {Act} from '../act.js';import {CAST} from '../cast.js';import {rosco} from '../perro.js';import {ss,basePose} from '../chars.js';
const {sin,cos,PI}=Math;const V=13.5,autoX=t=>24-V*t,VZ=-1.75;
// asientos en coordenadas del carro (x izquierda, z adelante) -> mundo con el carro mirando a -x
export const ASI=(x,z)=>t=>[autoX(t)-z,VZ+x];
export function reparto(p='a'){const A={},add=(id,d,o)=>A[id]=new Act({...d,pack:null},o);const def=(k,v)=>Object.defineProperty(A,k,{enumerable:false,value:v});// el perro dormido sobre las piernas: respira hondo y disparejo; a mitad de camino sueña (se le mueve la oreja, luego la pata) y suspira
  const pu=(t,a,w)=>{const x=(t-a)/w;return x>0&&x<1?sin(PI*x)**1.5:0;};
  const echado=(st,t,[x,z],y,gain,k=1)=>{const f=t*2.05+.5*sin(t*.63),r=.5+.5*sin(f)-.35*pu(t,3.0,.9)+.5*pu(t,2.7,.5);const E={r,oreja:pu(t,1.9,.22)-.3*pu(t,2.1,.2)+.7*pu(t,2.28,.26),pata:pu(t,2.05,.2)+.8*pu(t,2.31,.17)-.5*pu(t,2.5,.25),sonrisa:ss(3.2,3.7,t)};st.actor('perro',{leg:.8},{...basePose(),none:1},x,z,0,{y,shadow:0,bias:.16,k:0,box:[-.32*k,.32*k,-.06*k,.30*k],gain,only:pen=>{pen.c.scale(k,k);rosco(pen,E);}});};
  const b=t=>.008*sin(t*9.1)+.005*sin(t*14.7+1);const sit=(h)=>({h,f:-.10,feet:[[.40,.10],[.42,-.10]]});
  const en=(x,z,h,y)=>t=>[...ASI(x,z)(t),h,y+b(t)];const box=[-.6,.6,.30,1.80];const F=(t,x,y,z)=>[autoX(t)-z,y,VZ+x];
  // mirar lugares del mundo que pasan: se resuelve con giros de cabeza escritos, propios de cada plano
  if(p==='a'){
    add('papa',CAST.papa,{seed:31,sit:sit(.46),h:[[0,-90]],monta:en(.37,-.34,-90,-.10),k:[[-1,{wL:1,hL:[.42,.0,.02],wR:1,hR:[.42,.0,.05],smile:.5}],[1.6,{head:0}],[2.1,{head:-34,smile:.8}],[2.9,{head:-30,open:.2}],[3.3,{head:0,open:0}]],st:{bias:.0,box,gain:.7}});
    add('yo',CAST.yo,{seed:32,sit:sit(.46),h:[[0,-90]],monta:en(-.37,-.30,-90,-.10),k:[[-1,{head:-52,nod:4}],[1.5,{head:-60,nod:8,open:.1}],[3,{head:-30,nod:2,open:0}]],st:{bias:.0,box,gain:.7}});
    def('extra',(s,t)=>echado(s,t,ASI(-.37,-.02)(t),.50+b(t),.7));}
  else{
    add('papa',CAST.papa,{seed:34,sit:sit(.44),h:[[0,-90]],nerv:.7,monta:en(.37,-.24,-90,-.13),k:[[-1,{wL:1,hL:[.50,-.12,-.05],wR:1,hR:[.50,-.12,.05],smile:.35,nod:-2,head:6}],[.8,{hL:[.50,-.07,-.02],hR:[.49,-.16,.03]}],[1.35,{head:6}],[1.7,{head:-46,nod:0,smile:.75}],[2.3,{head:-42,hR:[.46,-.12,.04]}],[2.6,{head:2}],[2.75,{hR:[.20,-.30,-.26],smile:.9}],[3.1,{hR:[.20,-.33,-.30]}],[3.25,{hR:[.20,-.28,-.30]}],[3.45,{hR:[.20,-.33,-.30]}],[4.0,{hR:[.49,-.12,.05],head:4}]],st:{bias:.02,box,gain:.70}});
    add('yo',CAST.yo,{seed:35,sit:sit(.44),h:[[0,-90]],nerv:1,monta:en(-.37,-.24,-90,-.13),k:[[-1,{head:-62,nod:4,smile:.1,wL:1,hL:[.33,-.21,-.06],wR:1,hR:[.30,-.22,-.02],tilt:-5}],[.35,{hR:[.33,-.20,.03]}],[1.0,{hR:[.31,-.215,-.10]}],[1.7,{hR:[.33,-.20,.02]}],[2.4,{hR:[.31,-.215,-.08]}],[2.6,{hR:[.31,-.21,-.05]}],[.7,{head:-78,nod:12,open:.18}],[1.5,{head:-58,nod:6,open:0}],[2.5,{head:-50,nod:-5,smile:-.05,shrug:.012}],[2.95,{head:-10,nod:-4,by:.02}],[3.35,{head:34,nod:3,smile:.6,shrug:0}],[4.1,{head:20,smile:.5}]],blink:[1.2,2.6,3.05],st:{bias:.02,box,gain:.70}});
    def('extra',(s,t)=>echado(s,t,ASI(-.375,.10)(t),.535+b(t),.70,1.15));}
  return A;}
