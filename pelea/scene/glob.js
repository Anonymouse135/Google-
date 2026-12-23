import * as THREE from 'three';
// uniforms compartidos por todos los materiales: paleta, niebla, luces de los poderes y crateres
export const sunDir=new THREE.Vector3(-.62,.36,-.70).normalize();
const v3=(a=0,b=0,c=0)=>new THREE.Vector3(a,b,c),v4=(a=0,b=0,c=0,d=0)=>new THREE.Vector4(a,b,c,d);
export const NL=6;
export const G={hA:{value:v3()},hB:{value:v3()},hC:{value:v3()},hS:{value:v3()},fogK:{value:.0115},flashC:{value:v3()},
 pl:{value:Array.from({length:NL},()=>v4(0,-99,0,1))},pc:{value:Array.from({length:NL},()=>v3())},
 k1:{value:0},k2:{value:0},tw:{value:0},hot2:{value:0},rimI:{value:v3(1,1,1)},nz:{value:null},cloud:{value:v4(.5,0,0,0)},part:{value:v4(0,0,0,0)}};
const f=x=>x.toFixed(4);
export const SUNV=`vec3(${sunDir.toArray().map(f).join(',')})`;
// dos crateres: hundimiento del bloqueo (acto 4) y explosion final (acto 8)
export const CR=`uniform float k1,k2,tw;uniform sampler2D nz;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 plate(vec2 p,float s){vec2 g=floor(p/s),b=vec2(0.);float d=9.,id=0.;vec2 q=p/s-g;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 c=vec2(float(i),float(j));float a=h21(g+c+.37),e=h21(g+c+7.7);vec2 r=c+vec2(a,e)-q;float l=dot(r,r);if(l<d){d=l;b=r;id=a;}}return vec3(b*s,id);}
float cyl(vec2 p,vec2 c,float r0,float r1,float dep,float k,float s){float r=length(p-c);if(k<=0.||r>r1*1.75)return 0.;vec3 pt=plate(p,s);float w=(pt.z-.5)*s*.5;
 float in_=clamp((r1+w-r)/(r1-r0),0.,1.),rim=smoothstep(r1*.92,r1*1.08,r)*(1.-smoothstep(r1*1.15,r1*1.6,r));vec2 d=(p-c)/max(r,.01);float til=dot(pt.xy,d);
 return k*(-dep*in_+rim*(s*.16*pt.z-til*.42*step(.35,pt.z))*step(.001,rim)+(in_>.02&&in_<.98?(pt.z-.5)*s*.10-til*.10:0.));}
float crY(vec2 p){return cyl(p,vec2(-3.1,0.),.95,1.6,.34,k1,.52)+cyl(p,vec2(33.2,0.),2.4,4.6,.70,k2,.95);}
float crM(vec2 p){return max(k1*(1.-smoothstep(1.7,2.5,length(p-vec2(-3.1,0.)))),k2*(1.-smoothstep(5.2,7.2,length(p-vec2(33.2,0.)))));}
`;
export const HAZE=`uniform vec3 hA,hB,hC,hS,flashC;uniform float fogK;
vec3 haze(vec3 d){float s=max(dot(d,${SUNV}),0.),h=clamp(d.y,0.,1.);vec3 c=mix(hA,hB,smoothstep(0.,.34,h));c=mix(c,hC,smoothstep(.22,.85,h));return c+hS*(pow(s,6.)*.42+pow(s,40.)*.85+smoothstep(.9992,.9996,s)*9.)+flashC*.5;}
`;
export const PLD=`uniform vec4 pl[${NL}];uniform vec3 pc[${NL}];
`;
export const crJS=(x,z)=>{const c=(cx,cz,r0,r1,d,k)=>{const r=Math.hypot(x-cx,z-cz);return -k*d*Math.min(1,Math.max(0,(r1-r)/(r1-r0)))};return c(-3.1,0,.95,1.6,.34,G.k1.value)+c(33.2,0,2.4,4.6,.70,G.k2.value)};
// inyecta niebla, luces de poder y ajustes propios en cualquier material estandar
export function hook(m,{sq=false,frag=null,vert=null,un=null}={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,G,un||{});
  if(sq)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);diffuseColor.rgb*=tx.rgb*tx.rgb;');
  s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 for(int i=0;i<${NL};i++){if(dot(pc[i],pc[i])>0.){vec3 lp=(viewMatrix*vec4(pl[i].xyz,1.)).xyz+vViewPosition;float d2=dot(lp,lp);vec3 ld=lp/sqrt(d2);float nl=dot(normal,ld);reflectedLight.directDiffuse+=diffuseColor.rgb*pc[i]*(max(nl,0.)*.85+.15*max(0.,.6+nl))/(pl[i].w+d2);}}
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*flashC*(.45+.55*max(0.,normal.y));`);
  if(frag)s.fragmentShader=frag(s.fragmentShader);if(vert)s.vertexShader=vert(s.vertexShader)};m.customProgramCacheKey=()=>(sq?'s':'n')+(frag?frag.toString().length:'')+(vert?'v':'');return m}
export function rng(seed){let a=(seed*2654435761)>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// paleta por tiempo de pelicula
const P=[ // t, horizonte, medio, alto, brillo solar, sol(color*int), hemisferio cielo, suelo, niebla, nubes(cobertura,oscuridad), borde de los peleadores
[0,  [.62,.285,.135],[.25,.215,.36],[.075,.11,.27],[1.25,.60,.24],[6.2,3.9,2.1],[.71,.73,1.24],[.65,.39,.26],.0062,[.50,.12],[1,1,1]],
[14, [.62,.27,.125],[.26,.20,.35],[.08,.105,.26],[1.3,.60,.22],[6.2,3.7,1.9],[.71,.70,1.20],[.65,.38,.25],.0066,[.54,.18],[1,1,1]],
[22, [.66,.205,.08],[.29,.135,.235],[.095,.07,.19],[1.6,.50,.14],[6.3,3.0,1.25],[.72,.56,1.0],[.66,.31,.19],.0078,[.62,.34],[1.1,1.1,1.1]],
[29, [.56,.16,.075],[.23,.11,.20],[.075,.06,.165],[1.25,.36,.12],[5.1,2.2,1.05],[.60,.50,.98],[.52,.25,.18],.0088,[.72,.54],[1.25,1.25,1.25]],
[34.5,[.30,.17,.19],[.13,.115,.21],[.055,.06,.135],[.42,.20,.16],[2.0,1.35,1.35],[.42,.46,.92],[.28,.20,.21],.0098,[.86,.85],[1.6,1.6,1.6]],
[37, [.135,.155,.25],[.075,.09,.165],[.035,.042,.09],[.13,.13,.17],[1.25,1.35,2.0],[.36,.43,.86],[.20,.19,.24],.0105,[.92,1],[1.9,1.9,1.9]],
[51.6,[.115,.135,.235],[.065,.08,.155],[.03,.038,.085],[.12,.12,.16],[1.15,1.3,2.0],[.33,.40,.82],[.18,.18,.23],.0110,[.95,1],[2,2,2]],
[52.6,[.50,.33,.24],[.25,.25,.36],[.11,.15,.29],[.9,.52,.28],[3.4,2.5,1.7],[.60,.66,1.12],[.45,.33,.26],.0120,[.60,.45],[1.4,1.4,1.4]],
[55, [.80,.43,.19],[.36,.35,.50],[.10,.20,.46],[1.5,.92,.48],[6.6,4.7,2.9],[.82,.88,1.32],[.72,.50,.34],.0080,[.42,.0],[1,1,1]],
[60, [.80,.44,.20],[.36,.39,.58],[.09,.21,.52],[1.5,.95,.52],[6.8,5.0,3.2],[.85,.93,1.38],[.74,.53,.37],.0058,[.40,.0],[1,1,1]]];
export function palette(t){let i=0;while(i<P.length-2&&P[i+1][0]<t)i++;const a=P[i],b=P[i+1],u=sm(a[0],b[0],t),l=k=>Array.isArray(a[k])?a[k].map((x,j)=>x+(b[k][j]-x)*u):a[k]+(b[k]-a[k])*u;
 G.hA.value.set(...l(1));G.hB.value.set(...l(2));G.hC.value.set(...l(3));G.hS.value.set(...l(4));G.fogK.value=l(8);const c=l(9);G.cloud.value.set(c[0],c[1],t,0);G.rimI.value.set(...l(10));return{sun:l(5),sky:l(6),gnd:l(7)}}
