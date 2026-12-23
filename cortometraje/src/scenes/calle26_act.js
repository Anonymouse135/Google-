// En el carro: el papá maneja, él no despega los ojos de la ventana y el perro va feliz con la cabeza afuera.
import {Act} from '../act.js';import {CAST} from '../cast.js';import {Perro} from '../perro.js';import {ss,dog} from '../chars.js';
const {sin,cos,PI}=Math;const V=13.5,autoX=t=>24-V*t,VZ=-1.75;
// asientos en coordenadas del carro (x izquierda, z adelante) -> mundo con el carro mirando a -x
export const ASI=(x,z)=>t=>[autoX(t)-z,VZ+x];
export function reparto(p='a'){const A={},add=(id,d,o)=>A[id]=new Act({...d,pack:null},o);const def=(k,v)=>Object.defineProperty(A,k,{enumerable:false,value:v});// el perro apoyado en la puerta: solo asoma del borde de la ventana para arriba, con las dos patas en el marco
  const asoma=(st,P,t,[x,z],h,by,borde,gain)=>{P.tilt+=3*sin(t*11)+2*sin(t*17.3);P.hu+=.006*sin(t*13);const y=.60+by,q=borde-y+by;st.actor('perro','dog',P,x,z,h,{y,shadow:0,bias:0,box:[-.62,.62,-.18,1.05],gain,only:(pen,P)=>{const c=pen.c;c.save();c.beginPath();c.rect(-1,q,2,2);c.clip();dog(pen,P);c.restore();for(const d of[.02,.15])pen.ell(-Math.sign(1)*(.14-d)-.10,q+.012,.040,.026,'#c9813f');}});};
  const b=t=>.008*sin(t*9.1)+.005*sin(t*14.7+1);const sit=(h)=>({h,f:-.10,feet:[[.40,.10],[.42,-.10]]});
  const en=(x,z,h,y)=>t=>[...ASI(x,z)(t),h,y+b(t)];const box=[-.6,.6,.30,1.80];const F=(t,x,y,z)=>[autoX(t)-z,y,VZ+x];
  // mirar lugares del mundo que pasan: se resuelve con giros de cabeza escritos, propios de cada plano
  if(p==='a'){
    add('papa',CAST.papa,{seed:31,sit:sit(.46),h:[[0,-90]],monta:en(.37,-.34,-90,-.10),k:[[-1,{wL:1,hL:[.42,.0,.02],wR:1,hR:[.42,.0,.05],smile:.5}],[1.6,{head:0}],[2.1,{head:-34,smile:.8}],[2.9,{head:-30,open:.2}],[3.3,{head:0,open:0}]],st:{bias:.0,box,gain:.7}});
    add('yo',CAST.yo,{seed:32,sit:sit(.46),h:[[0,-90]],monta:en(-.37,-.30,-90,-.10),k:[[-1,{head:-52,nod:4}],[1.5,{head:-60,nod:8,open:.1}],[3,{head:-30,nod:2,open:0}]],st:{bias:.0,box,gain:.7}});
    def('perro',new Perro({seed:33,x:0,z:0,h:[[0,-78]],k:[[-1.6,{wind:1,open:.9,hu:.04,hf:.05,earD:-.5,wag:.5,nod:8,eye:.85}],[.8,{nod:16,tilt:4}],[1.7,{nod:4,tilt:-6,open:1.1}],[2.4,{nod:14,head:20}],[3.2,{nod:8,head:-6,tilt:5}],[4.2,{head:0}]]}));
    def('extra',(s,t)=>{asoma(s,A.perro.pose(t),t,ASI(.89,-1.0)(t),-62,b(t),1.005,.9);});}
  else{
    add('papa',CAST.papa,{seed:34,sit:sit(.44),h:[[0,-90]],nerv:.7,monta:en(.37,-.24,-90,-.13),k:[[-1,{wL:1,hL:[.50,-.12,-.05],wR:1,hR:[.50,-.12,.05],smile:.35,nod:-2,head:6}],[.8,{hL:[.50,-.07,-.02],hR:[.49,-.16,.03]}],[1.35,{head:6}],[1.7,{head:-46,nod:0,smile:.75}],[2.3,{head:-42,hR:[.46,-.12,.04]}],[2.6,{head:2}],[2.75,{hR:[.20,-.30,-.26],smile:.9}],[3.1,{hR:[.20,-.33,-.30]}],[3.25,{hR:[.20,-.28,-.30]}],[3.45,{hR:[.20,-.33,-.30]}],[4.0,{hR:[.49,-.12,.05],head:4}]],st:{bias:.02,box,gain:.70}});
    add('yo',CAST.yo,{seed:35,sit:sit(.44),h:[[0,-90]],nerv:1,monta:en(-.37,-.24,-90,-.13),k:[[-1,{head:-62,nod:4,smile:.1,wL:1,hL:[.30,-.25,-.04],wR:1,hR:[.24,-.20,-.10],tilt:-5}],[.7,{head:-78,nod:12,open:.18}],[1.5,{head:-58,nod:6,open:0}],[2.5,{head:-50,nod:-5,smile:-.05,shrug:.012}],[2.95,{head:-10,nod:-4,by:.02}],[3.35,{head:34,nod:3,smile:.6,shrug:0}],[4.1,{head:20,smile:.5}]],blink:[1.2,2.6,3.05],st:{bias:.02,box,gain:.70}});
    def('perro',new Perro({seed:36,x:0,z:0,h:[[0,-78]],k:[[-1.6,{wind:1,open:1,nod:6,head:-38,earD:-.4,eye:.8,hu:.03}],[1.0,{head:-10,nod:14}],[2.0,{head:24,nod:2,tilt:-8}],[2.9,{head:-20,nod:10,tilt:4}],[4,{head:10}]]}));
    def('extra',(s,t)=>{asoma(s,A.perro.pose(t),t,ASI(.84,-.74)(t),-78,b(t),.90,.8);});}
  return A;}
