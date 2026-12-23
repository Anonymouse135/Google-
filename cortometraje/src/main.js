import {sheet,retrato,familia} from './sheet.js';
import {Engine} from './engine.js';
const SC={};
export function reg(n,m){SC[n]=m;}
import eldorado from './scenes/eldorado.js';import cabina from './scenes/cabina.js';import yul from './scenes/yul.js';import salidas from './scenes/salidas.js';
import hayuelos from './scenes/hayuelos.js';import calle26 from './scenes/calle26.js';import migracion from './scenes/migracion.js';import tiendas from './scenes/tiendas.js';import pista from './scenes/pista.js';import montreal from './scenes/montreal.js';import llegadas from './scenes/llegadas.js';import nieve from './scenes/nieve.js';import {FILM} from './film.js';
Object.assign(SC,{eldorado,cabina,yul,salidas,hayuelos,calle26,migracion,tiendas,pista,montreal,llegadas,nieve});
const api=window.API={ready:(async()=>{for(const[n,f]of[['Patrick','PatrickHand-Regular'],['Caveat','CaveatBrush-Regular'],['Kalam','Kalam-Bold']]){const x=new FontFace(n,`url(/fonts/${f}.ttf)`);await x.load();document.fonts.add(x);}})(),
  sheet(){const c=document.createElement('canvas');sheet(c);api.out=c;},
  retrato(){const c=document.createElement('canvas');retrato(c);api.out=c;},
  familia(){const c=document.createElement('canvas');familia(c);api.out=c;},
  export(n){const s=SC[n].build();s.G.pack();return s.G.exportText();},
  film(){return FILM;},
  audit(n,t0,t1,sh){const A=SC[n].reparto(sh||'a');return Object.entries(A).map(([k,a])=>{const[r,o]=a.audit(t0,t1);return`${k.padEnd(11)} resbala ${(r*100).toFixed(2)} cm  estira ${(o*100).toFixed(2)} cm`;}).join('\n');},
  // ninguna actuación se repite: compara manos, tronco, cabeza y cadera de todos contra todos en todos los planos
  unicos(){const V=[],vis=new Set();for(const s of FILM){const k0=s.esc+'|'+s.pl;if(vis.has(k0))continue;vis.add(k0);const A=SC[s.esc].reparto(s.pl);for(const k in A){const a=A[k];if(!a.pose||V.some(v=>v.a===a))continue;const v=[];for(let i=0;i<14;i++){const P=a.pose(.1+i*.25),h=q=>(P[q]&&P[q].t)||[0,-.5,0];v.push(...h('aL').map(x=>x*4),...h('aR').map(x=>x*4),P.lean/12,P.tilt/12,P.nod/14,P.head/30,P.hipU*8,P.shrug*20,(P.face?.smile||0)*.5,(P.face?.open||0));}V.push({n:k0+'|'+k,seed:a.o.seed,a,v});}}
    const R=[];for(let i=0;i<V.length;i++)for(let j=0;j<i;j++){if(V[i].seed===V[j].seed&&V[i].n.split('|')[0]===V[j].n.split('|')[0])continue;/* la misma toma vista desde otro ángulo */let d=0;for(let k=0;k<V[i].v.length;k++)d+=(V[i].v[k]-V[j].v[k])**2;R.push([Math.sqrt(d/V[i].v.length),V[i].n,V[j].n]);}R.sort((a,b)=>a[0]-b[0]);return{n:V.length,min:R.slice(0,8)};},
  sonido(n,sh){const A=SC[n].reparto(sh||'a'),r={};for(const k in A){const a=A[k],p=[];for(let t=a.T0;t<a.T1;t+=.05)p.push([+t.toFixed(2),...a.pos(t).map(v=>+v.toFixed(3)),+a.at(a.V,t).toFixed(3)]);r[k]={pasos:a.pasos(),tray:p,suela:a.def.shoe||'',alto:a.def.leg||.8,maleta:!!a.o.bag,sentado:!!a.o.sit};}if(A.perro){const a=A.perro,p=[];for(let t=a.T0;t<a.T1;t+=.05)p.push([+t.toFixed(2),...a.pos(t).map(v=>+v.toFixed(3)),+a.at(a.V,t).toFixed(3)]);r.perro={pasos:a.pasos(),tray:p,perro:1};}return JSON.stringify(r);},
  async load(n,W,H,o={}){const s=SC[n].build(),b=await fetch(`/baked/${n}.bin`);s.G.pack();api.gl=document.createElement('canvas');api.E=new Engine(api.gl,W,H,o);if(b.ok)api.E.setLM(await b.arrayBuffer());api.S=s;api.E.addGeo(s.G);s.setup(api.E);api.out=document.createElement('canvas');api.out.width=W;api.out.height=H;api.cx=api.out.getContext('2d');return[s.G.W,s.G.H,s.G.k,s.G.P.length];},
  frame(t,shot,fade=1){const{E,S,cx,out}=api;E.mFin.uniforms.fade.value=fade;S.update(E,t,shot);E.render(Math.round(t*60));cx.setTransform(1,0,0,1,0,0);cx.drawImage(api.gl,0,0);if(S.overlay)S.overlay(cx,t,out.width,out.height,shot,E);},
  async grab(type='image/png',q){const b=await new Promise(r=>api.out.toBlob(r,type,q));const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);}};
