// Pone a los personajes 2D dentro del mundo 3D: luz del fuego, contraluz de luna, sombras y profundidad.
import * as THREE from 'three';
import {K,ss,lerp,clamp,rng,E} from './util.js';
import {MOON,WATER} from './world.js';
import * as N from './nico.js';import * as F from './friends.js';import {fire2d} from './draw.js';
const L={fp:{value:new THREE.Vector3(0,.62,0)},fi:{value:1},amb:{value:new THREE.Color(.13,.165,.25)},mn:{value:new THREE.Color(.30,.40,.62)},M:{value:MOON.clone()},ex:{value:new THREE.Vector4(0,0,0,0)}};
const LIT=`uniform vec3 fp,amb,mn,M;uniform float fi;uniform vec4 ex;
 vec3 lit(vec3 c,vec3 w,vec3 n,float edge){vec3 l=fp-w;float d=dot(l,l);l/=sqrt(d);float df=clamp((dot(n,l)+.38)/1.38,0.,1.);float at=8.2*fi/(d+2.0);
  vec3 r=c*(amb+vec3(1.,.66,.40)*at*(.30+df*.80)+mn*(.18+.5*clamp((dot(n,M)+.5)/1.5,0.,1.)));
  if(ex.w>0.){vec3 q=ex.xyz-w;float e=dot(q,q);r+=c*vec3(1.,.55,.22)*ex.w*fi/(e*3.+.25)*clamp((dot(n,normalize(q))+.5)/1.5,0.,1.);}
  r+=edge*(vec3(1.,.50,.18)*at*pow(max(dot(n,l),0.),1.5)*.85+mn*pow(max(dot(n,M),0.),1.5)*1.7)*(.25+c);return r;}`;
const lu=()=>({fp:L.fp,fi:L.fi,amb:L.amb,mn:L.mn,M:L.M,ex:L.ex});
class Actor{
  constructor(sc,W,H,draw,o={}){Object.assign(this,{W,H,draw,o});this.cv=document.createElement('canvas');this.g=this.cv.getContext('2d');this.g0=.14;this.ppm=0;const geo=new THREE.PlaneGeometry(W,H);geo.translate(0,H/2-this.g0,0);
    this.mat=o.glow?new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(3.4,3.0,2.6)}):new THREE.ShaderMaterial({transparent:true,side:2,depthWrite:true,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...lu(),map:{value:null},px:{value:new THREE.Vector2()},lod:{value:4},op:{value:1}},
      vertexShader:`varying vec2 u;varying vec3 w,R,U,F;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;R=normalize(modelMatrix[0].xyz);U=normalize(modelMatrix[1].xyz);F=normalize(modelMatrix[2].xyz);gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader:LIT+`uniform sampler2D map;uniform vec2 px;uniform float lod;varying vec2 u;varying vec3 w,R,U,F;float A(vec2 q){return textureLod(map,q,lod).a;}
       void main(){vec4 c=texture2D(map,u);if(c.a<.25)discard;vec3 k=c.rgb/c.a;vec2 g=vec2(A(u+vec2(px.x,0.))-A(u-vec2(px.x,0.)),A(u+vec2(0.,px.y))-A(u-vec2(0.,px.y)));float a=A(u);vec3 n=normalize(-g.x*R*1.7-g.y*U*1.7+F*.62);float e=1.-smoothstep(.50,.93,a);gl_FragColor=vec4(lit(k,w,n,e)*c.a,c.a);}`});
    this.m=new THREE.Mesh(geo,this.mat);this.m.frustumCulled=false;sc.add(this.m);
    if(!o.glow&&!o.noShadow){this.sm=new THREE.MeshBasicMaterial({alphaTest:.5,side:2,colorWrite:false,depthWrite:false});this.s=new THREE.Mesh(geo,this.sm);this.s.castShadow=true;this.s.frustumCulled=false;this.s.renderOrder=-5;sc.add(this.s);
      this.b=new THREE.Mesh(blobG,new THREE.MeshBasicMaterial({map:blobT(),transparent:true,depthWrite:false,color:0,opacity:.55}));this.b.renderOrder=1;sc.add(this.b)}}
  size(p){p=Math.min(p,3000/Math.max(this.W,this.H));if(Math.abs(p-this.ppm)/Math.max(p,1)<.12)return;this.ppm=p;this.cv.width=Math.round(this.W*p);this.cv.height=Math.round(this.H*p);this.tex?.dispose();const t=this.tex=new THREE.CanvasTexture(this.cv);t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.anisotropy=4;t.minFilter=THREE.LinearMipmapLinearFilter;
    if(this.o.glow)this.mat.map=t;else{this.mat.uniforms.map.value=t;this.mat.uniforms.px.value.set(.030/this.W,.030/this.H);this.mat.uniforms.lod.value=Math.log2(p*.036)}this.mat.needsUpdate=true;if(this.sm){this.sm.map=t;this.sm.needsUpdate=true}}
  show(v){this.m.visible=v;if(this.s)this.s.visible=v;if(this.b)this.b.visible=v&&!this.o.noBlob}
  put(x,y,z,t,cam,h,arg,blob=1){this.show(true);const d=Math.hypot(cam.position.x-x,cam.position.z-z);if(this._sh!==arg?.shot){this._sh=arg?.shot;this.size(h/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(d-(arg.near||.6),1))*1.25)}
    const g=this.g,k=this.ppm/100;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.cv.width,this.cv.height);g.setTransform(k,0,0,-k,this.cv.width/2,this.cv.height-this.g0*this.ppm);this.draw(g,t,arg);this.tex.needsUpdate=true;
    this.m.position.set(x,y,z);this.yaw=Math.atan2(cam.position.x-x,cam.position.z-z)*.8;this.m.rotation.y=this.yaw;this.m.renderOrder=20-d*.5;
    if(this.s){this.s.position.set(x,y,z);const l=arg.moon;this.s.rotation.y=l?Math.atan2(-.42,-.55):Math.atan2(-x,-z)}if(this.b){this.b.position.set(x,.012,z+.03);const s=(arg.bw||.8)*blob;this.b.scale.set(s,1,s*.42);this.b.material.opacity=.55*(arg.bo??1)}}
  world(p){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),q=this.m.position;return new THREE.Vector3(q.x+p[0]/100*c,q.y+p[1]/100,q.z-p[0]/100*s)}
}
const blobG=new THREE.PlaneGeometry(1,1);blobG.rotateX(-Math.PI/2);let _b;const blobT=()=>{if(_b)return _b;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return _b=new THREE.CanvasTexture(c)};
// palito en 3D entre la mano y el fuego
class Stick{constructor(sc){const g=new THREE.PlaneGeometry(1,1);this.u={...lu(),a:{value:new THREE.Vector3()},b:{value:new THREE.Vector3()}};this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:2,uniforms:this.u,vertexShader:`uniform vec3 a,b;varying float v;varying vec3 w;void main(){v=uv.y*2.-1.;w=mix(a,b,position.x+.5);vec3 s=normalize(cross(b-a,cameraPosition-w));w+=s*position.y*.036;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:LIT+`varying float v;varying vec3 w;void main(){vec3 c=abs(v)>.5?vec3(.014,.010,.017):vec3(.33,.15,.05);gl_FragColor=vec4(lit(c,w,normalize(cameraPosition-w),0.),1.);}`}));this.m.frustumCulled=false;this.m.renderOrder=22;sc.add(this.m)}
 set(a,b){this.m.visible=true;this.u.a.value.copy(a);this.u.b.value.copy(b)}}
// todos los malvaviscos sueltos: un solo lote de siluetas 2D con contorno
class Marsh{constructor(sc,n){this.n=n;const g=new THREE.PlaneGeometry(1,1);this.p=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.q=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('ip',this.p);g.setAttribute('iq',this.q);const u=lu();
   const V=`attribute vec4 ip,iq;varying vec2 u;varying float to,sq;varying vec3 w,R,U,F;void main(){u=(uv*2.-1.)*1.25;to=iq.z;float c=cos(iq.x),s=sin(iq.x);vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);R=r*c+up*s;U=up*c-r*s;F=cross(r,up);sq=iq.y;w=ip.xyz+(R*position.x*(2.-sq)+U*position.y*sq)*ip.w*1.25;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
   this.m=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,vertexShader:V,fragmentShader:LIT+`varying vec2 u;varying float to,sq;varying vec3 w,R,U,F;float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
     void main(){float d=bx(u,vec2(.98,.84),.42),f=fwidth(d);float a=1.-smoothstep(-f,f,d);if(a<.5)discard;float ink=smoothstep(-.21-f,-.21+f,d);vec3 c=mix(vec3(1.,.95,.86),vec3(.80,.38,.10),to*(.55+.45*smoothstep(.9,-.6,u.y)));c=mix(c,vec3(.035,.025,.03),smoothstep(1.,1.6,to));float ln=abs(u.y-.34+u.x*u.x*.16);c*=1.-.22*(1.-smoothstep(.03,.09,ln))*step(abs(u.x),.66);c=mix(c,vec3(.014,.010,.017),ink);vec3 n=normalize(R*u.x*.75+U*u.y*.75+F*.75);gl_FragColor=vec4(lit(c,w,n,(1.-ink)*smoothstep(-.6,-.2,d)*.5),a);}`}),n);
   const I=new THREE.Matrix4();for(let i=0;i<n;i++)this.m.setMatrixAt(i,I);this.m.frustumCulled=false;this.m.renderOrder=21;sc.add(this.m)}
 begin(){this.L=[]}add(x,y,z,s,r=0,sq=1,to=0){this.L.push([x,y,z,s,r,sq,to])}
 end(cam){const c=cam.position;this.L.forEach(a=>a.d=(a[0]-c.x)**2+(a[1]-c.y)**2+(a[2]-c.z)**2);this.L.sort((a,b)=>b.d-a.d);this.L.length=Math.min(this.L.length,this.n);this.L.forEach((a,i)=>{this.p.setXYZW(i,a[0],a[1],a[2],a[3]);this.q.setXYZW(i,a[4],a[5],a[6],0)});this.m.count=this.L.length;this.p.needsUpdate=this.q.needsUpdate=true}}
const C0=[-.82,.85],C1=[-1.3,1.15],R=rng(99);
// avalancha: cada malvavisco tiene su propia parábola, rebote y lugar en la montaña
const BURST=[...Array(300)].map((_,i)=>{const a=R()*6.283,q=Math.pow(R(),.6),late=Math.pow(R(),1.6),sp=.25+q*1.5;return{tb:15.63+late*1.15,x0:(R()-.5)*.56,z0:(R()-.5)*.2,vx:Math.cos(a)*sp*1.0,vz:Math.sin(a)*sp*.62+.22,vy:2.0+R()*2.2-late*.7,s:.066+R()*.018,r:R()*6,vr:(R()-.5)*16,u:R(),k:i}});
function burst(M,t,CASE=C0){for(const b of BURST){if(t<b.tb)continue;const gr=8.6,ground=(x,z)=>{const d=Math.hypot(x/.50,z/.30);const pile=Math.max(0,.50*(1-d*.62))*b.u;return (d<1.0?Math.max(.20,pile+.12):.035+Math.max(0,1.7-d)*.10*b.u)};
    let x=b.x0,z=b.z0,y=.26,vx=b.vx,vz=b.vz,vy=b.vy,u=t-b.tb,sq=1,r=b.r;const inside=b.k<120;if(inside){vx*=.17;vz*=.16;vz-=.02}
    for(let j=0;j<3;j++){let tl=0;/* aterrizaje */const gx=x,gz=z;let T=(vy+Math.sqrt(vy*vy+2*gr*Math.max(0,y-.05)))/gr;const G=ground(gx+vx*T,gz+vz*T);T=(vy+Math.sqrt(Math.max(0,vy*vy+2*gr*(y-G))))/gr;if(u<T){x+=vx*u;z+=vz*u;y+=vy*u-gr*u*u/2;r+=b.vr*u*(j?.4:1);sq=j||u>.12?1+.10*Math.min(1,Math.abs(vy-gr*u)/4):1;u=-1;break}
      x+=vx*T;z+=vz*T;y=G;u-=T;r+=b.vr*T*(j?.4:1);sq=1-.35*Math.exp(-u*16);vy*=j?.25:.33;vx*=.45;vz*=.45;if(j==2||vy<.35)break}
    M.add(CASE[0]+x,y,CASE[1]+z,b.s,r,sq,0)}}
export function makeCast(sc,w,H){
  const A={nico:new Actor(sc,4.6,2.9,(g,t,a)=>a.f(g,t,a)),luna:new Actor(sc,2.0,2.35,F.luna),bruno:new Actor(sc,1.7,1.75,(g,t,a)=>F.bruno(g,t,a)),teo:new Actor(sc,2.6,2.45,(g,t,a)=>F.teo(g,t,a)),mila:new Actor(sc,1.5,1.75,F.mila),sol:new Actor(sc,1.5,1.85,F.sol),rac:new Actor(sc,1.5,1.0,F.raccoon,{noBlob:true}),caso:new Actor(sc,1.4,1.0,F.caseOpen),
    flame:new Actor(sc,1.0,1.0,(g,t,a)=>{fire2d(g,0,18,a.s,t,1)},{glow:true})};
  A.flame.m.renderOrder=60;const st=new Stick(sc),M=new Marsh(sc,340),h=H;
  const spl=[];return{A,update(t,i,S,cam){for(const k in A)A[k].show(false);st.m.visible=false;M.begin();L.fi.value=w.flick;L.ex.value.w=0;const a=x=>({shot:i,...x});
    const night=i==0;L.amb.value.setRGB(...(night?[.27,.33,.50]:[.13,.165,.25]));L.mn.value.setRGB(...(night?[.95,1.15,1.6]:[.30,.40,.62]));
    if(night)L.M.value.set(-.55,.62,-.2).normalize();else L.M.value.copy(MOON);
    L.ex.value.set(0,0,0,0);
    if(night){const x=N.path0(t)/100-16.25;const cx=N.path0(t)+K(t,[[2.4,0],[3.4,35],[4.2,60]]);const wx=-16.25+cx/100;A.nico.put(wx,.0,1.2,t,cam,h,a({f:(g,t)=>N.nicoPath(g,t,cx),moon:true,bw:1.5,near:.4}));
      const gl=ss(4.35,4.95,t);L.ex.value.set(-11.4,1.2,1.7,gl*2.4);}
    if(i==2)L.ex.value.set(-3.9,1.2,1.5,1.5);if(i==2)A.nico.put(N.arrX(t),0,.35,t,cam,h,a({f:N.nicoArrive,bw:1.3}));
    if(i==1||i==3||i==4||i==5){const Sh={1:{l:[-2.55,-1.05],s:[F.solX(t),-1.92],b:[-.12,-2.04],m:[1.52,-1.98],t:[2.4,-.75],r:[2.36,-2.72]},4:{l:[-2.75,-.75],s:[-1.25,-1.35],b:[-.12,-2.04],m:[.92,-1.35],t:[1.62,-.72]},5:{l:[-2.9,-.85],s:[F.solX(t),-1.7],b:[-.12,-2.04],m:[1.42,-1.98],t:[2.45,-.85]}};const P=Sh[i]||Sh[1];
      const bo=a({bw:1.0}),to=a({bw:.8});A.luna.put(P.l[0],0,P.l[1],t,cam,h,a({bw:.8}));A.sol.put(P.s[0],0,P.s[1],t,cam,h,a({bw:.75}));A.bruno.put(P.b[0],0,P.b[1],t,cam,h,bo);A.mila.put(P.m[0],0,P.m[1],t,cam,h,a({bw:.7}));A.teo.put(P.t[0],0,P.t[1],t,cam,h,to);if(P.r)A.rac.put(P.r[0],0,P.r[1],t,cam,h,a({}));
      // malvavisco perfecto de Bruno
      if(t<21.05){const tp=new THREE.Vector3(...F.brunoTip(t)),hd=A.bruno.world(bo.hand),bk=A.bruno.world(bo.hand2),dir=tp.clone().sub(hd).normalize();st.set(hd.clone().addScaledVector(dir,-.10),tp);M.add(tp.x,tp.y,tp.z,.082,t*1.15+.3,1,.25+.75*ss(5,19,t))}
      // malvavisco de Teo
      const tw=A.teo.world(to.tip);if(to.has)M.add(tw.x,tw.y,tw.z+.015,.08,.4+t*.2,1,to.lit?1.5:to.toast*.9);if(to.lit&&to.has&&to.flame>0){A.flame.put(tw.x,tw.y-.18,tw.z+.03,t,cam,h,a({s:1.15*to.flame}));L.ex.value.set(tw.x,tw.y+.1,tw.z+.25,.55*to.flame)}
      // el proyectil en llamas: del palito al lago
      if(i==3&&t>=12.04){const u=(t-12.04)/1.42,p0=[1.9,2.05,-.75],p1=[-.55,WATER,-13.5];if(u<1){const x=lerp(p0[0],p1[0],u),z=lerp(p0[2],p1[2],u),y=lerp(p0[1],p1[1],u)+Math.sin(u*Math.PI)*2.0;M.add(x,y,z,.10+u*.12,t*11,1,1.5);A.flame.put(x,y-.18*(1+u),z,t,cam,h,a({s:1.2+u*1.5}));L.ex.value.set(x,y,z+.2,u<.3?.6:0)}
        else{const q=t-13.46;w.lake.uniforms.spl.value.set(p1[0],p1[2],q,0);for(let k=0;k<26;k++){const v=2.4+((k*37)%17)/9,an=k*2.4,rr=.55+((k*13)%7)/9,y=WATER+v*q-4.6*q*q;if(y>WATER)M.add(p1[0]+Math.cos(an)*rr*q,y,p1[2]+Math.sin(an)*rr*q*.5,.05,0,1+.4*q,0)}}}
      if(!(i==3&&t>=13.46))w.lake.uniforms.spl.value.z=-1;
      // malvavisco que se le escapa a Mila y rebota en Bruno
      if(i==3&&t>12.58){const q=t-12.58;const A0=[1.46,.98,-1.9],B=[.12,1.20,-1.95],T=.29;let x,y,z=-1.88;if(q<T){const u=q/T;x=lerp(A0[0],B[0],u);y=lerp(A0[1],B[1],u)+Math.sin(u*Math.PI)*.10}else{const u=q-T;x=B[0]+.95*u;y=B[1]+1.1*u-4.6*u*u;z+=u*.5;if(y<.035)y=null}if(y!=null)M.add(x,y,z,.075,q*14,1,0);else M.add(.72,.035,-1.55,.075,.3,1,0)}
      if(i==4){const CASE=C0;A.nico.put(-1.78,0,.80,t,cam,h,a({f:N.nicoOpen,bw:1.0}));A.caso.put(CASE[0],0,CASE[1]-.02,t,cam,h,a({bw:1.1}));burst(M,t);if(t>17.32)A.rac.put(CASE[0]+.03,.16,CASE[1]+.02,t,cam,h,a({}))}
      if(i==5){const CASE=C1;A.nico.put(-1.05,0,-1.96,t,cam,h,a({f:N.nicoSit,bw:.8}));A.caso.put(CASE[0],0,CASE[1]-.02,16.6,cam,h,a({bw:1.1}));burst(M,40,CASE);A.rac.put(CASE[0]+.03,.30,CASE[1]+.10,t,cam,h,a({}))}}
    M.end(cam)}};
}
