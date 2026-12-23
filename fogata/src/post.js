// Acabado de cine: niebla con luz, profundidad de campo, bloom, tono, grano.
import * as THREE from 'three';
const VS=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{
  constructor(r,w,h){this.r=r;this.w=w;this.h=h;const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    this.main=new THREE.WebGLRenderTarget(w,h,{...o,samples:4,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});
    this.fog=new THREE.WebGLRenderTarget(w,h,o);this.half=new THREE.WebGLRenderTarget(w>>1,h>>1,o);this.dof=new THREE.WebGLRenderTarget(w>>1,h>>1,o);
    this.b=[];for(let i=0;i<6;i++)this.b.push(new THREE.WebGLRenderTarget(w>>(i+1),h>>(i+1),o));this.ub=this.b.slice(0,5).map((b,i)=>new THREE.WebGLRenderTarget(w>>(i+1),h>>(i+1),o));
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
    const M=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false});
    this.mFog=M(`varying vec2 u;uniform sampler2D c,d;uniform mat4 iv;uniform vec3 cp,fp;uniform float t,fi,near,far,mist;
      float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){float z=texture2D(d,u).r;vec4 w=iv*vec4(vec3(u,z)*2.-1.,1.);w.xyz/=w.w;vec3 rd=w.xyz-cp;float D=length(rd);rd/=D;bool sky=z>.99999;float L=min(D,sky?90.:D);vec3 col=texture2D(c,u).rgb;if(!(dot(col,vec3(1.))<400.&&dot(col,vec3(1.))>-1.))col=vec3(0.);
        // niebla baja en movimiento
        float acc=0.;for(int i=0;i<9;i++){float s=min(L,46.)*(float(i)+.5)/9.;vec3 p=cp+rd*s;float n=no(p*vec3(.32,.9,.45)+vec3(t*.16,0.,t*.05))*.65+no(p*vec3(.9,1.7,1.1)-vec3(t*.12,0,0))*.35;float hh=exp(-max(p.y+.2,0.)*1.15);float awa=smoothstep(3.2,8.,length(p.xz));acc+=hh*smoothstep(.36,.85,n)*awa;}acc*=min(L,46.)/9.;
        float f=1.-exp(-acc*.085*mist);if(!sky){float g=1.-exp(-max(D-4.,0.)*.0032);f=1.-(1.-f)*(1.-g);}
        vec3 fc=vec3(.034,.054,.094)*1.5;col=mix(col,fc,clamp(f,0.,1.)*.92);
        vec3 q=cp-fp;float b=dot(rd,q),cc=dot(q,q);float s=1./sqrt(max(cc-b*b,.02));float l=s*(atan((L+b)*s)-atan(b*s));col+=vec3(1.,.36,.09)*l*.0135*fi*exp(-max(cp.y+rd.y*L-3.,0.)*.12);
        gl_FragColor=vec4(col,D);}`,{c:null,d:null,iv:new THREE.Matrix4(),cp:new THREE.Vector3(),fp:new THREE.Vector3(0,.7,0),t:0,fi:1,near:.1,far:1000,mist:1});
    const COC=`uniform float fd,ap;float coc(float d){d=max(d,.05);return clamp(ap*(d-fd)/d,-1.,1.)*(d>200.?.10:1.);}`;
    this.mHalf=M(COC+`varying vec2 u;uniform sampler2D c;uniform vec2 px;void main(){vec4 s=vec4(0);float m=1e9;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 a=texture2D(c,u+(vec2(i,j)-.5)*px);a.rgb=min(a.rgb,vec3(14.));s.rgb+=a.rgb*.25;m=min(m,a.a);}gl_FragColor=vec4(s.rgb,coc(m));}`,{c:null,px:new THREE.Vector2(1/w,1/h),fd:5,ap:.5});
    this.mDof=M(`varying vec2 u;uniform sampler2D c;uniform vec2 px;uniform float R;void main(){vec4 o=texture2D(c,u);vec3 s=o.rgb;float W=1.;float mb=abs(o.a);float fg=0.;for(int i=1;i<130;i++){float f=float(i),r=sqrt(f/130.)*R,a=f*2.39996;vec2 q=u+vec2(cos(a),sin(a))*r*px;vec4 k=texture2D(c,q);float cr=abs(k.a)*R;if(k.a>o.a)cr=min(cr,abs(o.a)*R*1.2);float w=smoothstep(r-1.2,r+1.2,cr);w*=1.+.35*dot(k.rgb,vec3(.33));s+=k.rgb*w;W+=w;if(k.a<0.)fg+=w;}gl_FragColor=vec4(s/W,clamp(max(mb*R/2.2,fg/9.),0.,1.));}`,{c:null,px:new THREE.Vector2(2/w,2/h),R:13});
    this.mDown=M(`varying vec2 u;uniform sampler2D c;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float w=(i==0?2.:1.)*(j==0?2.:1.);vec3 a=min(texture2D(c,u+vec2(i,j)*px).rgb,vec3(20.));if(th>0.){float l=max(a.r,max(a.g,a.b));a*=max(l-th,0.)/max(l,1e-4);}s+=a*w;}gl_FragColor=vec4(s/16.,1.);}`,{c:null,px:new THREE.Vector2(),th:0});
    this.mUp=M(`varying vec2 u;uniform sampler2D c,p;uniform vec2 px;void main(){vec3 s=vec3(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float w=(i==0?2.:1.)*(j==0?2.:1.);s+=texture2D(c,u+vec2(i,j)*px).rgb*w;}gl_FragColor=vec4(texture2D(p,u).rgb+s/16.*.95,1.);}`,{c:null,p:null,px:new THREE.Vector2()});
    this.mOut=M(`varying vec2 u;uniform sampler2D c,dof,bl;uniform float t,ex,fade;uniform vec2 res;
      vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec2 e=(u-.5);float r2=dot(e,e);vec3 a=texture2D(c,u).rgb;vec4 d=texture2D(dof,u);vec3 col=mix(a,d.rgb,smoothstep(.15,.9,d.a));vec2 ca=e*r2*.006;col.r=mix(col.r,mix(texture2D(c,u+ca).r,texture2D(dof,u+ca).r,smoothstep(.15,.9,d.a)),.7);col.b=mix(col.b,mix(texture2D(c,u-ca).b,texture2D(dof,u-ca).b,smoothstep(.15,.9,d.a)),.7);
        col+=texture2D(bl,u).rgb*.062;col*=ex;col*=1.-r2*.95;col=aces(col*1.35);col=pow(col,vec3(1./2.2));float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,1.07);col+=vec3(-.006,.0,.014)*(1.-l);
        col+=(h(u*res+fract(t*7.13)*431.)-.5)*.030*(1.-l*.6);gl_FragColor=vec4(col*fade,1.);}`,{c:null,dof:null,bl:null,t:0,ex:1,fade:1,res:new THREE.Vector2(w,h)});
  }
  pass(m,rt){this.q.material=m;this.r.setRenderTarget(rt);this.r.render(this.sc,this.cam)}
  run(cam,o){const F=this.mFog.uniforms;F.c.value=this.main.texture;F.d.value=this.main.depthTexture;F.iv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);F.cp.value.copy(cam.position);F.t.value=o.t;F.fi.value=o.fi;F.mist.value=o.mist??1;this.pass(this.mFog,this.fog);
    const H=this.mHalf.uniforms;H.c.value=this.fog.texture;H.fd.value=o.fd;H.ap.value=o.ap;this.pass(this.mHalf,this.half);this.mDof.uniforms.c.value=this.half.texture;this.mDof.uniforms.R.value=13*this.h/1080;this.pass(this.mDof,this.dof);
    let s=this.dof.texture,w=this.w/2,h=this.h/2;const D=this.mDown.uniforms;for(let i=0;i<6;i++){D.c.value=s;D.px.value.set(1/w,1/h);D.th.value=i?0:.75;this.pass(this.mDown,this.b[i]);s=this.b[i].texture;w=this.b[i].width;h=this.b[i].height}
    const U=this.mUp.uniforms;let p=this.b[5];for(let i=4;i>=0;i--){U.c.value=p.texture;U.p.value=this.b[i].texture;U.px.value.set(1/p.width,1/p.height);this.pass(this.mUp,this.ub[i]);p=this.ub[i]}
    const O=this.mOut.uniforms;O.c.value=this.fog.texture;O.dof.value=this.dof.texture;O.bl.value=p.texture;O.t.value=o.t;O.ex.value=o.ex??1;O.fade.value=o.fade??1;this.pass(this.mOut,null)}
}
