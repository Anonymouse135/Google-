// Texturas procedurales (sin fotos)
import * as THREE from 'three';
export function rng(s){let a=s>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export function noise(N,cells,seed,oct=4,ax=1){const o=new Float32Array(N*N);let amp=1,tot=0;for(let k=0;k<oct;k++){const cx=Math.max(1,cells<<k),cy=Math.max(1,Math.round(cx*ax)),r=rng(seed+k*101),g=new Float32Array(cx*cy);for(let i=0;i<g.length;i++)g[i]=r();
    for(let y=0;y<N;y++){const fy=y/N*cy,j=fy|0;let b=fy-j;b=b*b*(3-2*b);for(let x=0;x<N;x++){const fx=x/N*cx,i=fx|0;let a=fx-i;a=a*a*(3-2*a);const G=(p,q)=>g[(q%cy)*cx+p%cx];o[y*N+x]+=amp*((G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b);}}tot+=amp;amp*=.5;}
  for(let i=0;i<o.length;i++)o[i]/=tot;return o;}
export function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;}
export function tex(c,o={}){const t=c instanceof HTMLCanvasElement?new THREE.CanvasTexture(c):new THREE.DataTexture(c.d,c.w,c.h,THREE.RGBAFormat);t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=o.an??4;t.flipY=o.flip??true;t.needsUpdate=true;return t;}
const L=x=>Math.pow(x,2.2);
// canvas sRGB -> textura lineal con rugosidad en alfa (0.5 = sin cambio)
export function lin(c,rough=.5,o={}){const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data,d=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((h-1-y)*w+x)*4;for(let k=0;k<3;k++)d[j+k]=L(s[i+k]/255)*255+.5;d[j+3]=o.alpha?s[i+3]:255*(typeof rough==='function'?rough(x,y,s,i):rough);}return tex({d,w,h},{...o,flip:false});}
export function field(N,f){const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=f(x,y,y*N+x);for(let k=0;k<4;k++)d[(y*N+x)*4+k]=Math.max(0,Math.min(255,c[k]*255));}return tex({d,w:N,h:N},{flip:false});}
export function normal(N,hf,s=2){const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=(X,Y)=>hf[((Y+N)%N)*N+(X+N)%N];const dx=(g(x-1,y)-g(x+1,y))*s,dy=(g(x,y-1)-g(x,y+1))*s,l=1/Math.hypot(dx,dy,1),i=(y*N+x)*4;d[i]=(dx*l*.5+.5)*255;d[i+1]=(dy*l*.5+.5)*255;d[i+2]=(l*.5+.5)*255;d[i+3]=255;}return tex({d,w:N,h:N},{flip:false});}
export function grain(seed,lo,hi,cells=6,oct=6,ax=1,ro=.25){const N=512,n=noise(N,cells,seed,oct,ax),m=noise(N,3,seed+9,4);return field(N,(x,y,i)=>{const v=lo+(hi-lo)*n[i];return[v,v,v,.5+(m[i]-.5)*ro*2];});}
// piso de baldosas pulidas: t baldosas por lado
export function tiles(seed,t=4,o={}){const N=1024,a=noise(N,10,seed,6),b=noise(N,60,seed+3,3),s=noise(N,3,seed+7,5),r=rng(seed+5),tv=[...Array(t*t)].map(()=>r()),g=o.g??2.2,v0=o.v??.10;
  const map=field(N,(x,y,i)=>{const q=N/t,ix=x/q|0,iy=y/q|0,dx=Math.min(x%q,q-x%q),dy=Math.min(y%q,q-y%q),gr=Math.min(dx,dy)<g?1:0;let v=1-v0+(tv[iy*t+ix]-.5)*v0+(a[i]-.5)*(o.a??.16)+(b[i]-.5)*(o.b??.10);if(gr)v*=o.gk??.72;return[v,v,v,gr?.95:.34+(s[i]-.4)*.75];});
  const h=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=N/t,ix=x/q|0,iy=y/q|0,dx=Math.min(x%q,q-x%q),dy=Math.min(y%q,q-y%q);const e=Math.min(1,Math.min(dx,dy)/4);h[y*N+x]=e*.12+s[y*N+x]*.35+((tv[iy*t+ix]-.5)*(x%q)/q+(tv[(iy*3+ix*7)%(t*t)]-.5)*(y%q)/q)*.55;}
  return{map,nrm:normal(N,h,1.2)};}
export function brick(seed,c1=[.62,.27,.16]){const N=1024,a=noise(N,24,seed,5),r=rng(seed),R=24,C=10,v=[...Array(R*C)].map(()=>r()),h=new Float32Array(N*N);const map=field(N,(x,y,i)=>{const ry=y/N*R,j=ry|0,rx=x/N*C+(j%2)*.5,k=(rx|0)%C,fx=rx%1,fy=ry%1,m=fx<.035||fy<.11;h[i]=m?0:.5+a[i]*.3;const q=.72+v[j*C+k]*.42+(a[i]-.5)*.5;return m?[.42*(.7+a[i]*.5),.38*(.7+a[i]*.5),.34*(.7+a[i]*.5),.6]:[c1[0]*q,c1[1]*q,c1[2]*q*.95,.5];});return{map,nrm:normal(N,h,1.6)};}
