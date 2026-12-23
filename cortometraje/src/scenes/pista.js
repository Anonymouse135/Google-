// Salida de Bogotá: remolque en plataforma, carrera de despegue y la ciudad encendida abajo.
import * as THREE from 'three';import {Stage,look} from '../stage.js';import {ss,mix} from '../chars.js';import {Movil} from '../moviles.js';import {construir} from '../pistas.js';import {reparto} from './pista_act.js';
const {sin,cos,PI,abs,max,min,exp}=Math;
export function luces(E,t){for(const m of E.objs){if(m.name==='estrobo'){const q=(t+.13)%1.15;m.visible=q<.045||(q>.13&&q<.175);}if(m.name==='balrojo')m.visible=((t+.4)%.92)<.10;}}
export function avion(E,o={}){const pre=E.objs.filter(m=>/^(estrobo|balrojo)$/.test(m.name));const M=new Movil(E,'A',{c:[0,0,1400],...o});M.m.push(...pre);for(const m of pre)m.matrixAutoUpdate=false;return M;}
const S={build(){S.G=construir('bog');return S;},reparto,acto(p){const A=this.AC||(this.AC={});return A[p]||(A[p]=reparto(p));},setup(E){this.st=new Stage(E,{shadow:[.2,.5],sk:.35,ck:.8,gain:5.2,min:.16,tint:[1.04,1,.96]});this.st.pg=this.G.pg;E.U.uFog.value.set(.10,.085,.13);E.U.uOcc.value=1.2;E.cam.far=20000;this.cie=E.objs.filter(m=>m.name==='cielo');this.ciu=E.objs.filter(m=>m.name==='ciudad');this.tierra=E.objs.filter(m=>!/^A:|cielo|ciudad|estrobo|balrojo/.test(m.name));
    this.av=avion(E,{sombra:[5,34,.55]});this.av.hide();E.env([0,14,20],[-1e4,-1e4,-1e4],[1e4,1e4,1e4]);const f=E.mFin.uniforms;f.ex.value=1.9;f.bk.value=.12;f.lift.value.set(.006,.008,.024);f.gain.value.set(1.03,1,1.02);f.con.value=.34;f.sat.value=1.12;f.vig.value=.42;E.bloomTh=1.4;},
  update(E,t,shot){const s=this.st,cam=E.cam;s.begin();cam.near=.2;const aire=shot==='b';this.ciu.forEach(m=>m.visible=aire);this.tierra.forEach(m=>m.visible=!aire);E.reflOn=!aire;
    if(!aire)this.av.s.userData.w=7;
    if(shot==='c'){E.U.uFogP.value.set(.0012,30,.6);this.av.put(1.5,0,-26,.10);look(cam,[3.1-.25*t,1.35,8.2-.10*t],[.9,2.35,-4],38,.003*sin(t));E.focus=8.2;E.ap=46;E.maxFar=3.6;E.maxNear=8;}
    if(shot==='a'){E.U.uFogP.value.set(.0009,40,.6);const T=max(-.5,t),z=-168+66*T+3.2*T*T,rot=ss(1.15,2.0,T),up=max(0,T-1.75),y=.0+7.2*up*up+1.8*up;this.av.put(0,y,z,0,-(.0+.17*rot),.012*sin(T*2.1)*min(1,up));
      const zs=-168+66*(T-.05)+3.2*(T-.05)**2,cx=27,cz=22,sh=.05*exp(-(((z-cz)/36)**2));look(cam,[cx+sh*sin(t*61),1.25+sh*sin(t*73+1),cz],[mix(4,0,rot),3.6+y*.85+1.2*rot,min(zs+9,cz+260)],mix(34,48,ss(-90,20,z)*(1-ss(40,190,z))),.02*sin(t*1.7)*(1-rot));E.focus=max(20,Math.hypot(cx,z-cz));E.ap=60;E.maxFar=3;E.maxNear=6;}
    if(aire){E.U.uFogP.value.set(.00011,900,0);if(this.av.s)this.av.s.userData.w=.001;const v=92,z=v*t,y=5.5*t,ro=-.10-.16*ss(.3,3.6,t);this.av.put(0,y,z,0,-.155+.02*ss(1,4,t),ro);const u=ss(-.5,4.6,t);look(cam,[mix(33,24,u),y+mix(13,6.5,u)+.12*sin(t*1.9),z+mix(33,11,u)],[mix(-3,-5,u),y+mix(-2.2,.8,u),z+mix(-6,-9,u)],mix(43,47,u),-.05+.05*u);E.focus=40;E.ap=30;E.maxFar=1.4;E.maxNear=3;}
    for(const m of this.cie){m.matrixAutoUpdate=false;m.matrix.makeTranslation(aire?cam.position.x:0,aire?cam.position.y-120:0,aire?cam.position.z:0);if(aire)m.matrix.multiply(new THREE.Matrix4().makeScale(8,2.6,8));m.matrixWorldNeedsUpdate=true;}
    luces(E,t);const A=this.acto(shot);for(const k in A)A[k].put(s,k,t,{});s.end();},
};
export default S;
