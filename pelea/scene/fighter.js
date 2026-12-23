import * as THREE from 'three';
import {G,NL,hook,crJS} from './glob.js';
export const LINE=.043, LIFT=.043;
const V=(P,i)=>new THREE.Vector3(P[i*3],P[i*3+1]+LIFT,P[i*3+2]);
// linea continua con esquinas redondeadas (trazo de tinta)
function soft(pts,cut){const o=[pts[0]];for(let i=1;i<pts.length-1;i++){const a=pts[i-1],b=pts[i],c=pts[i+1],la=a.distanceTo(b),lc=c.distanceTo(b),d=Math.min(cut,la*.45,lc*.45),p=b.clone().lerp(a,d/(la+1e-6)),q=b.clone().lerp(c,d/(lc+1e-6));
 for(let k=0;k<=5;k++){const t=k/5,u=1-t;o.push(new THREE.Vector3().addScaledVector(p,u*u).addScaledVector(b,2*u*t).addScaledVector(q,t*t))}}o.push(pts[pts.length-1]);return o}
const SD=12,RG=26;
class Tube{constructor(scene,mats){const n=RG*(SD+1);this.g=new THREE.BufferGeometry();this.p=new Float32Array(n*3);this.n=new Float32Array(n*3);const ix=[];for(let i=0;i<RG-1;i++)for(let j=0;j<SD;j++){const a=i*(SD+1)+j,b=a+SD+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const uv=new Float32Array(n*2);for(let i=0;i<RG;i++)for(let j=0;j<=SD;j++)uv.set([i/(RG-1),j/SD],(i*(SD+1)+j)*2);this.g.setAttribute('uv',new THREE.BufferAttribute(uv,2));this.g.setAttribute('position',new THREE.BufferAttribute(this.p,3));this.g.setAttribute('normal',new THREE.BufferAttribute(this.n,3));this.g.setIndex(ix);this.ms=mats.map((m,i)=>{const o=new THREE.Mesh(this.g,m);o.frustumCulled=false;o.castShadow=i==0;scene.add(o);return o})}
 set(pts,r){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+pts[i].distanceTo(pts[i-1]));const T=L[L.length-1],c=[];let k=0;for(let i=0;i<RG;i++){const s=T*i/(RG-1);while(k<L.length-2&&L[k+1]<s)k++;c.push(pts[k].clone().lerp(pts[k+1],Math.min(1,(s-L[k])/(L[k+1]-L[k]+1e-9))))}
  let N=null;for(let i=0;i<RG;i++){const t=c[Math.min(i+1,RG-1)].clone().sub(c[Math.max(i-1,0)]).normalize();if(!N)N=new THREE.Vector3(.31,.2,.93).cross(t).normalize();N.addScaledVector(t,-N.dot(t)).normalize();const b=t.clone().cross(N);
   for(let j=0;j<=SD;j++){const a=j/SD*6.283185,x=Math.cos(a),y=Math.sin(a),q=(i*(SD+1)+j)*3;for(const[m,d]of[[0,'x'],[1,'y'],[2,'z']]){const nn=N[d]*x+b[d]*y;this.n[q+m]=nn;this.p[q+m]=c[i][d]+nn*r}}}
  this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}}
// tinta + filo de luz; mode 1: grietas de brasa, mode 2: lineas de rayo
export function inkMaterials(color,mode=0){const col=new THREE.Color(color),en={value:0};
 const ink=new THREE.ShaderMaterial({uniforms:{...G,c:{value:col},en},vertexShader:'varying vec3 n,w;varying vec2 v;void main(){v=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 n,w;varying vec2 v;uniform vec3 c,hS,flashC,rimI;uniform float en,tw;uniform sampler2D nz;uniform vec4 pl[${NL}];uniform vec3 pc[${NL}];void main(){vec3 N=normalize(n),E=normalize(cameraPosition-w);float f=1.-max(dot(N,E),0.),L=max(dot(N,normalize(vec3(-.62,.36,-.70))),0.);
   vec3 k=vec3(.0045,.004,.0055)+vec3(.010,.009,.016)*(.5+.5*N.y);
   k+=hS*vec3(.80,1.03,1.33)*pow(f,3.)*L*.85;k+=c*pow(f,3.2)*.42*rimI;k+=flashC*pow(f,2.)*(.15+.6*max(N.y,0.));
   for(int i=0;i<${NL};i++){vec3 l=pl[i].xyz-w;float d2=dot(l,l);k+=pc[i]*pow(f,2.2)*max(dot(N,l/sqrt(d2))*.7+.3,0.)*.22/(pl[i].w+d2);}
   ${mode==1?`if(en>.02){vec2 q=vec2(v.x*3.1,v.y*.55);float a=texture2D(nz,q*.55+3.).g,b=texture2D(nz,q*.9+7.).b;float r=1.-abs(a-.5)*(15.-5.*en);r=max(r,.8*(1.-abs(b-.5)*17.));float up=smoothstep(.0,.35,v.x)*smoothstep(1.02-en*1.05,1.10-en*.75,v.x+.12);k+=vec3(6.5,1.75,.20)*smoothstep(.05,.9,r)*up*en*(.85+.25*sin(tw*9.+v.x*8.));}`:''}
   ${mode==2?`if(en>.02){float d=abs(fract(v.y*2.+.18*sin(v.x*17.+1.)+texture2D(nz,vec2(v.x*.8,v.y*.2)).g*.4)-.5);float l=smoothstep(.13,.02,d);float p=fract(v.x*1.6-tw*3.2);k+=vec3(.55,2.3,5.2)*l*en*(.45+1.8*exp(-p*5.))*smoothstep(0.,.2,v.x);}`:''}
   gl_FragColor=vec4(k,1.);}`});
 const rim=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{...G,c:{value:col},en},vertexShader:'void main(){vec4 p=modelMatrix*vec4(position,1.);vec4 v=viewMatrix*p;vec3 n=normalize(mat3(viewMatrix)*mat3(modelMatrix)*normal);v.xyz+=n*(.0016*-v.z);gl_Position=projectionMatrix*v;vec4 b=projectionMatrix*vec4(v.xy,v.z-.055,1.);gl_Position.z=b.z/b.w*gl_Position.w;}',fragmentShader:'uniform vec3 c,rimI;uniform float en;void main(){gl_FragColor=vec4((c*.85+.03)*rimI*(1.+1.2*en),1.);}'});
 const r=[ink,rim];r.en=en;return r}
export class Fighter{constructor(scene,color,id,sun){this.id=id;this.mats=inkMaterials(color);this.hot=inkMaterials(color,id=='B'?1:2);this.t=[];for(let i=0;i<5;i++)this.t.push(new Tube(scene,(id=='B'?(i==1||i==2):i>0)?this.hot:this.mats));const sp=new THREE.SphereGeometry(1,28,20);this.s=[];
  const add=(r)=>{const g=this.mats.map((m,i)=>{const o=new THREE.Mesh(sp,m);o.castShadow=i==0;o.scale.setScalar(r);o.frustumCulled=false;scene.add(o);return o});this.s.push(g);return g};
  this.head=add(.125);this.f=[add(.062),add(.062)];this.toe=[add(LINE),add(LINE)];
  const cl=hook(new THREE.MeshStandardMaterial({color,roughness:.85,side:THREE.DoubleSide,emissive:color,emissiveIntensity:.12}));
  this.band=new THREE.Mesh(id=='V'?new THREE.CylinderGeometry(.129,.127,.036,40,1,true):new THREE.TorusGeometry(.062,.030,12,28),cl);this.band.castShadow=true;this.band.frustumCulled=false;scene.add(this.band);this.pivot=new THREE.Vector3}
 update(P,cam,fw,en=0){this.hot.en.value=en;const p=i=>V(P,i);
  this.t[0].set(soft([p(0),p(10),p(11),p(13),p(14)],.09),LINE);
  const neck=p(11).lerp(p(13),.45);
  this.t[1].set(soft([neck,p(16),p(17),p(18)],.055),LINE);this.t[2].set(soft([neck,p(20),p(21),p(22)],.055),LINE);
  this.t[3].set(soft([p(0),p(1),p(2),p(3),p(4)],.055),LINE);this.t[4].set(soft([p(0),p(5),p(6),p(7),p(8)],.055),LINE);
  const put=(g,v)=>g.forEach(o=>o.position.copy(v));put(this.head,p(14));put(this.f[0],p(18));put(this.f[1],p(22));put(this.toe[0],p(4));put(this.toe[1],p(8));
  const ax=p(14).sub(p(12)).normalize(),f=new THREE.Vector3(...fw);
  if(this.id=='V'){this.band.position.copy(p(14)).addScaledVector(ax,.028);const a=ax.clone().addScaledVector(f,-.22).normalize();this.band.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),a)}
  else{this.band.position.copy(p(12)).lerp(p(13),.42).addScaledVector(ax,.01);this.band.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ax.clone().addScaledVector(f,.25).normalize())}}}
export class Ribbon{constructor(scene,color,w0,w1){this.w0=w0;this.w1=w1;this.R=44;const n=this.R*2;this.g=new THREE.BufferGeometry();this.p=new Float32Array(n*3);this.n=new Float32Array(n*3);const ix=[];for(let i=0;i<this.R-1;i++)ix.push(i*2,i*2+2,i*2+1,i*2+2,i*2+3,i*2+1);
  this.g.setAttribute('position',new THREE.BufferAttribute(this.p,3));this.g.setAttribute('normal',new THREE.BufferAttribute(this.n,3));this.g.setIndex(ix);
  const m=new THREE.Mesh(this.g,hook(new THREE.MeshStandardMaterial({color,roughness:.8,side:THREE.DoubleSide,emissive:color,emissiveIntensity:.18})));m.castShadow=true;m.frustumCulled=false;scene.add(m)}
 update(a,cam){const pts=[];for(let i=0;i<a.length/3;i++)pts.push(new THREE.Vector3(a[i*3],a[i*3+1]+LIFT,a[i*3+2]));const c=new THREE.CatmullRomCurve3(pts),E=new THREE.Vector3;let S0=null;
  for(let i=0;i<this.R;i++){const t=i/(this.R-1),q=c.getPoint(t),T=c.getTangent(t);E.copy(cam.position).sub(q).normalize();const s=T.clone().cross(E);if(s.lengthSq()<.02&&S0)s.copy(S0);s.normalize();if(S0){if(s.dot(S0)<0)s.negate();s.lerp(S0,.6).normalize()}S0=s.clone();
   const w=(this.w0+(this.w1-this.w0)*t)*.5*(i==this.R-1?.6:1),N=T.clone().cross(s).normalize().addScaledVector(E,.4).normalize();for(const[k,d]of[[0,-1],[1,1]]){const o=(i*2+k)*3;this.p[o]=q.x+s.x*w*d;this.p[o+1]=Math.max(.012+crJS(q.x,q.z),q.y+s.y*w*d);this.p[o+2]=q.z+s.z*w*d;this.n[o]=N.x;this.n[o+1]=N.y;this.n[o+2]=N.z}}
  this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}}
