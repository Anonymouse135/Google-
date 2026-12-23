import {CAST,passenger} from './cast.js';import {Pen,person,dog,walk,basePose,suitcase,FACE} from './chars.js';
const F=(o)=>({...FACE,...o});
export function sheet(cv){const W=2880,H=2160;cv.width=W;cv.height=H;const c=cv.getContext('2d');const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f1ede4');g.addColorStop(1,'#e2dccf');c.fillStyle=g;c.fillRect(0,0,W,H);
  const put=(x,y,s,fn)=>{c.save();c.translate(x,y);c.fillStyle='rgba(60,45,30,.16)';c.beginPath();c.ellipse(0,4,s*.27,s*.035,0,0,7);c.fill();c.scale(s,-s);fn(new Pen(c));c.restore();};
  const tx=(t,x,y,s=34,a='center',col='#2a241e')=>{c.fillStyle=col;c.font=`${s}px Patrick`;c.textAlign=a;c.fillText(t,x,y);};
  const line=(y)=>{c.strokeStyle='rgba(60,45,30,.25)';c.lineWidth=2;c.beginPath();c.moveTo(70,y);c.lineTo(W-70,y);c.stroke();};
  tx('Hoja de personajes',80,92,76,'left');tx('Mi primer viaje solo',W-80,88,46,'right','#7a6a58');
  const P=(yaw,o={})=>({...basePose(),yaw,...o,face:F(o.face||{})});
  // YO: giro
  let y=635,s=258;[[0,'frente'],[42,'3/4'],[90,'perfil'],[138,'3/4 espalda'],[180,'espalda']].forEach(([a,n],i)=>{put(180+i*225,y,s,p=>person(p,CAST.yo,P(a)));tx(n,180+i*225,y+48,30);});tx('YO · 15 años',640,92,44,'left');
  put(1500,y,s,p=>person(p,CAST.yo,{...walk(CAST.yo,.18,'maleta'),yaw:80}));tx('con maleta',1470,y+48,30);
  put(1830,y,s,p=>person(p,CAST.yo,{...walk(CAST.yo,.10,'normal'),yaw:62}));tx('normal',1830,y+48,30);
  put(2130,y,s,p=>{const w=walk(CAST.yo,.05,'nervioso');person(p,CAST.yo,{...w,yaw:48,face:F({ba:-.9,by:.012,smile:-.35,sweat:.45,wavy:1,gx:.4})});});tx('nervioso',2130,y+48,30);
  put(2400,y,s,p=>{const w=walk(CAST.yo,.08,'frio');person(p,CAST.yo,{...w,yaw:40,face:F({ba:-.8,smile:-.4,wavy:1,blush:1,cold:1,fog:.8})});});tx('con frío',2400,y+48,30);
  put(2690,y,s,p=>p&&suitcase(p,(f,u,sd)=>[f*Math.sin(.6)+sd*Math.cos(.6),u-(f*Math.cos(.6)-sd*Math.sin(.6))*.12,0],{f:0,s:0,a:0,h:.60},.6));tx('maleta',2690,y+48,30);
  line(700);
  // expresiones
  const ex=[['feliz',{smile:1,open:.7,eye:'happy',mw:17}],['tranquilo',{smile:.4}],['sospecha',{gx:.8,ba:.6,by:-.012,smile:-.1,mw:9}],['pánico',{eye:'wide',open:.8,smile:-.5,by:.03,ba:-1,sweat:.6,mw:10}],['triste',{smile:-1,ba:-1.2,gy:-.5}],['pantalla azul',{glow:.55,smile:-.1,mw:8}],['gafas empañadas',{fog:1,smile:-.5,wavy:1,blush:1,cold:1}]];
  c.save();c.beginPath();c.rect(0,705,W,330);c.clip();ex.forEach(([n,f],i)=>{c.save();c.translate(230+i*400,1480);c.scale(420,-420);person(new Pen(c),CAST.yo,P(i%2?-22:22,{face:f}));c.restore();});c.restore();ex.forEach(([n],i)=>tx(n,230+i*400,1078,30));line(1110);
  // elenco
  y=1580;const s2=232,r=[['papa','PAPÁ',28,{}],['hermana','MI HERMANA',24,{face:{smile:.9}}],['novio','SU NOVIO',-24,{face:{smile:.6}}],['migracion','Migración',20,{face:{smile:-.1}}],['mostrador','Mostrador',-26,{face:{smile:.6}}],['auxiliar','Auxiliar de vuelo',26,{face:{smile:.6}}],['cbsa','Agente CBSA',-22,{face:{smile:0}}],['pista','Trabajador de pista',24,{}]];
  r.forEach(([k,n,a,o],i)=>{const x=170+i*245;put(x,y,s2,p=>person(p,CAST[k],P(a,o)));tx(n,x,y+50,31);});
  [[90,'',{}],[35,'',{open:1}],[-20,'',{sad:1,eye:1.15}]].forEach(([a,n,o],i)=>put(2170+i*265,y,355,p=>dog(p,{yaw:a,...o})));tx('MI PERRO · yorkshire terrier',2430,y+50,31);tx('(escala ampliada)',2430,y+86,25,'center','#7a6a58');line(1690);
  tx('Pasajeros de fondo',80,1738,34,'left');for(let i=0;i<15;i++)put(150+i*184,2095,186,p=>person(p,passenger(i+1),i%3===0?{...walk(passenger(i+1),i*.31),yaw:[70,-60,110][i%3]*(i%2?1:-1)}:P([20,-35,60,-15,150][i%5],{face:{smile:(i%4)*.3-.2}})));
}

// retrato grande para comparar con las fotos
export function retrato(cv){cv.width=1920;cv.height=1080;const c=cv.getContext('2d');c.fillStyle='#ece6da';c.fillRect(0,0,1920,1080);const g=(x,y,s,P)=>{c.save();c.translate(x,y);c.scale(s,-s);person(new Pen(c),CAST.yo,P);c.restore();};const f=o=>({...FACE,...o});
  c.save();c.beginPath();c.rect(0,0,760,1080);c.clip();g(385,2232,1220,{...basePose(),yaw:14,face:f({smile:.45,mw:13}),aR:{a:3,b:6,o:9},aL:{a:3,b:6,o:9}});c.restore();
  [[52,{smile:.4,mw:13}],[90,{smile:.3,mw:13}],[180,{}]].forEach(([y,o],i)=>{c.save();c.beginPath();c.rect(780+i*285,20,285,400);c.clip();g(922+i*285,1135,590,{...basePose(),yaw:y,face:f(o)});c.restore();});
  for(const[x,P]of[[930,{...basePose(),yaw:0,face:f({smile:.4})}],[1190,{...basePose(),yaw:40,face:f({smile:.3})}],[1480,{...walk(CAST.yo,.12,'normal'),yaw:62,face:f({smile:.5})}],[1760,{...basePose(),yaw:180}]]){c.fillStyle='rgba(60,45,30,.16)';c.beginPath();c.ellipse(x,1040,80,11,0,0,7);c.fill();g(x,1037,335,P);}}

export function familia(cv){cv.width=1920;cv.height=1080;const c=cv.getContext('2d');c.fillStyle='#ece6da';c.fillRect(0,0,1920,1080);const g=(d,x,y,s,P)=>{c.save();c.translate(x,y);c.scale(s,-s);person(new Pen(c),CAST[d],P);c.restore();},f=o=>({...FACE,...o}),B=(x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore();};
  B(0,0,640,1080,()=>g('papa',320,2350,1180,{...basePose(),yaw:12,face:f({smile:.6,mw:14})}));
  [[45,{smile:.5}],[80,{smile:.4}],[180,{}],[-20,{smile:1,open:.6,eye:'happy'}]].forEach(([y,o],i)=>B(650+i*225,10,225,360,()=>g('papa',762+i*225,1010,480,{...basePose(),yaw:y,face:f(o)})));
  g('papa',800,1040,320,{...basePose(),yaw:18,face:f({smile:.6})});g('yo',1010,1040,320,{...basePose(),yaw:-14,face:f({smile:.4})});g('hermana',1240,1040,320,{...basePose(),yaw:12,face:f({smile:.9})});g('novio',1440,1040,320,{...basePose(),yaw:-16,face:f({smile:.7})});
  B(1580,400,340,680,()=>g('novio',1750,1620,640,{...basePose(),yaw:14,face:f({smile:.6})}));}
