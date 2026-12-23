import {sheet,retrato,familia} from './sheet.js';
import {Engine} from './engine.js';
const SC={};
export function reg(n,m){SC[n]=m;}
import eldorado from './scenes/eldorado.js';import cabina from './scenes/cabina.js';import yul from './scenes/yul.js';
Object.assign(SC,{eldorado,cabina,yul});
const api=window.API={ready:(async()=>{for(const[n,f]of[['Patrick','PatrickHand-Regular'],['Caveat','CaveatBrush-Regular'],['Kalam','Kalam-Bold']]){const x=new FontFace(n,`url(/fonts/${f}.ttf)`);await x.load();document.fonts.add(x);}})(),
  sheet(){const c=document.createElement('canvas');sheet(c);api.out=c;},
  retrato(){const c=document.createElement('canvas');retrato(c);api.out=c;},
  familia(){const c=document.createElement('canvas');familia(c);api.out=c;},
  export(n){const s=SC[n].build();s.G.pack();return s.G.exportText();},
  audit(n,t0,t1){const A=SC[n].reparto();return Object.entries(A).map(([k,a])=>{const[r,o]=a.audit(t0,t1);return`${k.padEnd(11)} resbala ${(r*100).toFixed(2)} cm  estira ${(o*100).toFixed(2)} cm`;}).join('\n');},
  async load(n,W,H,o={}){const s=SC[n].build(),b=await fetch(`/baked/${n}.bin`);s.G.pack();api.gl=document.createElement('canvas');api.E=new Engine(api.gl,W,H,o);if(b.ok)api.E.setLM(await b.arrayBuffer());api.S=s;api.E.addGeo(s.G);s.setup(api.E);api.out=document.createElement('canvas');api.out.width=W;api.out.height=H;api.cx=api.out.getContext('2d');return[s.G.W,s.G.H,s.G.k,s.G.P.length];},
  frame(t,shot){const{E,S,cx,out}=api;S.update(E,t,shot);E.render(Math.round(t*24));cx.setTransform(1,0,0,1,0,0);cx.drawImage(api.gl,0,0);if(S.overlay)S.overlay(cx,t,out.width,out.height,shot,E);},
  async grab(type='image/png',q){const b=await new Promise(r=>api.out.toBlob(r,type,q));const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);}};
