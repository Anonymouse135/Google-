// Cara dibujada a tinta sobre lienzo 2D; se proyecta sobre la cabeza. Actuación sutil, nada de muecas.
export const AZ=1.95, CW=1280, CH=880;          // el lienzo cubre ±AZ rad de azimut
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
export function dibujarCara(g,c,f,cab){          // f: canales de actuación
  const R=(cab.w+cab.d)/2, S=CW/(2*AZ*R), Y0=CH*.47, X=x=>CW/2+x*S, Y=y=>Y0-y*S, k=cab.w/.089;
  g.setTransform(1,0,0,1,0,0); g.fillStyle=c.piel; g.fillRect(0,0,CW,CH); g.lineCap='round'; g.lineJoin='round';
  const linea=(p,w,col=c.tinta)=>{g.strokeStyle=col;g.lineWidth=w*S;g.beginPath();g.moveTo(X(p[0][0]),Y(p[0][1]));
    if(p.length==3)g.quadraticCurveTo(X(p[1][0]),Y(p[1][1]),X(p[2][0]),Y(p[2][1]));else for(let i=1;i<p.length;i++)g.lineTo(X(p[i][0]),Y(p[i][1]));g.stroke();};
  const mancha=()=>{};   // 2D plano: sin degradados ni volumen
  // sombra suave bajo cejas, nariz y labio: le da volumen sin dejar de ser dibujo
  for(const s of[-1,1]){mancha(s*.034*k,.012,.026,'120,84,70',.20);mancha(s*.050*k,-.030,.034,'214,120,98',c.guapo?.10:.17);}
  mancha(.0,-.036,.018,'120,84,70',.14); mancha(0,-.078,.030,'120,84,70',.12);
  if(c.ojeras)for(const s of[-1,1])linea([[s*.022*k,-.013],[s*.034*k,-.020],[s*.046*k,-.013]],.0014,'rgba(110,80,90,.55)');
  if(c.guapo)for(const s of[-1,1]){g.strokeStyle='rgba(90,60,50,.26)';linea([[s*.066,-.022],[s*.052,-.044],[s*.038,-.056]],.0020,'rgba(90,60,50,.22)');}
  if(c.acne){const A=[[-.052,-.022,3],[-.044,-.032,2.4],[-.061,-.034,2.8],[-.049,-.043,2],[.055,-.030,3],[.047,-.040,2.5],[.063,-.021,2.2],[.058,-.045,2.1],[-.012,.051,2.4],[.016,.056,2],[.030,.048,2.2],[.012,-.071,2.3],[-.020,-.068,1.9]];
    for(const[x,y,r]of A){mancha(x,y,.0048,'205,90,80',.55);g.fillStyle='rgba(190,72,66,.75)';g.beginPath();g.arc(X(x),Y(y),r*.0006*S,0,7);g.fill();}}
  if(c.pecas)for(let i=0;i<14;i++){const s=i%2?1:-1;g.fillStyle='rgba(150,95,60,.5)';g.beginPath();g.arc(X(s*(.026+.0045*(i%7)+.002*((i*7)%3))),Y(-.018-.004*((i*5)%4)),.0011*S,0,7);g.fill();}
  // ojos
  const ex=.0390*k, eh=c.pest?.0140:.0126, ew=c.pest?.0190:.0182; let ab=1-cl(f.parp,0,1);
  for(const s of[-1,1]){                          // s=+1 izquierda del personaje
    const cx=s*ex, tens=cl(f.fruncir,0,1)*.0022, top=eh*(1.04*ab)-tens*ab, bot=-eh*.56-cl(f.sonrisa,0,1)*-.0016, yl=ab<.06?-eh*.30:top;
    const ojo=()=>{g.beginPath();g.moveTo(X(cx-s*ew),Y(-.0012));g.bezierCurveTo(X(cx-s*ew*.55),Y(yl*1.28),X(cx+s*ew*.45),Y(yl*1.36),X(cx+s*ew),Y(.0012));g.bezierCurveTo(X(cx+s*ew*.5),Y(bot*1.25),X(cx-s*ew*.5),Y(bot*1.25),X(cx-s*ew),Y(-.0012));};
    if(ab>=.06){ojo();g.save();g.clip();g.fillStyle='#fffdf8';g.fillRect(X(cx-.03),Y(.03),.06*S,.06*S);
      const ix=cx+f.ox/34*.0100, iy=.0008+f.oy/22*.0062;
      g.fillStyle=c.iris;g.beginPath();g.arc(X(ix),Y(iy),.0092*S,0,7);g.fill();
      g.fillStyle='#0d0a09';g.beginPath();g.arc(X(ix),Y(iy),.0056*S,0,7);g.fill();
      g.restore();}
    // párpado de arriba: la línea que manda
    g.strokeStyle=c.tinta;g.lineWidth=(c.pest?.0046:.0040)*S;g.beginPath();g.moveTo(X(cx-s*ew),Y(-.0012));
    if(ab<.06)g.quadraticCurveTo(X(cx),Y(-eh*.85),X(cx+s*ew),Y(.0008));else g.bezierCurveTo(X(cx-s*ew*.55),Y(yl*1.28),X(cx+s*ew*.45),Y(yl*1.36),X(cx+s*ew),Y(.0012));g.stroke();
    if(c.pest)linea([[cx+s*ew*.98,.001],[cx+s*ew*1.28,.0052]],.0024);
    linea([[cx-s*ew*.45,bot*1.02],[cx+s*ew*.25,bot*1.16],[cx+s*ew*.80,bot*.55]],.0011,'rgba(21,17,15,.55)');
    if(ab>.3)linea([[cx-s*ew*.7,yl*1.0+.0052],[cx,yl*1.05+.0068],[cx+s*ew*.85,yl*.5+.0062]],.0010,'rgba(21,17,15,.38)');
    // cejas
    const rz=(s>0?f.cejaL:f.cejaR), fr=f.fruncir, bi=[cx-s*(.0185+cl(fr,0,1)*.0030),.0215+rz*.0070+.0055-(fr>0?fr*.0062:fr*.0068)], bm=[cx+s*.002,.0285+rz*.0090+.0060-(fr>0?fr*.0020:0)], bo=[cx+s*.0215,.0212+rz*.0055+.0050+(fr<0?fr*.0030:0)];
    const w=c.ceja;g.fillStyle=c.pelo=='cola'?'#5d3a1c':c.cpelo;g.beginPath();g.moveTo(X(bi[0]),Y(bi[1]+w*.5));g.quadraticCurveTo(X(bm[0]),Y(bm[1]+w*.62),X(bo[0]),Y(bo[1]));g.quadraticCurveTo(X(bm[0]),Y(bm[1]-w*.45),X(bi[0]),Y(bi[1]-w*.5));g.closePath();g.fill();
  }
  if(f.fruncir>.35)for(const s of[-1,1])linea([[s*.0045,.0165],[s*.0036,.0215],[s*.0050,.0265]],.0012,`rgba(21,17,15,${(f.fruncir-.35)*.8})`);
  // nariz
  linea([[.0065,-.0255],[.0010,-.0315],[-.0055,-.0268]],.0030); linea([[.0080,-.0215],[.0108,-.0262],[.0074,-.0285]],.0016,'rgba(21,17,15,.75)');
  // boca
  const my=-.0540-(cab.h-.23)*.10, mw=(c.pest?.0190:.0215)*(1+.16*f.sonrisa), op=cl(f.boca,0,1), up=f.sonrisa*.0068, hin=cl(f.labio,0,1);
  const L=[mw*1.0,my+up], Rr=[-mw*1.0,my+up], cu=my+.0010+op*.0012-up*.25, lo=my-.0012-op*.0150-up*.35;
  if(op>.16){g.beginPath();g.moveTo(X(Rr[0]),Y(Rr[1]));g.quadraticCurveTo(X(0),Y(cu+.0026),X(L[0]),Y(L[1]));g.bezierCurveTo(X(mw*.62),Y(lo-.0012),X(-mw*.62),Y(lo-.0012),X(Rr[0]),Y(Rr[1]));g.closePath();
    g.fillStyle='#3a1416';g.fill();g.save();g.clip();if(op>.22){g.fillStyle='#f7f2e8';g.fillRect(X(-mw*.8),Y(cu+.003),mw*1.6*S,(.0045)*S);}g.fillStyle='#a8504e';g.beginPath();g.ellipse(X(0),Y(lo-.002),mw*.62*S,.0052*S,0,0,7);g.fill();g.restore();g.strokeStyle=c.tinta;g.lineWidth=.0022*S;g.stroke();}
  else linea([Rr,[0,my-.0010-up*.95],L],.0036);
  for(const e of[L,Rr])linea([[e[0],e[1]+.0014],[e[0]*1.07,e[1]-.0002]],.0021);
  linea([[-.0068,lo-.0082],[0,lo-.0098],[.0068,lo-.0082]],.0012,'rgba(21,17,15,.42)');
  if(c.pest&&op<=.16)linea([[-mw*.5,my-.0052],[0,my-.0076],[mw*.5,my-.0052]],.0022,'rgba(176,84,84,.55)');
  if(hin>0){mancha(.012,my,.016,'186,58,58',.55*hin);g.strokeStyle=`rgba(150,40,44,${.8*hin})`;linea([[.0045,my+.0042],[.0125,my+.0078],[.0185,my+.0022]],.0030,`rgba(168,62,62,${.75*hin})`);g.fillStyle=`rgba(200,96,88,${.30*hin})`;g.beginPath();g.ellipse(X(.050),Y(-.030),.0165*S,.0115*S,-.25,0,7);g.fill();}
  if(c.bigote){g.fillStyle=c.cpelo;g.beginPath();g.moveTo(X(-.030),Y(my+.004));g.quadraticCurveTo(X(0),Y(my+.026),X(.030),Y(my+.004));g.quadraticCurveTo(X(0),Y(my+.013),X(-.030),Y(my+.004));g.fill();}
  if(c.lunar){g.fillStyle='#3a2318';g.beginPath();g.arc(X(ex+.0105),Y(-.0225),.00245*S,0,7);g.fill();}   // lunar bajo el ojo izquierdo
}
