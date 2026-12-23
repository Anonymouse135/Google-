// Cara a pincel en 2D. pt(x,y) lleva un punto de la cara (metros, x = arco) a la pantalla; s = px por metro.
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
export const tono=(h,k,t=[1,1,1])=>{const n=parseInt(h.slice(1),16);return`rgb(${[n>>16,n>>8&255,n&255].map((v,i)=>Math.round(cl(v*k*t[i],0,255))).join()})`;};
export function dibujarCara(g,c,f,cab,pt,s,ve){          // ve(x): ¿ese lado de la cara mira a cámara?
  const k=cab.w/.100, fem=!!c.pest, go=c.gordo||0, o=c.ojo||{}, T=c.tinta;
  const s1=tono(c.piel,.84,[1,.88,.85]), s2=tono(c.piel,.60,[1,.80,.78]), luz=tono(c.piel,1.09), lab=c.labios||tono(c.piel,.84,[1.03,.77,.76]);
  const ruta=p=>{g.beginPath();g.moveTo(...pt(p[0][0],p[0][1]));for(let i=1;i<p.length;i++){const q=p[i];q.length==4?g.quadraticCurveTo(...pt(q[0],q[1]),...pt(q[2],q[3])):q.length==6?g.bezierCurveTo(...pt(q[0],q[1]),...pt(q[2],q[3]),...pt(q[4],q[5])):g.lineTo(...pt(q[0],q[1]));}g.closePath();};
  const forma=(p,col)=>{ruta(p);g.fillStyle=col;g.fill();};
  const pincel=(a,b,d,w,col=T)=>{const N=12,L=[],R=[];const A=pt(...a),B=pt(...b),D=pt(...d),wp=Math.max(w*s,1.0);for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=u*u*A[0]+2*u*t*B[0]+t*t*D[0],y=u*u*A[1]+2*u*t*B[1]+t*t*D[1],dx=2*u*(B[0]-A[0])+2*t*(D[0]-B[0]),dy=2*u*(B[1]-A[1])+2*t*(D[1]-B[1]),l=Math.hypot(dx,dy)||1,h=wp*.5*(.20+.80*Math.sin(Math.PI*cl(t,.02,.98)));L.push([x-dy/l*h,y+dx/l*h]);R.push([x+dy/l*h,y-dx/l*h]);}
    g.beginPath();[...L,...R.reverse()].forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=col;g.fill();};
  const disco=(x,y,a,b,col)=>{g.beginPath();for(let i=0;i<20;i++){const q=i/20*6.2832,p=pt(x+Math.cos(q)*a,y+Math.sin(q)*b);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);}g.closePath();g.fillStyle=col;g.fill();};
  const ex=(o.sep||.0375)*k, ey=.004+(o.y||0), ew=(o.w||(fem?.0215:.0198))*k, eh=(o.h||(fem?.0172:.0138))*(o.fijo?1:1.10),re=o.recta||0, inc=o.inc||0, ab=1-cl(f.parp,0,1), fr=f.fruncir;
  const nw=(.0120+.0035*go)*(fem?.80:1)*(c.narizA||1), nl=c.narizL||0, ny=-.0350-nl, my=-.0645-nl*.95-(cab.h-.25)*.10-.001*go;
  // sombras de dibujo: una mancha por forma
  for(const q of[-1,1])if(ve(q*ex)){forma([[q*(ex-ew*.95),ey+.016],[q*ex,ey+.034,q*(ex+ew*1.05),ey+.013],[q*ex,ey+.022,q*(ex-ew*.95),ey+.016]],s1);if(go)forma([[q*.034,-.026],[q*.060,-.018,q*.070,-.036],[q*.064,-.054,q*.046,-.052],[q*.062,-.042,q*.034,-.026]],'rgba(222,104,84,.22)');}
  forma([[.0040,ny+.020],[nw*.95,ny+.010,nw*1.15,ny-.0030],[.002,ny-.0100,-nw*.70,ny-.0050],[.001,ny-.0015,nw*.20,ny+.0070],[.0040,ny+.0125,.0040,ny+.020]],s1);
  if(c.rostro=='perfecto'){forma([[.0052,.004],[.0100,ny*.5,nw*1.05,ny-.001],[.0040,ny-.004,.0034,ny+.012],[.0050,-.010,.0052,.004]],s1);forma([[.074,-.012],[.050,-.030,.046,-.062],[.060,-.046,.080,-.034]],s1);}
  disco(-.0015,ny+.0065,.0030,.0036,luz);
  if(c.ojeras)for(const q of[-1,1])if(ve(q*ex))forma([[q*(ex-ew*.8),ey-.013],[q*ex,ey-.026,q*(ex+ew*.8),ey-.012],[q*ex,ey-.018,q*(ex-ew*.8),ey-.013]],s1);
  if(c.arrugas)for(const q of[-1,1])if(ve(q*ex)){pincel([q*(ex+ew*1.25),ey+.002],[q*(ex+ew*1.5),ey+.004],[q*(ex+ew*1.7),ey+.010],.0016,s2);pincel([q*(ex+ew*1.25),ey-.004],[q*(ex+ew*1.5),ey-.006],[q*(ex+ew*1.6),ey-.011],.0016,s2);pincel([q*.004,.058],[q*.02,.061],[q*.036,.056],.0015,s2);}
  if(c.acne)for(const[x,y,r]of[[-.052,-.030,2.2],[-.040,-.042,1.7],[.055,-.036,2],[.044,-.048,1.6],[.020,.056,1.6]])if(ve(x))disco(x,y,r*.0009,r*.0009,'rgba(196,82,70,.55)');
  // ojos
  for(const q of[-1,1]){const cx=q*ex;if(!ve(cx))continue;
    const ten=cl(fr,0,1),top=eh*ab-ten*.0026*ab,bot=-eh*.60+cl(f.sonrisa,0,1)*.0028+ten*.0012,cer=ab<.12,inn=[cx-q*ew,ey-.0030-inc*.5],out=[cx+q*ew,ey+.0020+inc];
    if(!cer){ruta([inn,[cx-q*ew*.55,ey+top*1.36,cx+q*ew*.40,ey+top*1.42,out[0],out[1]],[cx+q*ew*.60,ey+bot*1.28,cx-q*ew*.40,ey+bot*1.24,inn[0],inn[1]]]);g.fillStyle='#fdfaf4';g.fill();g.save();g.clip();
      const ix=cx+cl(f.ox/34,-1.1,1.1)*.0105*k,iy=ey+.0008+f.oy/22*.0064,r=eh*(o.iris||.84);
      disco(ix,iy,r*1.02,r*1.10,T);disco(ix,iy,r*.86,r*.94,c.iris);disco(ix,iy-r*.30,r*.60,r*.46,tono(c.iris,1.7));disco(ix,iy,r*.44,r*.50,'#0c0807');disco(cx,ey+top*1.18,ew*1.25,eh*.44,'rgba(52,30,34,.40)');disco(ix-.0040,iy+.0046,.0032,.0034,'#fff');disco(ix+.0038,iy-.0044,.0015,.0016,'rgba(255,255,255,.8)');g.restore();
      pincel([cx-q*ew*.45,ey+bot*1.00],[cx+q*ew*.25,ey+bot*1.20],[cx+q*ew*.92,ey+bot*.34],.0022,s2);}
    const lw=(fem?.0068:.0058)*(o.lin||1);
    if(cer)pincel(inn,[cx,ey-eh*1.0],[out[0]+q*.002,out[1]],lw);else pincel([inn[0]-q*.0006,inn[1]],[cx-q*ew*.04,ey+top*2.05],[out[0]+q*.0034,out[1]+.0002],lw);
    if(fem){pincel([out[0]-q*.003,out[1]+.001],[out[0]+q*.004,out[1]+.002],[out[0]+q*.0085,out[1]+.0085],.0040);pincel([out[0]-q*.008,out[1]+.0055],[out[0]-q*.002,out[1]+.009],[out[0]+q*.0030,out[1]+.0135],.0028);}
    if(ab>.35)pincel([cx-q*ew*.70,ey+top+.0066],[cx,ey+top*1.62+.0082],[cx+q*ew*1.0,ey+top*.55+.0072],.0018,s2);
    // cejas
    const rz=(q>0?f.cejaL:f.cejaR),by=ey+.0290+(o.ceja||0),bi=[cx-q*(ew*.98+ten*.0040),by-.003+rz*.0088-(fr>0?fr*.0088:fr*.0092)],bm=[cx+q*ew*.20,by+.0085*(1-re)+rz*.0100-(fr>0?fr*.0022:0)+inc*.6],bo=[cx+q*ew*1.32,by-.0030+rz*.0050+(fr<0?fr*.0040:0)+inc],w=c.ceja*1.35;
    forma([[bi[0],bi[1]+w*.60],[bm[0],bm[1]+w*.80,bo[0],bo[1]],[bm[0],bm[1]-w*.55,bi[0]+q*.001,bi[1]-w*.70]],c.ccolor||c.cpelo);
  }
  if(fr>.3)for(const q of[-1,1])pincel([q*.0055,.0160],[q*.0034,.0235],[q*.0066,.0310],.0028,`rgba(70,32,24,${cl((fr-.3)*1.3,0,.85)})`);
  if(fr<-.25&&(f.cejaL+f.cejaR)>.5)pincel([-.016,.052],[0,.056],[.016,.052],.0018,s2);
  // nariz: puente sólo de un lado, base firme
  pincel([nw*.98,ny+.0060],[nw*1.42,ny-.0035],[nw*.72,ny-.0056],.0034);pincel([-nw*.98,ny+.0045],[-nw*1.32,ny-.0035],[-nw*.72,ny-.0056],.0024);pincel([-nw*.50,ny-.0060],[0,ny-.0098],[nw*.50,ny-.0060],.0032);
  // boca
  const mw=(c.bocaW||(fem?.0200:.0240))*(1+.17*f.sonrisa),op=cl(f.boca,0,1),up=f.sonrisa*.0078,hin=cl(f.labio,0,1),L=[mw,my+up],Q=[-mw,my+up],cu=my+.0016-up*.30,lo=my-.0010-op*.0230-up*.30,gl=(fem?.0068:.0050)*(c.labioG||1),gi=gl*(1+.75*hin);
  if(fem||go||c.labioG)forma([[Q[0],Q[1]],[-mw*.45,cu+gl*1.25,-.0035,cu+gl],[0,cu+gl*.72,.0035,cu+gl],[mw*.45,cu+gl*1.25,L[0],L[1]],[0,cu-.001,Q[0],Q[1]]],lab);
  forma([[Q[0]*.80,Q[1]-.0005],[0,lo-gi*2.5,L[0]*.80,L[1]-.0005],[0,lo+.002,Q[0]*.80,Q[1]-.0005]],lab);
  if(op>.07){ruta([Q,[-mw*.5,cu+.0018,0,cu+.0008],[mw*.5,cu+.0018,L[0],L[1]],[mw*.72,lo-.002,0,lo-.0024],[-mw*.72,lo-.002,Q[0],Q[1]]]);g.fillStyle='#43151a';g.fill();g.save();g.clip();if(op>.16)forma([[-mw*.85,cu+.005],[mw*.85,cu+.005],[mw*.72,cu-.0048],[0,cu-.0072,-mw*.72,cu-.0048]],'#fbf6ea');disco(0,lo-.0035,mw*.58,.0070,'#c25d62');g.restore();
    pincel(Q,[0,cu+.0034],L,.0044);pincel([Q[0]*.98,Q[1]],[0,lo*2-my-.0040],[L[0]*.98,L[1]],.0030);}
  else pincel(Q,[0,my-.0012-up*1.1],L,.0050);
  for(const e of[L,Q])pincel([e[0]*.98,e[1]+.0026],[e[0]*1.12,e[1]+.0002],[e[0]*1.06,e[1]-.0030],.0028);
  pincel([-.0085,lo-gl*2.0-.0040],[0,lo-gl*2.0-.0085],[.0085,lo-gl*2.0-.0040],.0028,s2);
  if(go){for(const q of[-1,1])if(ve(q*.03))pincel([q*(mw+.0130),my+.012],[q*(mw+.0185),my+.004],[q*(mw+.0140),my-.006],.0024,s1);pincel([-.034,my-.044],[0,my-.058],[.034,my-.044],.0042);}
  else if((f.sonrisa>.55&&!c.nino)||c.arrugas)for(const q of[-1,1])if(ve(q*.03))pincel([q*(nw+.008),ny+.002],[q*(mw+.011),ny-.010],[q*(mw+.0085),my+.004],.0021,s2);
  if(hin>0){g.globalAlpha=hin;forma([[.0050,cu+.001],[.014,cu+.0120,.0225,my+up+.001],[.014,cu-.001,.0050,cu+.001]],'#b8474a');pincel([.0125,cu+.0066],[.0145,cu+.002],[.0128,cu-.0020],.0022,'#7a1f26');
    const p=[.052*k,-.034];forma([[p[0]-.019,p[1]],[p[0]-.012,p[1]+.018,p[0]+.006,p[1]+.012],[p[0]+.020,p[1]+.004,p[0]+.013,p[1]-.010],[p[0]-.004,p[1]-.018,p[0]-.019,p[1]]],'rgba(205,72,66,.36)');for(let i=0;i<3;i++)pincel([p[0]-.009+i*.008,p[1]+.008],[p[0]-.010+i*.008,p[1]],[p[0]-.014+i*.008,p[1]-.007],.0020,'rgba(150,40,42,.7)');g.globalAlpha=1;}
  if(c.bigote)forma([[0,my+.016],[.022,my+.021,.036,my+.000],[.016,my+.007,0,my+.0070],[-.016,my+.007,-.036,my+.000],[-.022,my+.021,0,my+.016]],c.cpelo);
  if(c.lunar&&ve(ex))disco(ex+.012,ey-.027,.0026,.0026,'#3a2318');
}
