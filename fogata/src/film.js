import * as THREE from 'three';
import {buildWorld,WATER,height} from './world.js';
import {Post} from './post.js';
import {K,ss,lerp,clamp,n1} from './util.js';
import {SHOTS,shotAt} from './shots.js';
import {makeCast} from './cast.js';
const P=new URLSearchParams(location.search),W=+(P.get('w')||1920),H=Math.round(W*9/16);
const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H);document.body.append(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,W/H,.1,1200),w=buildWorld(scene),post=new Post(r,W,H),cast=makeCast(scene,w,H);
w.lake.uniforms.res.value.set(W,H);
const rc=new THREE.PerspectiveCamera();let cur=-1;
window.frame=(t)=>{
  const i=shotAt(t),S=SHOTS[i],c=S.cam(t,t-S.a);
  w.update(t);
  const hh=S.hand??.012;cam.position.set(...c.p);cam.position.x+=n1(t*.55,1)*hh;cam.position.y+=n1(t*.6,2)*hh;const tg=new THREE.Vector3(...c.l);tg.x+=n1(t*.5,3)*hh*1.4;tg.y+=n1(t*.63,4)*hh*1.4;
  if(c.shake){tg.y+=Math.sin(t*70)*c.shake;tg.x+=Math.sin(t*57)*c.shake*.6}
  cam.fov=c.f;cam.updateProjectionMatrix();cam.lookAt(tg);cam.updateMatrixWorld();
  w.sky.uniforms.ss.value=S.star?S.star(t):-1;
  if(i!==cur){cur=i;const m=w.moon,o=S.moon||[0,0,-1,9];m.target.position.set(o[0],o[1],o[2]);m.position.set(o[0]+(S.md?S.md[0]:.34)*40,o[1]+(S.md?S.md[1]:.5)*40,o[2]+(S.md?S.md[2]:-.75)*40);const q=m.shadow.camera;q.left=q.bottom=-o[3];q.right=q.top=o[3];q.near=1;q.far=90;q.updateProjectionMatrix();m.intensity=S.mi??1.35;m.shadow.needsUpdate=true}
  w.moon.shadow.autoUpdate=!!S.moonLive;if(!S.moonLive&&window._ls!==i){w.moon.shadow.needsUpdate=true}window._ls=i;
  w.hemi.intensity=S.hemi??.95;const fl=S.fill||[0,1.3,1.3,2.5];w.fill.position.set(fl[0],fl[1],fl[2]);w.fill.intensity=fl[3]*w.flick;
  cast.update(t,i,S,cam);
  // reflejo del lago: cámara espejo, solo capa lejana
  rc.copy(cam,false);rc.position.y=2*WATER-cam.position.y;const d=new THREE.Vector3();cam.getWorldDirection(d);d.y*=-1;rc.up.set(0,1,0);rc.lookAt(rc.position.clone().add(d));rc.projectionMatrix.copy(cam.projectionMatrix);rc.projectionMatrix.elements[5]*=-1;rc.projectionMatrix.elements[9]*=-1;rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();rc.layers.set(1);rc.updateMatrixWorld();
  const sa=r.shadowMap.enabled;r.setRenderTarget(w.reflRT);r.shadowMap.enabled=false;const gl=r.getContext();const fx=[];scene.traverse(o=>{if(o.isMesh&&o.layers.isEnabled(1)&&o.material.side===0){fx.push(o);o.material.side=2}});r.render(scene,rc);fx.forEach(o=>o.material.side=0);r.shadowMap.enabled=sa;
  r.setRenderTarget(post.main);r.clear();r.render(scene,cam);
  post.run(cam,{t,fi:w.flick*(S.glow??1),fd:c.d,ap:c.a,ex:c.ex??1,mist:S.mist??1,fade:Math.min(ss(0,.7,t),1-ss(24.2,24.95,t))});
};
window.ready=true;
