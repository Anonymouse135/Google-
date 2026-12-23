import * as THREE from 'three';
const V3=THREE.Vector3;
export const FOG=`uniform vec3 uFog;uniform vec3 uFogP;
vec3 fog(vec3 c,vec3 w,vec3 cam){float d=distance(w,cam);float f=1.-exp(-max(0.,d-uFogP.y)*uFogP.x*mix(1.,exp(-max(0.,w.y)*.12),uFogP.z));return mix(c,uFog,f);}`;
const VS=`attribute vec2 uv2;varying vec3 vW,vN;varying vec2 vU,vL;uniform float uMir;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vU=uv;vL=uv2;w.y*=uMir;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;varying vec3 vW,vN;varying vec2 vU,vL;uniform float uMir;
uniform sampler2D tMap,tNrm,tLM,tRefl,tGlow;uniform float uGlow;uniform vec2 uOff;uniform samplerCube tEnv;uniform vec3 uCol,uEm,uF0,uB0,uB1,uPr;uniform vec2 uUV,uRes;uniform float uRough,uMetal,uBump,uLmK,uOcc,uAlpha,uReflK,uSpecK;
${FOG}
vec3 box(vec3 p,vec3 r){vec3 a=(uB1-p)/r,b=(uB0-p)/r;vec3 m=max(a,b);float t=min(min(m.x,m.y),m.z);return p+r*max(t,0.)-uPr;}
void main(){vec3 cam=cameraPosition*vec3(1.,uMir,1.);vec3 V=normalize(cam-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;
 vec4 m=vec4(1.);vec2 uv=vU*uUV+uOff;
 #ifdef MAP
 m=texture2D(tMap,uv);
 #ifndef CUT
 #endif
 #ifdef CUT
 if(m.a<.5)discard;m.a=1.;
 #endif
 #endif
 #ifdef EMI
 
 #ifdef NOFOG
 gl_FragColor=vec4(uCol*m.rgb,1.);return;
 #endif
 gl_FragColor=vec4(fog(uCol*m.rgb,vW,cam),1.);return;
 #endif
 vec3 Ng=N;
 #ifdef NRM
 vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 d1=dFdx(vU),d2=dFdy(vU);vec3 q2=cross(dp2,N),q1=cross(N,dp1);vec3 T=q2*d1.x+q1*d2.x,B=q2*d1.y+q1*d2.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec3 n3=texture2D(tNrm,uv).xyz*2.-1.;n3.xy*=uBump;N=normalize(T*iv*n3.x+B*iv*n3.y+N*n3.z);
 #endif
 vec3 irr=texture2D(tLM,vL).rgb*uLmK;
 #ifdef NRM
 irr*=clamp(1.+dot(N-Ng,vec3(.35,.9,.25))*1.2,.4,1.6);
 #endif
 vec3 alb=uCol*m.rgb;float ro=clamp(uRough*(m.a*2.),.02,1.);
 #ifdef CUT
 ro=uRough;
 #endif
 float nv=clamp(dot(N,V),0.,1.);vec3 F0=mix(uF0,alb,uMetal);vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);
 vec3 R=reflect(-V,N);vec3 sp=textureLod(tEnv,box(vW,R),sqrt(ro)*6.).rgb;
 #ifdef REFL
 vec2 su=gl_FragCoord.xy/uRes+(N-Ng).xz*vec2(.35,.7);float L=ro*9.;vec3 r=vec3(0.);float wt=0.;for(int i=-3;i<=3;i++){float k=float(i)/3.;float w=1.-abs(k)*.6;r+=textureLod(tRefl,clamp(su+vec2(0.,k*ro*.14),.001,.999),L).rgb*w;wt+=w;}sp=r/wt*uReflK;
 #endif
 float li=dot(irr,vec3(.3,.6,.1));
 #ifndef REFL
 sp*=clamp(li*uOcc+.08,0.,1.);
 #endif
 #ifdef GLASS
 float a=clamp(F.g*uSpecK+uAlpha,0.,1.);gl_FragColor=vec4(fog(sp*F*uSpecK+alb*irr*uAlpha,vW,cam),a);return;
 #endif
 vec3 c=alb*(1.-uMetal)*irr*(1.-F)+sp*F*uSpecK+uEm*m.rgb;
 #ifdef GLO
 c+=uGlow*texture2D(tGlow,uv).rgb;
 #endif
 gl_FragColor=vec4(fog(c,vW,cam),1.);}`;
const QV=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Engine{
  constructor(canvas,W,H,o={}){this.W=W;this.H=H;const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    r.setPixelRatio(1);r.setSize(W,H,false);r.autoClear=true;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;r.info.autoReset=false;THREE.ColorManagement.enabled=false;
    this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(40,W/H,.15,600);
    const hf={type:THREE.HalfFloatType,format:THREE.RGBAFormat,depthBuffer:false};
    const dt=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);this.main=new THREE.WebGLRenderTarget(W,H,{...hf,depthBuffer:true,samples:o.msaa??4,depthTexture:dt});
    this.refl=new THREE.WebGLRenderTarget(W>>1,H>>1,{...hf,depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
    this.bl=[];let w=W>>1,h=H>>1;for(let i=0;i<6;i++){this.bl.push([new THREE.WebGLRenderTarget(w,h,hf),new THREE.WebGLRenderTarget(w,h,hf)]);w=Math.max(2,w>>1);h=Math.max(2,h>>1);}
    this.dof=new THREE.WebGLRenderTarget(W>>1,H>>1,hf);
    const blk=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);blk.needsUpdate=true;this.dummy=blk;const c=new THREE.WebGLCubeRenderTarget(4,hf);this.dcube=c.texture;
    this.U={uMir:{value:1},uFog:{value:new V3()},uFogP:{value:new V3(0,0,0)},tLM:{value:blk},tRefl:{value:this.refl.texture},tEnv:{value:this.dcube},uRes:{value:new THREE.Vector2(W,H)},uB0:{value:new V3(-1e3,-1e3,-1e3)},uB1:{value:new V3(1e3,1e3,1e3)},uPr:{value:new V3()},uOcc:{value:1},uLmK:{value:1}};
    this.qs=new THREE.Scene();this.qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.qm.frustumCulled=false;this.qs.add(this.qm);
    const q=(fs,u)=>new THREE.ShaderMaterial({vertexShader:QV,fragmentShader:'precision highp float;varying vec2 u;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
    this.mDown=q(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px*vec2(1.,1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u+px*vec2(-1.,-1.)).rgb;c/=8.;c=min(c,vec3(30.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
    this.mUp=q(`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);c+=texture2D(t,u+px*vec2(-1.,0.)).rgb*2.+texture2D(t,u+px*vec2(1.,0.)).rgb*2.+texture2D(t,u+px*vec2(0.,1.)).rgb*2.+texture2D(t,u+px*vec2(0.,-1.)).rgb*2.;c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(texture2D(b,u).rgb+c/12.*.85,1.);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}});
    const COC=`uniform vec4 D;uniform vec2 nf;float lin(float z){float n=z*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-n*(nf.y-nf.x));}float coc(float z){return clamp(D.y*(1./D.x-1./lin(z)),-D.w,D.z);}`;
    this.mDof=q(`uniform sampler2D t,dz;uniform vec2 px;${COC}
      void main(){float z=texture2D(dz,u).r,c0=coc(z),d0=lin(z);vec3 s=min(texture2D(t,u).rgb,vec3(12.));float n=1.;float R=max(D.z,D.w);float rad=.6;for(int i=0;i<42;i++){float a=float(i)*2.39996;float r=sqrt((float(i)+.6)/42.)*R;vec2 p=u+vec2(cos(a),sin(a))*r*px;float zz=texture2D(dz,p).r;float c=abs(coc(zz));if(lin(zz)>d0)c=min(c,abs(c0)*1.6);float m=smoothstep(r-1.2,r+1.2,c);vec3 q=min(texture2D(t,p).rgb,vec3(12.));s+=mix(s/n,q,m);n+=1.;}gl_FragColor=vec4(s/n,clamp(abs(c0)/2.5,0.,1.));}`,{t:{value:null},dz:{value:dt},px:{value:new THREE.Vector2(1/W,1/H)},D:{value:new THREE.Vector4(5,0,10,10)},nf:{value:new THREE.Vector2()}});
    this.mFin=q(`uniform sampler2D t,b,f,dz;uniform vec2 px;uniform vec3 lift,gain;uniform float ex,bk,sat,con,vig,sd,gr,useD,fade;${COC}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec3 c=texture2D(t,u).rgb;if(useD>.5){vec4 d=texture2D(f,u);float k=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)k+=texture2D(f,u+vec2(i,j)*px*2.).a;k/=9.;c=mix(c,d.rgb,smoothstep(.12,.75,max(d.a,k*step(.3,k))));}
      c+=texture2D(b,u).rgb*bk;c*=ex*gain;float l=dot(c,vec3(.25,.65,.1));c=max(vec3(0.),mix(vec3(l),c,sat));c=aces(c);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),con);c+=lift*(1.-c)*(1.-c);vec2 q=u-.5;c*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.15,1.))*1.35);c+=(h(gl_FragCoord.xy+sd)-.5)*gr*(1.-.5*l);gl_FragColor=vec4(c*fade,1.);}`,
      {t:{value:null},b:{value:null},f:{value:null},dz:{value:dt},px:{value:new THREE.Vector2(1/W,1/H)},lift:{value:new V3()},gain:{value:new V3(1,1,1)},ex:{value:1},bk:{value:.05},sat:{value:1.05},con:{value:.2},vig:{value:.35},sd:{value:0},gr:{value:.022},useD:{value:1},fade:{value:1},D:{value:new THREE.Vector4()},nf:{value:new THREE.Vector2()}});
    this.focus=6;this.ap=0;this.reflOn=false;this.reflHide=[];this.objs=[];}
  mat(d){const def={};if(d.map)def.MAP=1;if(d.nrm)def.NRM=1;if(d.refl)def.REFL=1;if(d.glass)def.GLASS=1;if(d.cut)def.CUT=1;if(d.emi)def.EMI=1;if(d.nofog)def.NOFOG=1;if(d.glowMap)def.GLO=1;const v=a=>new V3(...a);const c=d.color;
    const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,defines:def,side:THREE.DoubleSide,transparent:!!d.glass,depthWrite:!d.glass,uniforms:{...this.U,tMap:{value:d.map||this.dummy},tNrm:{value:d.nrm||this.dummy},uCol:{value:v(d.emi||c)},uEm:{value:v(d.glow||[0,0,0])},uF0:{value:v(d.f0||[.04,.04,.04])},uUV:{value:new THREE.Vector2(...(d.uv||[1,1]))},uRough:{value:d.rough??.6},uMetal:{value:d.metal||0},uBump:{value:d.bump??1},uAlpha:{value:d.alpha??.1},tGlow:{value:d.glowMap||this.dummy},uGlow:{value:d.glowK??2},uOff:{value:new THREE.Vector2()},uReflK:{value:d.reflK??1},uSpecK:{value:d.specK??1}}});
    if(d.glass){m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;}return m;}
  addGeo(G){for(const d of G.mats){const g=G.geometry(d.name);if(!g||d.hidden)continue;const m=new THREE.Mesh(g,this.mat(d));m.frustumCulled=false;m.name=d.name;m.userData.refl=!!d.refl;if(d.glass)m.renderOrder=d.order??0;this.scene.add(m);this.objs.push(m);}}
  setLM(buf){const h=new Int32Array(buf,0,4),W=h[0],H=h[1],n=h[2],f=new Float32Array(buf,16,W*H*3),o=new Uint16Array(W*H*4),t=THREE.DataUtils.toHalfFloat;for(let i=0;i<W*H;i++){for(let k=0;k<3;k++)o[i*4+k]=t(Math.min(6e4,f[i*3+k]));o[i*4+3]=15360;}
    const x=new THREE.DataTexture(o,W,H,THREE.RGBAFormat,THREE.HalfFloatType);x.magFilter=x.minFilter=THREE.LinearFilter;x.needsUpdate=true;this.U.tLM.value=x;this.probes=new Float32Array(buf.slice(16+W*H*12));}
  env(p,b0,b1,size=256){const rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});const cc=new THREE.CubeCamera(.05,600,rt);cc.position.set(...p);this.scene.add(cc);
    cc.update(this.r,this.scene);this.U.tEnv.value=rt.texture;this.U.uPr.value.set(...p);this.U.uB0.value.set(...b0);this.U.uB1.value.set(...b1);this.scene.remove(cc);
    const rt2=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),c2=new THREE.CubeCamera(.05,600,rt2);c2.position.set(...p);this.scene.add(c2);c2.update(this.r,this.scene);this.scene.remove(c2);this.U.tEnv.value=rt2.texture;}
  // luz ambiente (cubo) en un punto de la rejilla
  probe(pg,x,z){const P=this.probes;if(!P||!P.length)return Array(18).fill(.6);const fx=Math.min(pg.nx-1.001,Math.max(0,(x-pg.x0)/pg.st)),fz=Math.min(pg.nz-1.001,Math.max(0,(z-pg.z0)/pg.st)),i=fx|0,j=fz|0,a=fx-i,b=fz-j,o=[];for(let k=0;k<18;k++){const g=(I,J)=>P[(J*pg.nx+I)*18+k];o.push((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b);}return o;}
  pass(m,rt){this.qm.material=m;this.r.setRenderTarget(rt);this.r.render(this.qs,this.qc);}
  render(frame=0){const r=this.r,U=this.U;
    if(this.reflOn){U.uMir.value=-1;this.scene.traverse(o=>{if(o.userData.refl||o.userData.noRefl)o.visible=false;});r.setRenderTarget(this.refl);r.clear();r.render(this.scene,this.cam);this.scene.traverse(o=>{if(o.userData.refl||o.userData.noRefl)o.visible=true;});U.uMir.value=1;}
    r.setRenderTarget(this.main);r.clear();r.render(this.scene,this.cam);
    const D=this.mDown.uniforms;let src=this.main.texture,w=this.W,h=this.H;for(let i=0;i<6;i++){D.t.value=src;D.px.value.set(1/w,1/h);D.th.value=i?0:(this.bloomTh??1.1);this.pass(this.mDown,this.bl[i][0]);src=this.bl[i][0].texture;w=this.bl[i][0].width;h=this.bl[i][0].height;}
    const B=this.mUp.uniforms;for(let i=4;i>=0;i--){B.t.value=src;B.px.value.set(1/this.bl[i+1][0].width,1/this.bl[i+1][0].height);B.b.value=this.bl[i][0].texture;this.pass(this.mUp,this.bl[i][1]);src=this.bl[i][1].texture;}
    const F=this.mFin.uniforms,on=this.ap>0;F.useD.value=on?1:0;if(on){const d=this.mDof.uniforms;d.t.value=this.main.texture;d.D.value.set(this.focus,this.ap*this.H/1080,(this.maxFar??11)*this.H/1080,(this.maxNear??16)*this.H/1080);d.nf.value.set(this.cam.near,this.cam.far);this.pass(this.mDof,this.dof);F.f.value=this.dof.texture;}
    F.t.value=this.main.texture;F.b.value=src;F.sd.value=(frame*37.7)%997;this.pass(this.mFin,null);}
}
