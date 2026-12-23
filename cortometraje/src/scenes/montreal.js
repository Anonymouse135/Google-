// Llegada: la pista de Montreal con nieve, de madrugada.
import {Stage,look} from '../stage.js';import {ss,mix} from '../chars.js';import {Copos} from '../moviles.js';import {construir} from '../pistas.js';import {avion,luces} from './pista.js';import {rng} from '../tex.js';
const {sin,cos,PI,abs,max,min,exp}=Math;
const S={build(){S.G=construir('mtl');return S;},reparto(){return{};},setup(E){this.st=new Stage(E,{});this.st.pg=this.G.pg;E.U.uFog.value.set(.20,.21,.28);E.U.uFogP.value.set(.0032,25,.5);E.U.uOcc.value=1.2;E.cam.far=4000;this.av=avion(E,{sombra:[5,34,.5]});this.av.hide();E.env([0,14,20],[-1e4,-1e4,-1e4],[1e4,1e4,1e4]);E.reflOn=false;const f=E.mFin.uniforms;f.ex.value=1.75;f.bk.value=.14;f.lift.value.set(.008,.012,.030);f.gain.value.set(.96,1,1.07);f.con.value=.30;f.sat.value=1.05;f.vig.value=.40;E.bloomTh=1.4;
    const r=rng(5);this.q=[...Array(1500)].map(()=>[r(),r(),r(),r(),r()]);this.nieve=new Copos(E,1500,{col:[.95,.98,1.08],b:.15,order:5});this.r=[...Array(520)].map(()=>[r(),r(),r(),r(),r()]);this.rocio=new Copos(E,520,{col:[.62,.66,.76],b:.0,order:4});},
  update(E,t,shot){const s=this.st,cam=E.cam;s.begin();cam.near=.2;const T=t,td=1.75;/* toque */const vz=T=>-215+72*T-4.2*max(0,T-td)**2,z=vz(T),d=max(0,td-T),y=2.7*d+1.1*d*d,pi=-.075*(1-ss(td+.15,td+1.5,T))-.02*ss(td-1.1,td-.2,T)*(1-ss(td,td+.5,T)),g=T>td?.10*exp(-(T-td)*3.2)*sin((T-td)*11):0;
    this.av.put(.5*sin(T*1.3)*min(1,d),y-g,z,.012*sin(T*1.1)*min(1,d),pi,.02*sin(T*1.7)*min(1,d*1.4));const cx=-30,cz=8,sh=.05*exp(-(((z-cz)/40)**2));
    look(cam,[cx+sh*sin(t*57),1.55+sh*sin(t*71+1)+.1*sin(t*.6),cz],[0,3.0+y*.62,min(z+6,cz+230)],mix(33,50,ss(-80,20,z)*(1-ss(45,170,z))),-.012*sin(t));E.focus=max(24,Math.hypot(cx,z-cz));E.ap=70;E.maxFar=3;E.maxNear=9;
    // nieve que cae de lado; al pasar el avión el aire la arrastra
    const px=cam.position.x,pz=cam.position.z,dir=Math.atan2(-cx,z-cz),raf=exp(-(((z-cz-22)/30)**2));const V=this.q;this.nieve.set(i=>{const q=V[i],R=34,fx=(q[0]*R+t*(1.5+q[3]*1.1)+.5*sin(t*(.7+q[4])+q[1]*9)+raf*0+1e3)%R,fy=(q[1]*13-t*(1.25+.8*q[4])+1e3)%13,fz=(q[2]*R+t*(.5+3.4*ss(cz-10,cz+60,z)*ss(0,1,1))+1e3)%R;return[px-R/2+fx,fy-.6,pz-R/2+fz,.035+.045*q[3],.85];});
    // estela blanca que levantan las ruedas y los motores
    this.rocio.set(i=>{const q=this.r[i],born=td+q[0]*3.4,a=t-born;if(a<0||a>1.7)return[0,-50,0,.1,0];const zz=vz(born)-1-9*a*exp(-a),lado=q[1]<.5?-1:1,x=lado*(3.8+(q[2]-.3)*(1.5+6.5*a)),yy=.15+q[3]*(1.2+2.8*a)-.5*a*a;return[x,max(.05,yy),zz+(q[4]-.5)*4,.9+2.9*a,.17*(1-a/1.7)*min(1,a*8)];});
    luces(E,t);s.end();},
};
export default S;
