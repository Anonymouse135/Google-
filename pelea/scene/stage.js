import * as THREE from 'three';
import {G as GU,HAZE,CR,PLD,SUNV,sunDir,hook,palette} from './glob.js';
// escenario simple de la prueba: plaza de losas, ruinas y canon en capas al atardecer
const N3=`float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
function noise3(x,y,z){const h=(a,b,c)=>{let n=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return n-Math.floor(n)},i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const l=(a,b,t)=>a+(b-a)*t;
 return l(l(l(h(i,j,k),h(i+1,j,k),u),l(h(i,j+1,k),h(i+1,j+1,k),u),v),l(l(h(i,j,k+1),h(i+1,j,k+1),u),l(h(i,j+1,k+1),h(i+1,j+1,k+1),u),v),w)}
const fbm=(x,y,z,o=5)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*noise3(x,y,z);x*=2.03;y*=2.03;z*=2.03;x+=5.1;a*=.5}return s};
export async function buildStage(scene,R,Q){
 // niebla con color segun direccion al sol
 THREE.ShaderChunk.fog_pars_vertex='varying vec3 vW;';THREE.ShaderChunk.fog_vertex='vec4 wpf=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpf=instanceMatrix*wpf;\n#endif\nvW=(modelMatrix*wpf).xyz;';
 THREE.ShaderChunk.fog_pars_fragment='varying vec3 vW;\n'+HAZE+PLD;
 THREE.ShaderChunk.fog_fragment='{vec3 q=vW-cameraPosition;float d=length(q);vec3 dir=q/d;float f=1.-exp(-max(d-7.,0.)*fogK*mix(1.,.55,clamp(vW.y/30.,0.,1.)));dir.y=max(dir.y,.02);gl_FragColor.rgb=mix(gl_FragColor.rgb,haze(dir),f);}';
 scene.fog=new THREE.Fog(0xffffff,1,1000);
 // texturas horneadas una vez en GPU
 const bake=(fs,sz)=>{const t=new THREE.WebGLRenderTarget(sz,sz,{type:THREE.UnsignedByteType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false}),s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+N3+fs}));q.frustumCulled=false;s.add(q);R.setRenderTarget(t);R.render(s,new THREE.Camera);R.setRenderTarget(null);t.texture.anisotropy=4;return t.texture};
 // cielo: la paleta cambia con la pelea; las nubes se cierran y al final se apartan
 GU.nz.value=bake('float t(vec2 p,float z){vec2 q=abs(fract(p*.5)*2.-1.);return fb(vec3(q*3.,z));}void main(){gl_FragColor=vec4(fb(vec3(v*7.,1.)),fb(vec3(v*15.,4.)),fb(vec3(v*31.,8.)),ns(vec3(v*60.,3.)));}',1024);GU.nz.value.wrapS=GU.nz.value.wrapT=THREE.MirroredRepeatWrapping;
 const sky=new THREE.Mesh(new THREE.SphereGeometry(800,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:GU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;uniform sampler2D nz;uniform vec4 cloud,part;'+HAZE+`
  float dens(vec2 p){vec2 w=vec2(cloud.z*.0045,cloud.z*.0016);vec3 a=texture2D(nz,p*.105+w).rgb,b=texture2D(nz,p*.31-w*1.7).rgb;float n=a.r*.62+a.g*.22+b.g*.16+b.b*.10;return smoothstep(.78-cloud.x*.50,.98-cloud.x*.42,n);}
  void main(){vec3 D=normalize(d);vec3 c=haze(D);float s=max(dot(D,${SUNV}),0.);vec2 p=D.xz/(max(D.y,0.)+.16);float e=smoothstep(.0,.10,D.y);
   vec2 pc_=part.xy;float r=length(p-pc_),hole=part.w>0.?smoothstep(part.w*.72,part.w*1.12,r+(texture2D(nz,p*.2).g-.5)*.8):1.;
   float n=dens(p)*e*hole,n2=dens(p+normalize(vec2(-.62,-.70))*.22);float lit=clamp(.55+(n-n2)*1.5,0.,1.);
   vec3 warm=haze(normalize(vec3(D.x,.04,D.z)))*1.25+hS*(.16+.75*pow(s,4.)),dark=mix(hB*.95,hA*.34+hC*.55,cloud.y);vec3 cl=mix(dark,warm,lit*mix(.75,.30,cloud.y)+.18*pow(s,3.));
   cl+=flashC*(.35+1.1*n*lit);c=mix(c,cl,clamp(n*mix(.82,.97,cloud.y),0.,1.));if(part.w>0.)c+=vec3(1.,.72,.42)*exp(-abs(r-part.w)*2.2/max(part.w,.3))*part.z*e;gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=9;scene.add(sky);
 const G=26, slab=`
  float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
  vec4 slab(vec2 p){ // junta, id, relieve
   p+=(vec2(ns(vec3(p*1.7,1.)),ns(vec3(p*1.7,9.)))-.5)*.09;float row=floor(p.y/.92),fy=fract(p.y/.92),w=1.15+.75*h1(vec2(row,3.)),x=p.x/w+h1(vec2(row,8.));float col=floor(x),fx=fract(x);
   float e=min(min(fx,1.-fx)*w,min(fy,1.-fy)*.92);float id=h1(vec2(col,row)+.5);return vec4(e,id,fx,fy);}
  float hgt(vec2 p){vec4 s=slab(p);float j=smoothstep(.008,.055,s.x+(ns(vec3(p*9.,4.))-.5)*.045);float n=fb(vec3(p*2.6,s.y*9.));float cr=abs(fb(vec3(p*1.15+s.y*3.,5.))-.5);cr=mix(1.,smoothstep(.0,.010,cr)*.6+.4,smoothstep(.62,.7,s.y));float pit=smoothstep(.62,.75,ns(vec3(p*14.,2.)))*.12;
   return j*(.55+.22*s.y+.20*n-pit)*cr;}`;
 const alb=bake(slab+`void main(){vec2 p=(v-.5)*${G}.;vec4 s=slab(p);float h=hgt(p),n=fb(vec3(p*1.3,3.)),m=fb(vec3(p*7.,8.));vec3 c=mix(vec3(.40,.31,.245),vec3(.60,.485,.37),n*.75+.25*s.y);c*=.72+.56*m;c=mix(c,vec3(.62,.47,.33)*(.8+.4*m),smoothstep(.45,.70,fb(vec3(p*.55,12.)))*.65);c*=mix(.36,1.,smoothstep(.05,.5,h));gl_FragColor=vec4(sqrt(c),1.);}`,4096);
 const nor=bake(slab+`void main(){vec2 p=(v-.5)*${G}.;float e=.0065,a=hgt(p),b=hgt(p+vec2(e,0.)),c=hgt(p+vec2(0.,e));vec3 n=normalize(vec3((a-b)*.085/e*.9,(a-c)*.085/e*.9,1.));gl_FragColor=vec4(n*.5+.5,1.);}`,4096);
 const rA=bake(`void main(){vec3 p=vec3(v*6.,0.);float st=fb(vec3(v.x*2.,v.y*22.,1.)),m=fb(p*3.);vec3 c=mix(vec3(.36,.255,.19),vec3(.62,.46,.33),st*.6+m*.4);c*=.6+.75*fb(p*9.);gl_FragColor=vec4(sqrt(c),1.);}`,1024);
 const rN=bake(`float h(vec2 v){return fb(vec3(v*18.,0.))*.7+fb(vec3(v.x*4.,v.y*40.,1.))*.5;}void main(){float e=.0015,a=h(v),b=h(v+vec2(e,0.)),c=h(v+vec2(0.,e));gl_FragColor=vec4(normalize(vec3((a-b)*.012/e,(a-c)*.012/e,1.))*.5+.5,1.);}`,1024);
 const sq=(m,o={})=>hook(m,{sq:true,...o});
 const U={oc:{value:Array.from({length:16},()=>new THREE.Vector4(0,9,0,.1))}};
 const SAND='vec3 sandc(vec2 p){float a=texture2D(nz,p*.006).r,b=texture2D(nz,p*.021).g,c=texture2D(nz,p*.11).b,r=texture2D(nz,vec2(p.x*.05+p.y*.02,p.y*.42-p.x*.13)).a;vec3 k=mix(vec3(.23,.125,.075),vec3(.42,.265,.165),smoothstep(.34,.66,a*.6+b*.4));k=mix(k,vec3(.17,.095,.065),smoothstep(.56,.72,b)*.7);return k*(.62+.55*c+.22*r);}\n';
 const gm=new THREE.MeshLambertMaterial({map:alb,normalMap:nor,normalScale:new THREE.Vector2(1,1)});
 sq(gm,{un:U,vert:v=>CR+v.replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=crY((modelMatrix*vec4(position,1.)).xz);'),
  frag:f=>'uniform vec4 oc[16];uniform float hot2;\n'+CR+SAND+f.replace('#include <aomap_fragment>',`{float o=1.;for(int i=0;i<16;i++){vec3 q=oc[i].xyz-vW;float d2=dot(q,q)+1e-4;float r=oc[i].w;o*=1.-clamp(q.y/sqrt(d2),0.,1.)*min(1.,r*r/d2)*.85;}reflectedLight.indirectDiffuse*=o*o;reflectedLight.directDiffuse*=mix(1.,o,.35);}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec2 q=abs(vW.xz-vec2(13.,-1.))-vec2(30.,11.);float n0=texture2D(nz,vW.xz*.03).r,n1=texture2D(nz,vW.xz*.16).g;float m=smoothstep(-5.,4.,max(q.x,q.y)+(n0-.5)*22.+(n1-.5)*9.);m=max(m,smoothstep(.58,.70,n1*.6+n0*.4)*.75);m*=.55+.45*smoothstep(.30,.62,n1+m*.3);diffuseColor.rgb=mix(diffuseColor.rgb,sandc(vW.xz),m);normal=normalize(mix(normal,nonPerturbedNormal,m*.8));}
   float cm=crM(vW.xz);if(cm>.01){vec3 gn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));vec3 nt=texture2D(nz,vW.xz*.55).rgb;normal=normalize(mix(normal,gn+(normal-nonPerturbedNormal)*.8,cm*.85));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.215,.16)*(.55+.9*nt.g)*(.7+.6*nt.b),cm*.72);if(hot2>0.){float r=length(vW.xz-vec2(33.2,0.));float rd=1.-abs(texture2D(nz,vW.xz*.21).r-.5)*22.;totalEmissiveRadiance+=vec3(3.4,.75,.10)*hot2*max(rd,0.)*smoothstep(5.2,1.,r);}}`)});
 const g=new THREE.PlaneGeometry(G,G,1,1);g.rotateX(-Math.PI/2);const gf=new THREE.PlaneGeometry(G,G,230,230);gf.rotateX(-Math.PI/2);for(let i=-1;i<=2;i++)for(let j=-1;j<=1;j++){const q=new THREE.Mesh(j==0&&(i==0||i==1)?gf:g,gm);q.position.set(i*G,0,j*G);q.renderOrder=2;q.receiveShadow=true;scene.add(q)}
 // arena lejana
  const sm=hook(new THREE.MeshLambertMaterial({color:0xffffff}),{frag:f=>'uniform sampler2D nz;\n'+SAND+f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\ndiffuseColor.rgb=sandc(vW.xz);')}),sg=new THREE.PlaneGeometry(700,700,120,120);sg.rotateX(-Math.PI/2);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(Math.max(0,Math.abs(x-13)-26),z)+0*x;p.setY(i,-.12+Math.max(0,r-45)*.035*fbm(x*.03,z*.03,1)*2.2-(r<46?1.3:0))}sg.computeVertexNormals()}const sand=new THREE.Mesh(sg,sm);sand.renderOrder=3;scene.add(sand);
 // roca / columnas
 const rm=sq(new THREE.MeshLambertMaterial({map:rA,normalMap:rN,normalScale:new THREE.Vector2(1.3,1.3)}));
 const col=(x,z,h,r,tilt=0,ry=0,jag=1.3)=>{const g=new THREE.CylinderGeometry(r*.93,r,h,64,60),p=g.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(Z,X),R0=Math.hypot(X,Z);if(R0>.01){const dr=((Y+h/2)%.95)/.95,j=Math.exp(-Math.pow(Math.min(dr,1-dr)*18,2))*.05;let f=1-.045*Math.pow(Math.abs(Math.sin(a*9)),.7)-j-.12*Math.max(0,fbm(X*2.2+x,Y*1.6,Z*2.2+z)-.52)*3;p.setX(i,X*f);p.setZ(i,Z*f)}if(Y>h/2-.01)p.setY(i,Y-Math.abs(fbm(X*3+x*3,1,Z*3+z)-.25)*jag)}
   g.computeVertexNormals();const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*h*.42);const m=new THREE.Mesh(g,rm);m.position.set(x,h/2*Math.cos(tilt),z);m.rotation.set(0,ry,tilt);m.castShadow=m.receiveShadow=true;scene.add(m);return m};
 const bgeo=(x,y,z,a,b,c)=>{const g=new THREE.BoxGeometry(a,b,c,14,10,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),e=1-.10*Math.pow(Math.max(Math.abs(X/a*2)*Math.abs(Y/b*2),Math.abs(Y/b*2)*Math.abs(Z/c*2),Math.abs(X/a*2)*Math.abs(Z/c*2)),6),n=(fbm(X*2.3+x,Y*2.3+y,Z*2.3+z)-.5)*.16;p.setXYZ(i,X*e*(1+n),Y*e*(1+n),Z*e*(1+n))}g.computeVertexNormals();return g};const block=(x,y,z,a,b,c,ry=0,rz=0)=>{const m=new THREE.Mesh(bgeo(x,y,z,a,b,c),rm);m.position.set(x,y,z);m.rotation.set(0,ry,rz);m.castShadow=m.receiveShadow=true;scene.add(m);return m};
 col(-7.4,-6.2,5.2,.55);col(-3.4,-7.6,2.3,.55);col(1.6,-8.2,6.1,.58);col(6.2,-6.6,3.6,.55);col(10.6,-8.2,6.6,.6);col(-12.5,-9.5,7,.62);col(4.6,-12.5,6.8,.6);col(-6.8,-14,5.5,.6);
 {const c=col(3.4,-4.9,2.6,.5,0,0,.15);c.rotation.set(Math.PI/2,0,1.15);c.position.set(3.5,.46,-5.6)}
 block(-5.4,.32,-4.7,1.1,.65,.8,.5);block(-1.0,.22,-5.4,.7,.45,.6,1.1,.1);block(8.2,.4,-4.6,1.2,.8,.9,-.3);block(-9.2,.35,-3.6,.9,.7,1.,.2);block(-2.1,.14,-4.4,.35,.28,.3,.7);block(6.0,.12,-4.0,.3,.24,.35,.2);
 // la ruina sigue hacia el este: corredor de la persecucion y patio final
 col(14.6,-6.5,5.6,.55);col(17.4,-9.8,6.6,.6);col(20.6,-6.0,3.1,.55,.05);col(29.2,-7.6,6.9,.58);col(33.6,-9.4,4.1,.55);col(38.4,-8.2,7.2,.6);col(43.6,-6.4,5.1,.55);col(47.5,-9.6,6.6,.6);col(24,-13.5,7.5,.62);col(41,-14.5,8,.62);
 col(13.2,3.9,5.4,.34);col(20.6,3.7,5.8,.34);col(-10.5,4.6,4.6,.55);col(49,3.2,6,.55);
 block(13.0,.34,-4.4,1.1,.7,.9,.4);block(18.8,.25,-4.2,.8,.5,.7,1.2,.1);block(22.4,.4,-5.0,1.2,.8,.9,-.3);block(28.0,.3,-4.9,.9,.6,.8,.9);block(31.4,.42,-5.6,1.3,.85,1.,.2);block(44.5,.35,-3.4,1.,.7,.9,.6);block(46,.3,1.8,.9,.6,.8,.2);block(12.4,.16,2.9,.45,.32,.4,.5);block(18.2,.2,3.1,.5,.4,.45,1.4);
 // arco
 {const X=-1.6,Z=-15,w=3.0,h=4.6;for(const s of[-1,1])for(let k=0;k<5;k++)block(X+s*w,.5+k*.95,Z,1.15,.96,1.2,(rnd()-.5)*.06);for(let k=0;k<9;k++){const a=Math.PI*(k+.5)/9;if(k==6)continue;block(X+Math.cos(a)*w,h+.55+Math.sin(a)*w*.8,Z,1.05,.95,1.15,0,a-Math.PI/2)}}
 for(let i=0;i<90;i++){const x=8+rnd()*42,z=(rnd()<.8?-3.2-rnd()*9:2.6+rnd()*4),s=.05+rnd()*rnd()*.26;block(x,s*.35,z,s*1.3,s*.9,s,rnd()*3)}
 for(let i=0;i<70;i++){const a=rnd()*6.28,r=5.5+rnd()*13,x=Math.cos(a)*r,z=-Math.abs(Math.sin(a)*r)-2.6,s=.05+rnd()*rnd()*.28;block(x,s*.35,z,s*1.3,s*.9,s,rnd()*3)}
 // paredes del canon y mesas en capas
 const wm=sq(new THREE.MeshLambertMaterial({map:rA,color:0xd8a184}));
 const ridge=(z,h,amp,sc,seed,w=520)=>{const nx=260,ny=40,g=new THREE.PlaneGeometry(w,1,nx,ny),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),v=p.getY(i)+.5,m=fbm(x*sc+seed,seed,3,4),st=Math.floor(m*7)/7*.6+m*.4,H=h*(.25+1.35*st)+amp*fbm(x*sc*6,seed,1),led=Math.floor(v*9)/9,y=v*H;p.setXYZ(i,x,y-2,z-(led*.55+v*.45)*H*.55+fbm(x*.09+seed,y*.14,2)*h*.42+fbm(x*.5,y*.5,seed)*h*.05);uv.setXY(i,x*.02,y*.028+seed)}g.computeVertexNormals();const m=new THREE.Mesh(g,wm);m.renderOrder=5;scene.add(m)};
 ridge(-48,17,3,.018,2.3);ridge(-95,38,6,.011,7.7);ridge(-175,70,10,.007,13.1,800);ridge(-300,120,14,.0045,21.4,1200);
 // torres de roca cercanas: dan escala al sobrevuelo
 for(const[x,z,r,h]of[[-36,-4,6,19],[-30,24,5,13],[66,-18,9,30],[74,12,8,24],[24,-36,7,21],[-6,-44,8,20],[52,-34,8,27],[-52,-26,10,30],[50,27,3.2,9]]){const g=new THREE.CylinderGeometry(r*.72,r*1.25,h,72,44,false),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);const v=Y/h+.5,a=Math.atan2(Z,X),n=fbm(Math.cos(a)*1.4+x,v*1.1,Math.sin(a)*1.4+z,4),led=(Math.floor(v*8+n*1.5)/8-v)*.55,f=.62+.85*n+led+.12*(fbm(Math.cos(a)*6+x,v*9,Math.sin(a)*6,3)-.5);p.setXYZ(i,X*f,Y+(v>.98?(n-.5)*h*.16:0),Z*f);uv.setXY(i,a*r*.05,v*h*.035)}g.computeVertexNormals();const m=new THREE.Mesh(g,wm);m.position.set(x,h/2-1,z);m.renderOrder=4;m.receiveShadow=true;scene.add(m)}
 // luces
 const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1);scene.add(hemi);
 const sun=new THREE.DirectionalLight(new THREE.Color(1,.63,.34),6.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=-9;c.right=9;c.top=9;c.bottom=-9;c.near=1;c.far=130;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
 const fill=new THREE.DirectionalLight(new THREE.Color(.55,.5,.85),.55);fill.position.set(3,4,8);scene.add(fill);
 const API={sunDir,bgeo,rm,gm,sq,block,col,fbm,rA,rN,update(t,k,S,tg,pb,pv,hal,film,dist){if(k==0){const q=API.pal=palette(film);sun.color.setRGB(...q.sun);sun.intensity=1;hemi.color.setRGB(...q.sky);hemi.groundColor.setRGB(...q.gnd);fill.intensity=.25+.5*GU.cloud.value.y;const e=Math.min(38,Math.max(9,dist*.62));if(Math.abs(c.right-e)>.2){c.left=c.bottom=-e;c.right=c.top=e;c.updateProjectionMatrix()}}
   const a=hal(k+1,5)*6.283,r=Math.sqrt((k+.5)/S)*.013,u=new THREE.Vector3(0,1,0).cross(sunDir).normalize(),v=sunDir.clone().cross(u),d=sunDir.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(v,Math.sin(a)*r).normalize();
   sun.target.position.set(tg.x,0,tg.z-1.5);sun.position.copy(sun.target.position).addScaledVector(d,60);sun.target.updateMatrixWorld();
   let i=0;for(const P of[pb,pv])for(const[j,r]of[[4,.075],[3,.075],[8,.075],[7,.075],[0,.17],[11,.17],[18,.07],[22,.07]])U.oc.value[i++].set(P[j*3],P[j*3+1]+.045,P[j*3+2],r)}};return API}
