// Cabina de noche: todos duermen menos él. La auxiliar lo pilla con la boca llena.
import {Act,celular} from '../act.js';import {CAST} from '../cast.js';import {sillasVacias,despegue,musica} from './mas_act.js';import {HAIR,INK} from '../chars.js';import {D} from './eldorado_gente.js';
export const PITCH=.79,rowZ=i=>2.4-i*PITCH;
const papa=(pen,h)=>{pen.smooth([[h[0]-.045,h[1]+.035],[h[0],h[1]+.065],[h[0]+.045,h[1]+.035],[h[0]+.03,h[1]+.005],[h[0]-.03,h[1]+.005]]);pen.fs('#f6c945',INK,.8);};
const bolsa=(pen,h)=>{const c=pen.c;c.save();c.translate(h[0]-.01,h[1]-.17);c.rotate(.08);pen.poly([[-.105,0],[.105,0],[.112,.10],[.100,.27],[.05,.245],[0,.275],[-.05,.25],[-.100,.27],[-.112,.10]]);pen.fs('#e0392d');pen.ell(0,.125,.066,.052,'#ffd34d',INK,.7);pen.curve([[-.03,.125],[0,.145],[.03,.12]],.7);pen.line([[-.105,.022],[.105,.022]],.6);c.restore();};
export function reparto(p='a'){if(p==='s')return sillasVacias();if(p==='w')return despegue();if(p==='p')return musica();const A={},add=(id,d,o)=>A[id]=new Act({...d,pack:null},o);const AUX=[.05,1.60,rowZ(3)-.10],PILA=[-1.05,.65,rowZ(3)+.1];
  const seat=(id,d,row,x,h,o)=>add(id,d,{sit:{h:.555,f:-.10,feet:[[.36,.10],[.36,-.10]]},x,z:rowZ(row)-.02,h:[[0,h]],...o,st:{shadow:0,bias:.05,k:.10,box:[-.62,.62,-.2,1.8],...(o.st||{})}});
  /* YO: come feliz mirando por la ventana, siente que lo miran, se congela con la papa a medio camino */
  seat('yo',CAST.yo,3,-1.47,22,{seed:13,nerv:.8,look:[[-2,[-1.2,.8,rowZ(3)+.5]],[1.5,AUX]],k:[[-1,{lean:-6,wL:1,hL:[.20,-.27,-.16],wR:1,hR:[.24,-.16,.04],smile:.8,shrug:0}],[.3,{hR:[.22,.10,.10],open:.5}],[.55,{hR:[.24,.08,.09],open:0,smile:.7}],[.8,{open:.14}],[1.0,{open:0}],[1.45,{hR:[.25,.02,.07],smile:.3}],[1.75,{shrug:.045,by:.036,ba:-.7,open:.0,smile:.12,mw:8,blush:.8,lean:-10,hR:[.25,.03,.07]}],[3.2,{shrug:.03,smile:.55,mw:12,blush:1}]],eye:[[0,'happy'],[1.4,'dot']],blink:[1.95,2.12],R:{item:papa,top:1},L:{item:bolsa},st:{bias:.06,gain:.66}});
  /* AUXILIAR: iba de paso con una sonrisa; retrocede medio paso para volver a mirar */
  add('aux',CAST.auxiliar,{seed:14,x:.02,z:rowZ(3)-.12,h:[[0,-14],[1.1,-14],[1.7,-50]],p0:4.114,look:[[-2,[-.3,1.5,3]],[1.0,PILA],[2.7,[-1.47,1.05,rowZ(3)]]],k:[[-1,{smile:.5,wL:1,wR:1,hL:[.18,-.22,-.10],hR:[.18,-.25,.10]}],[1.2,{by:.03,ba:-.35,open:.34,mw:15,smile:.1,lean:5}],[1.8,{wR:1,hR:[.13,-.13,.10],tilt:-5}],[2.45,{open:0}],[2.9,{open:0,smile:.3,mw:19,by:.012,ba:-.2,tilt:4}]],st:{shadow:0,bias:.02,box:[-.6,.6,-.28,2.05]}});
  /* pasajeros: cada quien duerme a su manera */
  seat('d1',D(1.0,0,'#c98f68',HAIR.canas('#a7a198'),'sueter','#46607a','#3b3b40','#222'),4,.565,-8,{seed:701,k:[[-1,{tilt:20,nod:-8,open:.35,lean:-8}],[1.6,{open:.55,shrug:.01}],[3,{open:.3}]],extra:P=>{P.face.blink=1;}});
  seat('d2',D(.93,1,'#e6bd9a',HAIR.largo('#4a2f1e'),'hoodie','#a9788c','#3b3b40','#222'),4,1.04,-4,{seed:702,k:[[-1,{tilt:-18,nod:-14,wL:1,wR:1,hL:[.16,-.22,-.12],hR:[.17,-.25,.12]}]],extra:P=>{P.face.blink=1;}});
  seat('d3',D(1.02,0,'#a56d4a',HAIR.short('#1a1412',{s:180}),'camisa','#6d7f58','#3b3b40','#222',{glasses:{}}),4,1.515,-14,{seed:703,look:[[-2,[1.4,.8,rowZ(4)+.5]]],k:[[-1,{wL:1,wR:1,hL:[.26,-.24,-.05],hR:[.26,-.24,.05]}]]});
  seat('d4',D(.96,1,'#f6d9c2',HAIR.bob('#b0693a'),'puffer','#c98b2f','#3b3b40','#222'),4,-1.515,6,{seed:704,k:[[-1,{tilt:24,nod:-6,lean:-6}]],extra:P=>{P.face.blink=1;}});
  seat('d5',D(1.0,0,'#d8a47f',HAIR.calvo('#5b534c'),'chaqueta','#474d5b','#3b3b40','#222'),4,-.565,4,{seed:705,k:[[-1,{nod:-30,tilt:4,wL:1,wR:1,hL:[.16,-.20,-.13],hR:[.17,-.24,.13]}],[2,{nod:-34}]],extra:P=>{P.face.blink=1;}});
  seat('d6',D(.98,1,'#b98260',HAIR.rizo('#1a1412'),'sueter','#b3524a','#3b3b40','#222'),5,.565,-10,{seed:706,look:[[-2,[.5,.9,rowZ(5)+.5]]],k:[[-1,{wR:1,hR:[.26,-.18,.05],smile:.4}]],R:{item:celular('#2b2b33')}});
  seat('d7',D(1.0,0,'#f0ccae',HAIR.mono('#6b4a2c'),'hoodie','#4b4f8a','#3b3b40','#222'),5,1.515,-14,{seed:707,k:[[-1,{tilt:-22,nod:-4,open:.2}]],extra:P=>{P.face.blink=1;}});
  seat('d8',D(.95,1,'#e6bd9a',HAIR.canas('#e4dfd6'),'chaqueta','#5c8a7a','#3b3b40','#222'),5,-1.04,6,{seed:708,k:[[-1,{tilt:12,nod:-18}]],extra:P=>{P.face.blink=1;}});
  seat('d9',D(1.0,0,'#a56d4a',HAIR.rizo('#15100e'),'puffer','#8c2f2f','#3b3b40','#222'),6,-.565,8,{seed:709,k:[[-1,{nod:10,open:.6}]],extra:P=>{P.face.blink=1;}});
  seat('d10',D(.96,1,'#fae3d1',HAIR.cola('#c79a55'),'hoodie','#7f9fb0','#3b3b40','#222'),6,1.04,-9,{seed:710,k:[[-1,{tilt:15}]],extra:P=>{P.face.blink=1;}});
  return A;}
/* empaques: un montón distinto en cada superficie; crecen a medida que come */
export function empaques(seed,n,w){return pen=>{const c=pen.c;let s=seed*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647;const col=[['#e23b2e','#ffd34d'],['#2f6fc4','#f4f0e4'],['#f2a81d','#7a3517'],['#5b2c83','#ffd34d'],['#2f9e62','#fdf3c8'],['#d9487d','#fff'],['#1f2a44','#e2b23c'],['#f0ede4','#c8202f']];
  const L=[];for(let i=0;i<n;i++){const f=i/n;L.push([(r()-.5)*w*(1-f*.55),f*f*.02+f*.16*Math.min(1,n/9),r()]);}
  for(const[x,y,q]of L){const[a,b]=col[r()*8|0],k=q*4|0;c.save();c.translate(x,y);if(k===0){c.rotate((r()-.5)*2.2);pen.poly([[-.055,-.01],[.055,-.01],[.058,.03],[.05,.10],[.056,.145],[-.056,.145],[-.05,.09],[-.058,.03]]);pen.fs(a);pen.ell(0,.068,.032,.026,b,INK,.45);pen.line([[-.055,.004],[.055,.004]],.45);pen.line([[-.055,.132],[.055,.132]],.45);}
    else if(k===1){c.rotate((r()-.5)*1.2);pen.poly([[-.07,0],[-.05,.018],[.05,.018],[.07,0],[.066,.038],[.05,.034],[-.05,.034],[-.066,.038]]);pen.fs(a);pen.line([[-.028,.026],[.028,.026]],1.1,b);}
    else if(k===2){const h=.10;c.rotate((r()-.5)*.25);pen.poly([[-.034,0],[.034,0],[.034,h],[-.034,h]]);pen.fs(a);c.fillStyle=b;c.fillRect(-.032,.03,.064,.034);pen.ell(0,h,.034,.010,'#d5d8dc',INK,.6);pen.ell(.006,h,.010,.004,INK);}
    else{pen.smooth([[-.045,0],[-.052,.032],[-.016,.055],[.022,.048],[.05,.03],[.045,.002],[0,-.008]]);pen.fs(b);pen.line([[-.02,.012],[.012,.036]],.5);pen.line([[.01,.008],[-.012,.040]],.5);}c.restore();}};}
