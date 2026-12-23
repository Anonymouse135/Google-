import * as T from '/three.module.js'; import {Dibujo,Vista,pose} from './dibujo.js'; import {dibujaObjeto,grafico} from './objetos.js';
const LUZ_GLSL=`uniform vec4 gB[6];uniform vec4 cA[72];uniform vec4 cB[72];uniform int nG;uniform vec3 kdir;uniform float kang;
 vec2 sombras(vec3 p,vec3 n){float o=1.,k=1.;for(int g=0;g<nG;g++){vec3 c=gB[g].xyz-p;float R=gB[g].w;float tk=dot(c,kdir);float dk=length(c-kdir*max(tk,0.));bool ce=dot(c,c)<(R+1.9)*(R+1.9);bool sk=dk<R+max(tk,0.)*kang+.02;if(!ce&&!sk)continue;
  for(int i=g*12;i<g*12+12;i++){vec3 a=cA[i].xyz-p,ab=cB[i].xyz-cA[i].xyz;float r=cA[i].w;if(ce){float h=clamp(-dot(a,ab)/(dot(ab,ab)+1e-5),0.,1.);vec3 d=a+ab*h;float l2=dot(d,d),l=sqrt(l2);float q=clamp(dot(n,d)/l*.5+.5,0.,1.);float oc=clamp(q*q*r*r/max(l2,r*r*.8)*1.75,0.,.95);o*=1.-oc;}
   if(sk){vec3 m=cross(kdir,ab);float den=dot(ab,ab)-dot(ab,kdir)*dot(ab,kdir);float ak=dot(a,kdir),aab=dot(a,ab),bk=dot(ab,kdir);float h=den>1e-6?clamp((ak*bk-aab)/den,0.,1.):0.;vec3 e=a+ab*h;float t=max(dot(e,kdir),0.);if(t>.0){float di=length(e-kdir*t);float s=smoothstep(-1.,1.,(di-r)/(t*kang+.012));k=min(k,s);}}}}return vec2(o,k);}`;
function matSet(m,tx,F,o){const u={mapa:{value:tx.map},macro:{value:tx.macro||null},lm:{value:o.lm||null},esc:{value:m.esc},rug:{value:m.rug},esp:{value:m.esp},bump:{value:m.bump||0},tinte:{value:new T.Vector3(...m.tinte)},env:F.uEnv,vista:F.uVista,gB:F.uGB,cA:F.uCA,cB:F.uCB,nG:F.uNG,kdir:F.uKD,kcol:F.uKC,kang:F.uKA,nieb:F.uNi,tie:F.uT};
 const D=[m.pint?'#define PINT':'',o.lm?'#define LM':'',tx.macro?'#define MACRO':'',m.bump?'#define BUMP':'',o.sinSom?'#define SINSOM':'',o.transp?'#define TRANSP':'',o.hoja?'#define HOJA':'',o.cable?'#define CABLE':''].join('\n')+'\n';
 return new T.ShaderMaterial({uniforms:u,side:m.doble||o.transp?T.DoubleSide:T.FrontSide,transparent:!!o.transp,depthWrite:!o.transp,vertexShader:D+`attribute vec4 luz;attribute vec2 uv2;uniform float tie;varying vec3 vn,vw;varying vec2 vu,v2;varying vec4 vl;void main(){vn=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);
#ifdef HOJA
 float fz=position.x*1.7+position.z*2.3;w.xyz+=vec3(sin(tie*1.1+fz*.35)*.018+sin(tie*4.3+fz*5.)*.006,sin(tie*3.7+fz*7.)*.005,cos(tie*.9+fz*.4)*.012);
#endif
#ifdef CABLE
 float cu=sin(clamp((position.x+26.)/30.,0.,1.)*3.1416)*step(position.x,3.9)+sin(clamp((position.x-3.9)/26.,0.,1.)*3.1416)*step(3.9,position.x);w.z+=cu*.045*sin(tie*1.35+position.y*3.);
#endif
 vw=w.xyz;vu=uv;v2=uv2;vl=luz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:D+LUZ_GLSL+`uniform sampler2D mapa,macro,lm,env;uniform float esc,rug,esp,bump;uniform vec3 tinte,vista,kcol;uniform vec4 nieb;varying vec3 vn,vw;varying vec2 vu,v2;varying vec4 vl;
 vec3 lin(vec3 c){return pow(c,vec3(2.2));}
 vec3 cielo(vec3 d,float l){vec2 q=vec2(atan(d.x,d.z)/6.2831853+.5,acos(clamp(d.y,-1.,1.))/3.14159265);return textureLod(env,q,l).rgb;}
 void main(){vec2 u=vu*esc;vec4 t=texture2D(mapa,u);
 #ifdef PINT
  if(t.a<.012)discard;
 #endif
  vec3 a=lin(t.rgb)*tinte;
 #ifdef MACRO
  vec3 mm=texture2D(macro,vec2(v2.x,v2.y)).rgb;a*=mm.r>.62?1.+ (mm-.5)*0.:mm*2.*mm*2.*.5+mm;if(mm.r>.62)a=mix(a,vec3(.60,.57,.48)*(.7+.6*t.a),smoothstep(.62,.95,mm.r));
 #endif
  vec3 v=normalize(vista-vw);vec3 n=dot(vn,vn)>1e-8?normalize(vn):v;if(dot(n,v)<0.)n=-n;vec3 ng=n;
 #ifdef BUMP
  float h0=t.a,hx=texture2D(mapa,u+vec2(1./1024.,0.)).a-h0,hy=texture2D(mapa,u+vec2(0.,1./1024.)).a-h0;vec3 e1=normalize(abs(n.y)>.9?vec3(1.,0.,0.):cross(vec3(0.,1.,0.),n)),e2=cross(n,e1);float fa=bump*2.2/(1.+length(vista-vw)*.10);n=normalize(n-(e1*hx+e2*hy)*fa);
 #endif
 #ifdef LM
  vec4 L=texture2D(lm,v2);
 #else
  vec4 L=vl;
 #endif
  float kb=L.a;
 #ifdef BUMP
  kb*=clamp(dot(n,kdir)/max(dot(ng,kdir),.15),0.,1.8);L.rgb*=1.+(dot(n,ng)-1.)*.8+ (n.y-ng.y)*.5;
 #endif
  vec2 s=vec2(1.);
 #ifndef SINSOM
  s=sombras(vw,ng);
 #endif
  vec3 E=(L.rgb*s.x+kcol*kb*s.y)*mix(.74,1.,s.y);vec3 c=a*E;vec3 r=reflect(-v,n);float nv=clamp(dot(n,v),0.,1.),fr=pow(1.-nv,5.);
 #ifdef PINT
  float g=smoothstep(.80,.92,t.a);float am=t.a;float F0=mix(.045,.085,g);float F=F0+(1.-F0)*fr;F*=mix(clamp(am*2.6,0.,1.),1.,g);vec3 R=cielo(r,mix(1.4,.6,g));c=a*E*(1.-F)+R*F*(.35+.65*s.x)*1.05;
 #else
  float F=(esp+(1.-esp)*fr*(1.-rug)*(1.-rug)*1.0);c+=cielo(r,rug*6.5)*F*s.x*(.35+.65*clamp(dot(L.rgb,vec3(.5)),0.,1.));
 #endif
  float d=length(vista-vw);c=mix(c,nieb.rgb,1.-exp(-max(d-8.,0.)/nieb.w));
 #ifdef TRANSP
  gl_FragColor=vec4(c*1.0*t.a,t.a);
 #else
  gl_FragColor=vec4(c,1.);
 #endif
 }`,...(o.transp?{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}:{})});}
const QV=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Film{
 constructor(w,h,calidad={}){this.w=w;this.h=h;this.q={sub:6,msaa:4,dof:1,...calidad};const c=this.canvas=document.createElement('canvas');document.body.appendChild(c);const r=this.r=new T.WebGLRenderer({canvas:c,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});r.setSize(w,h,false);r.autoClear=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;
  const v=n=>Array.from({length:n},()=>new T.Vector4(0,-99,0,.01));this.uGB={value:v(6)};this.uCA={value:v(72)};this.uCB={value:v(72)};this.uNG={value:0};this.uKD={value:new T.Vector3(0,1,0)};this.uKC={value:new T.Vector3()};this.uKA={value:.2};this.uNi={value:new T.Vector4(.6,.6,.6,100)};this.uEnv={value:null};this.uVista={value:new T.Vector3()};this.uT={value:0};
  const rt=(s,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:s,...o});this.rS=rt(this.q.msaa,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});this.rC=rt(this.q.msaa,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});this.rF=rt(this.q.msaa,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});this.aS=rt(0);this.aC=rt(0);this.aF=rt(0);this.dS=rt(0);this.dC=rt(0);this.dF=rt(0);this.b1=new T.WebGLRenderTarget(w>>2,h>>2,{type:T.HalfFloatType});this.b2=this.b1.clone();
  this.cam=new T.PerspectiveCamera(30,w/h,.08,400);this.sS=new T.Scene();this.sC=new T.Scene();this.sT=new T.Scene();this.sF=new T.Scene();this.prof=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
  this.qc=new T.OrthographicCamera(-1,1,1,-1,0,1);this.qs=new T.Scene();this.qm=new T.Mesh(new T.PlaneGeometry(2,2));this.qm.frustumCulled=false;this.qs.add(this.qm);
  this.mSuma=new T.ShaderMaterial({uniforms:{t:{value:null},k:{value:1}},vertexShader:QV,fragmentShader:`uniform sampler2D t;uniform float k;varying vec2 u;bool mal(vec4 c){float s=c.r+c.g+c.b+c.a;return !(s>=0.&&s<4000.);}void main(){vec4 c=texture2D(t,u);if(mal(c)){vec2 p=1./vec2(textureSize(t,0));vec4 m=vec4(0.);float n=0.;for(int i=0;i<8;i++){float g=float(i)*.7854;vec4 q=texture2D(t,u+vec2(cos(g),sin(g))*2.2*p);if(!mal(q)){m+=q;n+=1.;}}c=n>0.?m/n:vec4(0.);}gl_FragColor=c*k;}`,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,depthTest:false,depthWrite:false});
  this.mDof=new T.ShaderMaterial({uniforms:{t:{value:null},z:{value:null},nf:{value:new T.Vector2(.08,400)},K:{value:0},foco:{value:5},px:{value:new T.Vector2(1/w,1/h)},mx:{value:13*h/1080}},vertexShader:QV,depthTest:false,depthWrite:false,fragmentShader:`uniform sampler2D t,z;uniform vec2 nf,px;uniform float K,foco,mx;varying vec2 u;float D(vec2 q){float d=texture2D(z,q).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}float C(float d){return clamp(K*abs(d-foco)/d,0.,mx);}
   void main(){float d0=D(u),c0=C(d0);vec4 a=texture2D(t,u);float w=1.;float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;float R=max(c0,mx*.0);R=mx;if(c0<.6){R=0.;for(int i=0;i<6;i++){float g=float(i)*1.0472;R=max(R,C(D(u+vec2(cos(g),sin(g))*mx*.6*px)));}if(R<.8){gl_FragColor=a;return;}}else R=max(c0,1.);
   for(int i=1;i<44;i++){float r=sqrt(float(i)/44.)*R;float g=an+float(i)*2.39996;vec2 q=u+vec2(cos(g),sin(g))*r*px;float d=D(q),c=C(d);float m=d>d0+.15?min(c,max(c0,.0)+.35):c;float k=smoothstep(r-1.,r+.6,m);a+=texture2D(t,q)*k;w+=k;}gl_FragColor=a/w;}`});
  this.mBr=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()},um:{value:0}},vertexShader:QV,depthTest:false,depthWrite:false,fragmentShader:`uniform sampler2D t;uniform vec2 d;uniform float um;varying vec2 u;void main(){vec3 a=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);vec3 c=texture2D(t,u+d*float(i)).rgb;if(um>0.)c=max(c-um,0.);a+=c*g;w+=g;}gl_FragColor=vec4(a/w,1.);}`});
  const sc=this.sc=document.createElement('canvas');sc.width=w;sc.height=h;this.st=new T.CanvasTexture(sc);this.st.premultiplyAlpha=true;this.st.generateMipmaps=false;this.st.minFilter=T.LinearFilter;this.sub='';
  this.mFin=new T.ShaderMaterial({uniforms:{s:{value:null},c:{value:null},f:{value:null},b:{value:null},sub:{value:this.st},n:{value:0},ex:{value:1.32},sat:{value:.92},ti:{value:new T.Vector3(1,1,1)},so:{value:new T.Vector3(0,0,0)},con:{value:1.06},neg:{value:0},res:{value:new T.Vector2(w,h)}},vertexShader:QV,depthTest:false,depthWrite:false,fragmentShader:`uniform sampler2D s,c,f,b,sub;uniform float n,ex,sat,con,neg;uniform vec3 ti,so;uniform vec2 res;varying vec2 u;float H(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   vec3 fil(vec3 x){x=max(x,0.);return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
   void main(){vec3 a=texture2D(s,u).rgb;vec4 k=texture2D(c,u);a=a*(1.-k.a)+k.rgb;vec4 g=texture2D(f,u);a=a*(1.-g.a)+g.rgb;a+=texture2D(b,u).rgb*.10;vec2 q=(u-.5)*vec2(res.x/res.y,1.);a*=1.-.26*smoothstep(.35,1.15,length(q));a*=ex*ti;a=fil(a*.72);a=pow(a,vec3(1./2.2));float y=dot(a,vec3(.299,.587,.114));a=mix(vec3(y),a,sat);a=mix(a,a*a*(3.-2.*a),(con-1.)*2.5);a+=so*(1.-y)*(1.-y);
    vec2 gp=floor(gl_FragCoord.xy*1080./res.y/1.35);float gr=(H(gp+n*17.13)+H(gp*1.7+n*7.7+31.)-1.);a+=gr*.026*(1.-.6*abs(y-.45));a*=1.-neg;vec4 z=texture2D(sub,u);a=a*(1.-z.a)+z.rgb;gl_FragColor=vec4(a,1.);}`});
  this.act={};this.pool=[];}
 async tex(n,rep=true){this.tc=this.tc||{};if(this.tc[n])return this.tc[n];const b=await createImageBitmap(await(await fetch('/build/'+n+'.png')).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'flipY'});const t=new T.Texture(b);t.flipY=false;t.wrapS=t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return this.tc[n]=t;}
 async set(nombre){const J=this.J=await(await fetch(`/build/${nombre}.json`)).json(),B=await(await fetch(`/build/${nombre}.bin`)).arrayBuffer();const f=(o,n)=>new Float32Array(B,o,n);
  this.uKD.value.set(...J.clave.dir);this.uKC.value.set(...J.clave.col);this.uKA.value=J.clave.ang;if(J.niebla)this.uNi.value.set(...J.niebla.col,J.niebla.d);
  const mk=(d,w,h,nc,rep)=>{const H=new Uint16Array(w*h*4);for(let i=0;i<w*h;i++)for(let k=0;k<4;k++)H[i*4+k]=T.DataUtils.toHalfFloat(k<nc?Math.min(d[i*nc+k],60000):1);const t=new T.DataTexture(H,w,h,T.RGBAFormat,T.HalfFloatType);t.magFilter=T.LinearFilter;t.minFilter=rep?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=!!rep;t.wrapS=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;t.needsUpdate=true;return t;};
  this.uEnv.value=mk(f(J.env.off,J.env.w*J.env.h*3),J.env.w,J.env.h,3,true);
  for(const o of J.objetos){const m=J.materiales[o.mat],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f(o.pos,o.nv*3),3));g.setAttribute('normal',new T.BufferAttribute(f(o.nor,o.nv*3),3));g.setAttribute('uv',new T.BufferAttribute(f(o.uv,o.nv*2),2));g.setIndex(new T.BufferAttribute(new Uint32Array(B,o.idx,o.ni),1));if(o.luz!=null)g.setAttribute('luz',new T.BufferAttribute(f(o.luz,o.nv*4),4));if(o.uv2!=null)g.setAttribute('uv2',new T.BufferAttribute(f(o.uv2,o.nv*2),2));
   const tx={map:await this.tex(m.tex,!o.cielo)};if(o.macro)tx.macro=await this.tex(o.macro,false);let M;
   if(o.cielo)M=new T.ShaderMaterial({uniforms:{t:{value:tx.map}},side:T.DoubleSide,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position+vec3(cameraPosition.x,0.,cameraPosition.z),1.);}`,fragmentShader:`uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(pow(texture2D(t,u).rgb,vec3(2.2))*1.28,1.);}`});
   else M=matSet(m,tx,this,{lm:o.lm?mk(f(o.lm.off,o.lm.w*o.lm.h*4),o.lm.w,o.lm.h,4,false):null,transp:o.transp,sinSom:o.lejos,hoja:/^hojas\d/.test(o.name),cable:o.name=='cables'});
   const me=new T.Mesh(g,M);me.name=o.name;me.renderOrder=o.cielo?-1:0;me.frustumCulled=!o.cielo;me.matrixAutoUpdate=false;(o.transp?this.sT:this.sS).add(me);if(o.transp)me.renderOrder=5;}
  const s=J.sondas;this.son={...s,d:f(s.off,s.n[0]*s.n[1]*s.n[2]*24)};}
 sonda(p){const s=this.son,g=[p.x,p.y,p.z].map((v,i)=>Math.min(s.n[i]-1.001,Math.max(0,(v-s.min[i])/(s.max[i]-s.min[i])*(s.n[i]-1)))),b=g.map(Math.floor),w=g.map((v,i)=>v-b[i]),o=new Float32Array(24);for(let c=0;c<8;c++){const q=[c&1,(c>>1)&1,c>>2],k=q.reduce((a,v,i)=>a*(v?w[i]:1-w[i]),1);if(k<1e-5)continue;const id=(((b[0]+q[0])*s.n[1]+b[1]+q[1])*s.n[2]+b[2]+q[2])*24;for(let i=0;i<24;i++)o[i]+=k*s.d[id+i];}return o;}
 async escena(nombre){const J=this.E=await(await fetch(`/build/${nombre}.json`)).json();this.buf=new Float32Array(await(await fetch(`/build/${nombre}.bin`)).arrayBuffer());for(const a of J.actores){this.act[a.nombre]=new Dibujo(a.dib||a.nombre);this.act[a.nombre].A=a;if(a.reflejo)this.act[a.nombre+'~']=new Dibujo(a.reflejo.dib||a.dib||a.nombre);}this.cvO=(J.objetos||[]).map(()=>document.createElement('canvas'));this.img=null;if(J.imagen){const q=await fetch('/build/'+J.imagen);if(q.ok)this.img=await createImageBitmap(await q.blob());}if(J.look){const m=this.mFin.uniforms;m.ex.value=J.look.ex;m.sat.value=J.look.sat;m.con.value=J.look.con;m.ti.value.set(...J.look.ti);m.so.value.set(...J.look.so);}
  await document.fonts.load('500 40px "Inter"');await document.fonts.load('800 40px "Inter"');}
 camara(pl,t){const x=Math.min(pl.cam.length-1.001,Math.max(0,t*48)),i=Math.floor(x),w=x-i,a=pl.cam[i],b=pl.cam[i+1],v=a.map((q,k)=>q+(b[k]-q)*w),c=this.cam;c.position.set(v[0],v[1],v[2]);c.rotation.set(v[4],v[3]+Math.PI,v[5],'YXZ');c.fov=2*Math.atan(36*9/16/2/v[6])*180/Math.PI;c.updateProjectionMatrix();c.updateMatrixWorld();this.uVista.value.copy(c.position);this.lente=v[6];this.foco=v[7];return v;}
 caps(P,g){const p=P.p,c=P.c,G=[],t=c.torso,add=(a,b,r)=>G.push([a,b,r]);const cen=p.chest;add(p.hips,p.neck,(t.cint+t.fc)*.46);add(p.cab,p.cab,c.cab.w*1.1);for(const s of['l','r']){add(p[s+'arm'],p[s+'fore'],c.manga[0]*.85);add(p[s+'fore'],p[s+'hand'],c.manga[2]);add(p[s+'up'],p[s+'leg'],c.pierna[0]*.8);add(p[s+'leg'],p[s+'foot'],c.pierna[1]*.85);const e=p[s+'toe'].clone().add(p[s+'toe'].clone().sub(p[s+'foot']).setY(0).multiplyScalar(.4));add(p[s+'foot'].clone().setY(p[s+'foot'].y-.04),e,.042);}
  let R=0;for(const[a,b,r]of G)R=Math.max(R,a.distanceTo(cen)+r,b.distanceTo(cen)+r);this.uGB.value[g].set(cen.x,cen.y,cen.z,R);G.forEach(([a,b,r],i)=>{this.uCA.value[g*12+i].set(a.x,a.y,a.z,r);this.uCB.value[g*12+i].set(b.x,b.y,b.z,0);});}
 poner(t,pl,sombra){this.mover(t);this.uT.value=t;if(!sombra)return;let g=0;const vi=new Vista(this.cam,this.w,this.h),kd=this.uKD.value,l=[kd.dot(vi.r),-kd.dot(vi.u)],ln=Math.hypot(...l)||1,L2=[l[0]/ln,l[1]/ln-.25],C=[];
  for(const a of this.E.actores){const p=this.act[a.nombre];if(pl.ver&&!pl.ver.includes(a.nombre)||pl.nover&&pl.nover.includes(a.nombre)||a.t&&(t<a.t[0]||t>a.t[1]))continue;const P=pose(a,this.buf,t,48),D=pose(a,this.buf,Math.max(0,t-.06),48);P.Hc=D.Hc=a.H;P.c=p.c;P.des=a.des?Math.max(0,Math.min(1,(t-a.des[0])/(a.des[1]-a.des[0])))*a.des[2]:0;
   const s=this.sonda(P.p.chest),kv=Math.min(1,(kd.x>0?s[3]*kd.x:s[7]*-kd.x)+(kd.y>0?s[11]*kd.y:s[15]*-kd.y)+(kd.z>0?s[19]*kd.z:s[23]*-kd.z)),kc=this.uKC.value,lz=[0,1,2].map(i=>(s[i]+s[4+i]+s[8+i]*1.4+s[12+i]*.6+s[16+i]+s[20+i])/6+[kc.x,kc.y,kc.z][i]*kv*.46);
   if(!(a.reflejo&&a.reflejo.solo))for(const k of p.capasDe(P,D,vi,L2))C.push({...k,lz,fg:!!(pl.fg&&pl.fg.includes(a.nombre))});if(a.reflejo)this.espejo(a,P,D,vi,L2,lz,C);if(a.reflejo&&a.reflejo.solo)continue;P.p.cab=p.hc||P.p.head.clone();if(g<6)this.caps(P,g++);}
  (this.E.objetos||[]).forEach((o,i)=>{if(o.t&&(t<o.t[0]||t>=o.t[1])||pl.nover&&pl.nover.includes(o.nombre))return;const k=dibujaObjeto(o,this.buf,t,vi,null,L2,this.cvO[i]);if(!k)return;const s=this.sonda(k.O),lz=[0,1,2].map(i=>(s[i]+s[4+i]+s[8+i]*1.4+s[12+i]*.6+s[16+i]+s[20+i])/6);C.push({...k,lz});});
  this.uNG.value=g;for(const m of this.pool)m.visible=false;C.sort((a,b)=>b.z-a.z);C.forEach((k,i)=>this.capa(k,i,vi));}
 // reflejo: la misma persona vista desde una cámara reflejada en el plano del vidrio; recortada al marco
 espejo(a,P,D,vi,L2,lz,C){const e=a.reflejo,ax={x:0,y:1,z:2}[e.eje],rf=(v,pt)=>{const w=v.clone();w.setComponent(ax,(pt?2*e.v:0)-w.getComponent(ax));return w;},v2=Object.assign(Object.create(Vista.prototype),vi,{o:rf(vi.o,1),r:rf(vi.r),u:rf(vi.u),f:rf(vi.f)}),p=this.act[a.nombre+'~'],Q=e.quad.map(q=>{const v=new T.Vector3(...q);return[...vi.pt(v).slice(0,2),vi.z(v)];});if(Q.some(q=>q[2]<.1))return;const z=Math.min(...Q.map(q=>q[2]))-.01;P.c=p.c;
  for(const k of p.capasDe(P,D,v2,L2)){const g=k.pl.g;g.globalCompositeOperation='destination-in';g.fillStyle=`rgba(0,0,0,${e.alfa??1})`;g.beginPath();Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.globalCompositeOperation='source-over';C.push({...k,z,lz:lz.map(x=>x*(e.luz??.85))});}P.c=this.act[a.nombre].c;}
 // una capa dibujada = un plano exacto en píxeles, con la profundidad real del actor (y nunca bajo el piso)
 capa(k,i,vi){let m=this.pool[i];if(!m){const g=new T.BufferGeometry(),n=25,p=new Float32Array(n*2*3),u=new Float32Array(n*2*2),I=[];for(let r=0;r<n-1;r++)I.push(r*2,r*2+1,r*2+2,r*2+1,r*2+3,r*2+2);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(I);
    m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:{value:null},l:{value:new T.Vector3()}},side:T.DoubleSide,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position,1.);}`,fragmentShader:`uniform sampler2D t;uniform vec3 l;varying vec2 u;void main(){vec4 c=texture2D(t,u);if(c.a<.02)discard;gl_FragColor=vec4(pow(c.rgb/c.a,vec3(2.2))*l*c.a,c.a);}`}));m.frustumCulled=false;this.pool[i]=m;}
  if(m.tex)m.tex.dispose();const x=m.tex=new T.CanvasTexture(k.cv);x.premultiplyAlpha=true;x.generateMipmaps=false;x.minFilter=x.magFilter=T.NearestFilter;x.colorSpace=T.NoColorSpace;m.material.uniforms.t.value=x;m.material.uniforms.l.value.set(...k.lz);m.visible=true;m.renderOrder=i;
  const p=m.geometry.attributes.position,u=m.geometry.attributes.uv,n=.08,f=400,N=24;for(let r=0;r<=N;r++){const y=k.y+k.h*r/N,v=(vi.h/2-y)/vi.k,dy=vi.f.y+vi.u.y*v;let z=k.z;if(dy<-1e-4)z=Math.min(z,vi.o.y/-dy-.06);z=Math.max(z,.12);const nz=(f+n)/(f-n)-2*f*n/((f-n)*z);for(const[q,X]of[[0,k.x],[1,k.x+k.w]]){p.setXYZ(r*2+q,X/vi.w*2-1,1-y/vi.h*2,nz);u.setXY(r*2+q,q,1-r/N);}}p.needsUpdate=u.needsUpdate=true;(k.fg?this.sF:this.sC).add(m);}
 pase(m,dst,u={},limpia=true){for(const k in u)m.uniforms[k].value=u[k];this.qm.material=m;this.r.setRenderTarget(dst);if(limpia){this.r.setClearColor(0,0);this.r.clear();}this.r.render(this.qs,this.qc);}
 subtitulo(t){const Gr=(this.E.graficos||[]).filter(G=>t>=G.t0&&t<=G.t1);if(Gr.length||this.hubo){const g=this.sc.getContext('2d');g.clearRect(0,0,this.w,this.h);for(const G of Gr)grafico(G,g,this.w,this.h,t,this.img);this.hubo=Gr.length>0;this.sub=null;if(this.hubo){this.st.needsUpdate=true;}}const s=(this.E.subs||[]).find(s=>t>=s[0]&&t<s[1]),x=s?s[2]:'';if(x!==this.sub){this.sub=x;const g=this.sc.getContext('2d');if(!this.hubo)g.clearRect(0,0,this.w,this.h);if(x){const k=this.h/1080;g.font=`500 ${44*k}px "Inter"`;g.textAlign='center';g.lineJoin='round';g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=10*k;g.shadowOffsetY=2*k;g.strokeStyle='rgba(0,0,0,.72)';g.lineWidth=5*k;g.strokeText(x,this.w/2,this.h-84*k);g.shadowColor='transparent';g.fillStyle='#f6f3ea';g.fillText(x,this.w/2,this.h-84*k);}this.st.needsUpdate=true;}}
 mover(t){const pa=this.E.paisaje;if(pa)for(const o of this.sS.children.concat(this.sT.children))if(o.name.startsWith(pa.obj)){let d=(this.E.pt0||0)+pa.v*(t+(pa.a?0:0));d=((d%pa.L)+pa.L)%pa.L;const M=new T.Matrix4().makeTranslation(-d,0,0);o.matrix.copy(M);o.matrixWorld.copy(M);}
  for(const m of this.E.mover||[]){const x=Math.max(0,t-m.t0),w=6.2832*m.f,a=m.amp*Math.exp(-m.z*w*x)*Math.sin(w*x);const M=new T.Matrix4().makeTranslation(m.p[0],m.p[1],0).multiply(new T.Matrix4().makeRotationZ(-a)).multiply(new T.Matrix4().makeTranslation(-m.p[0],-m.p[1],0));for(const o of this.sS.children)if(o.name.startsWith(m.obj)&&!/llanta|rin/.test(o.name)){o.matrix.copy(M);o.matrixWorld.copy(M);}}}
 plano(t){return this.E.planos.find(p=>t>=p.t0-1e-6&&t<p.t1-1e-6)||this.E.planos[this.E.planos.length-1];}
 cuadro(n){const t=n/24,pl=this.plano(t),r=this.r,obt=1/48,c=this.cam,q=this.q;
  // cuánto se mueve la cámara durante el obturador -> submuestras del escenario
  const a=this.camara(pl,t),b=this.camara(pl,t+obt),mv=Math.hypot((b[3]-a[3]),(b[4]-a[4]))*a[6]/36*this.w+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/Math.max(1,a[7])*a[6]/36*this.w;const nS=q.sub<=1?1:Math.max(1,Math.min(q.sub,Math.round(mv/1.6)));const nC=1;
  r.setClearColor(0,0);for(const x of[this.aS,this.aC,this.aF]){r.setRenderTarget(x);r.clear();}
  this.camara(pl,t+obt/2);this.poner(t+obt/2,pl,true);const hayF=!!(pl.fg&&pl.fg.length);
  for(let i=0;i<nS;i++){this.camara(pl,t+obt*(i+.5)/nS);r.setRenderTarget(this.rS);r.clear();r.render(this.sS,c);this.pase(this.mSuma,this.aS,{t:this.rS.texture,k:1/nS},false);}
  for(let i=0;i<nC;i++){const ti=t+obt*(i+.5)/nC;this.camara(pl,ti);this.poner(ti,pl,false);r.setRenderTarget(this.rC);r.clear();this.sS.overrideMaterial=this.prof;r.render(this.sS,c);this.sS.overrideMaterial=null;r.render(this.sC,c);r.render(this.sT,c);this.pase(this.mSuma,this.aC,{t:this.rC.texture,k:1/nC},false);
   if(hayF){r.setRenderTarget(this.rF);r.clear();r.render(this.sF,c);this.pase(this.mSuma,this.aF,{t:this.rF.texture,k:1/nC},false);}}
  const f=this.lente/1000,K=f*f/(pl.N*(this.foco-f))/.036*this.w*.5;let S=this.aS,C=this.aC,Fg=this.aF;
  if(q.dof){const u={K,foco:this.foco};this.pase(this.mDof,this.dS,{...u,t:this.aS.texture,z:this.rS.depthTexture});S=this.dS;if(hayF){this.pase(this.mDof,this.dF,{...u,t:this.aF.texture,z:this.rF.depthTexture,mx:22*this.h/1080});this.mDof.uniforms.mx.value=13*this.h/1080;Fg=this.dF;}}
  this.pase(this.mBr,this.b1,{t:S.texture,d:new T.Vector2(4/this.w,0),um:.85});this.pase(this.mBr,this.b2,{t:this.b1.texture,d:new T.Vector2(0,6/this.h),um:0});this.subtitulo(t);
  if(this.E.expo){const K=this.E.expo;let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const A=K[i],B=K[i+1]||A,w=B===A?0:Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0]))),m=this.mFin.uniforms;m.ex.value=this.E.look.ex*(A[1]+(B[1]-A[1])*w);const L=(this.E.look.ti||[1,1,1]);m.ti.value.set(...[0,1,2].map(j=>L[j]*(1+((A[2]||[1,1,1])[j]-1)*(1-w)+((B[2]||[1,1,1])[j]-1)*w)));}
  const o=(this.E.negro||[]).reduce((m,[a,b,x,y])=>t>=a&&t<=b?x+(y-x)*(t-a)/(b-a):m,0);this.pase(this.mFin,null,{s:S.texture,c:C.texture,f:Fg.texture,b:this.b2.texture,n,neg:o});return{nS,mv:+mv.toFixed(1)};}
}
