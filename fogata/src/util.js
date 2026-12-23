export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const E={lin:x=>x,io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out:x=>1-Math.pow(1-x,3),in:x=>x*x*x,
 back:x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),
 el:x=>x<=0?0:x>=1?1:Math.pow(2,-9*x)*Math.sin((x*9-.75)*2.0944)+1,hold:x=>x>=1?1:0,
 bnc:x=>{const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375}};
// pistas de keyframes: [[t,valor,'ease de llegada'],...]
export function K(t,k){ if(t<=k[0][0])return k[0][1];
  for(let i=1;i<k.length;i++) if(t<k[i][0]){const a=k[i-1],b=k[i],u=E[b[2]||'io']((t-a[0])/(b[0]-a[0]));
    return Array.isArray(a[1])?a[1].map((v,j)=>lerp(v,b[1][j],u)):lerp(a[1],b[1],u)}
  return k[k.length-1][1];}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function vnoise(x,y,p=0){let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
  const m=p?(a=>((a%p)+p)%p):(a=>a);
  return lerp(lerp(h2(m(i),m(j)),h2(m(i+1),m(j)),u),lerp(h2(m(i),m(j+1)),h2(m(i+1),m(j+1)),u),v)}
export function fbm(x,y,o=4,p=0){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vnoise(x,y,p);n+=a;x*=2;y*=2;p*=2;a*=.5}return s/n}
export const n1=(t,s=0)=>vnoise(t,s*17.3+.5)*2-1;
export const BEAT=60/112;
