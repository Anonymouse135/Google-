// Escenario 3D: bosque, lago, montañas, cielo, fogata. Todo generado por código.
import * as THREE from 'three';
import {rng,fbm,vnoise,lerp,clamp,ss} from './util.js';

export const WATER=-.34;
export const MOON=new THREE.Vector3(.34,.36,-.87).normalize();
export function height(x,z){
  const r=Math.hypot(x,z);
  let h=(fbm(x*.16+9,z*.16+4,4)-.5)*1.5+(fbm(x*.9,z*.9,3)-.5)*.16;
  const flat=1-ss(4.2,7.5,r);
  const path=x<0?(1-ss(.9,2.6,Math.abs(z-1.2))):0;
  h*=1-Math.max(flat,path*.97);
  const shore=ss(-5.6,-9.5,z+(fbm(x*.25,3,2)-.5)*2.4);
  h=lerp(h,-1.3,shore);
  if(z>7)h+=(z-7)*.05;
  return h;
}
const wrapDraw=(S,x,y,m,f)=>{for(const dx of[-S,0,S])for(const dy of[-S,0,S])if(x+dx>-m&&x+dx<S+m&&y+dy>-m&&y+dy<S+m)f(x+dx,y+dy)};
function normalFrom(cv,k,wrapY=true){const W=cv.width,H=cv.height,d=cv.getContext('2d').getImageData(0,0,W,H).data;
  const o=new Uint8Array(W*H*4),g=(x,y)=>d[(((y+H)%H)*W+((x+W)%W))*4];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let nx=(g(x-1,y)-g(x+1,y))/255*k,ny=(g(x,y+1)-g(x,y-1))/255*k,l=1/Math.hypot(nx,ny,1),i=(y*W+x)*4;
    o[i]=(nx*l*.5+.5)*255;o[i+1]=(ny*l*.5+.5)*255;o[i+2]=(l*.5+.5)*255;o[i+3]=255}
  const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer),W,H),0,0);return c}
function tex(cv,srgb,rx=1,ry=1){const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};

function forestFloor(){ // suelo: tierra, agujas de pino, hojas, ramitas, piedritas
  const S=2048,R=rng(5),[a,A]=mk(S,S),[h,H]=mk(S,S);
  const im=A.createImageData(S,S),ih=H.createImageData(S,S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/S*8,y/S*8,6,8),m=fbm(x/S*24+3,y/S*24,4,24),i=(y*S+x)*4;
    const v=.55+n*.6+m*.35;im.data[i]=58*v;im.data[i+1]=44*v;im.data[i+2]=32*v;im.data[i+3]=255;
    ih.data[i]=ih.data[i+1]=ih.data[i+2]=40+n*70+m*40;ih.data[i+3]=255}
  A.putImageData(im,0,0);H.putImageData(ih,0,0);A.lineCap=H.lineCap='round';
  const blob=(n,f)=>{for(let i=0;i<n;i++){const x=R()*S,y=R()*S,q=[R(),R(),R(),R(),R()];wrapDraw(S,x,y,60,(X,Y)=>f(X,Y,q))}};
  blob(420,(x,y,q)=>{const r=4+q[0]*q[0]*17,v=70+q[1]*70;for(const[c,f]of[[A,`rgb(${v},${v*.95},${v*.88})`],[H,`rgba(255,255,255,.75)`]]){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,r*(.6+q[2]*.35),q[3]*6,0,7);c.fill()}});
  const needles=(n,l,al)=>blob(n,(x,y,q)=>{const an=q[0]*6.283,L=l*(.6+q[1]*.7),b=(q[2]-.5)*L*.35,v=.45+q[3]*.9;
    const c=q[4]<.72?[122,78,44]:q[4]<.9?[88,72,40]:[70,84,44];
    for(const[C,f,w]of[[H,`rgba(${120+q[3]*135|0},0,0,1)`,2.6],[A,`rgba(${c[0]*v|0},${c[1]*v|0},${c[2]*v|0},${al})`,2.1]]){if(C===H){const u=110+q[3]*145|0;C.strokeStyle=`rgb(${u},${u},${u})`}else C.strokeStyle=f;C.lineWidth=w;
      C.beginPath();C.moveTo(x-Math.cos(an)*L/2,y-Math.sin(an)*L/2);C.quadraticCurveTo(x-Math.sin(an)*b,y+Math.cos(an)*b,x+Math.cos(an)*L/2,y+Math.sin(an)*L/2);C.stroke()}});
  needles(17000,42,.9);
  blob(520,(x,y,q)=>{const s=11+q[0]*17,an=q[1]*6.28;const c=q[2]<.5?[134,84,38]:q[2]<.8?[112,58,30]:[104,92,46],v=.5+q[3]*.7;
    for(const C of[H,A]){C.save();C.translate(x,y);C.rotate(an);C.fillStyle=C===H?`rgb(${190+q[3]*60|0},${190+q[3]*60|0},${190+q[3]*60|0})`:`rgb(${c[0]*v|0},${c[1]*v|0},${c[2]*v|0})`;
      C.beginPath();C.moveTo(-s,0);C.quadraticCurveTo(-s*.2,-s*.75,s,0);C.quadraticCurveTo(-s*.2,s*.75,-s,0);C.fill();C.strokeStyle=C===H?'#999':'rgba(40,20,8,.6)';C.lineWidth=1.4;C.beginPath();C.moveTo(-s,0);C.lineTo(s,0);C.stroke();C.restore()}});
  needles(9000,46,1);
  blob(150,(x,y,q)=>{const an=q[0]*6.28,L=22+q[1]*38;for(const C of[H,A]){C.strokeStyle=C===H?'#fff':`rgb(${60+q[2]*50|0},${44+q[2]*36|0},${32+q[2]*26|0})`;C.lineWidth=4+q[3]*4;C.beginPath();C.moveTo(x-Math.cos(an)*L,y-Math.sin(an)*L);C.lineTo(x+Math.cos(an+.2)*L,y+Math.sin(an+.2)*L);C.stroke()}});
  return[a,normalFrom(h,2.6)];
}
function barkTex(){ // corteza de pino: placas verticales con grietas
  const W=512,H=1024,[a,A]=mk(W,H),[h,Hc]=mk(W,H),im=A.createImageData(W,H),ih=Hc.createImageData(W,H);
  const cx=13,cy=7,R=rng(12),pt=[];for(let i=0;i<cx*cy;i++)pt.push([R(),R(),R()]);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const wx=x/W*cx+(fbm(x/W*6,y/H*8,3,0)-.5)*2.6*Math.sin(Math.PI*x/W),wy=y/H*cy+(vnoise(x/W*16,y/H*16,16)-.5)*1.5;
    let f1=9,f2=9,id=0;const i0=Math.floor(wx),j0=Math.floor(wy);
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=((j0+j+cy)%cy)*cx+((i0+i+cx)%cx),dx=i0+i+pt[k][0]-wx,dy=(j0+j+pt[k][1]-wy)*.75,d=Math.hypot(dx,dy);if(d<f1){f2=f1;f1=d;id=pt[k][2]}else if(d<f2)f2=d}
    const e=ss(.02,.3,f2-f1),n=fbm(x/W*16,y/H*24,4,0),s=fbm(x/W*56,y/H*9+fbm(x/W*8,y/H*8,2)*1.5,3,0),v=(.42+.58*e)*(.45+.6*n+.6*s)*(.85+id*.25),i=(y*W+x)*4;
    im.data[i]=104*v;im.data[i+1]=78*v;im.data[i+2]=62*v;im.data[i+3]=255;
    const q=e*85+n*85+s*80;ih.data[i]=ih.data[i+1]=ih.data[i+2]=q;ih.data[i+3]=255}
  A.putImageData(im,0,0);Hc.putImageData(ih,0,0);return[a,normalFrom(h,3.4)];
}
function branchTex(){ // rama de abeto con miles de agujas
  const W=1024,H=512,[c,g]=mk(W,H),R=rng(31);g.lineCap='round';
  const twig=(x0,y0,an,L,w)=>{const x1=x0+Math.cos(an)*L,y1=y0+Math.sin(an)*L;g.strokeStyle='#4a3627';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
    const n=L*1.15|0;for(let i=0;i<n;i++){const u=i/n,s=i%2?1:-1,a=an+s*(.55+R()*.65),l=(17+R()*13)*(1-u*.45),v=.55+R()*.75;g.strokeStyle=`rgb(${46*v|0},${74*v|0},${44*v|0})`;g.lineWidth=2;const x=lerp(x0,x1,u),y=lerp(y0,y1,u);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}};
  for(let i=0;i<30;i++){const u=.05+i/30*.9,x=u*W*.93+8,s=i%2?1:-1,L=(1-u)*190*(.75+R()*.45)+46;twig(x,H/2,s*(.75+R()*.3),L,4);if(L>100)twig(x+L*.35,H/2+s*L*.38,s*.35,L*.5,3)}
  twig(4,H/2,0,W*.93,8);return c;
}
function farTreeTex(){const W=1024,H=512,[c,g]=mk(W,H),R=rng(77);
  for(let k=0;k<4;k++){const cx=k*256+128;for(let y=12;y<H;y+=3){const u=y/H,w=(u*92+3)*(.72+.5*((y%34)/34))*(.75+R()*.5);const v=.5+R()*.6;g.fillStyle=`rgb(${26*v|0},${42*v|0},${36*v|0})`;
      for(let i=0;i<9;i++){const X=cx+(R()*2-1)*w;g.beginPath();g.ellipse(X,y,9,3,(X-cx)/w*.6,0,7);g.fill()}}}
  return c}

export function buildWorld(scene){
  const W={upd:[]},R=rng(2024);
  const [fa,fn]=forestFloor(),[ba,bn]=barkTex();
  // ---- terreno
  {const g=new THREE.PlaneGeometry(64,40,420,270);g.rotateX(-Math.PI/2);g.translate(-6,0,4);const p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,height(x,z)+(fbm(x*3,z*3,2)-.5)*.035);
      const m=fbm(x*.55,z*.55,4),r=Math.hypot(x,z),wet=ss(-6.2,-7.6,z),path=x<-2?1-ss(.35,1.1,Math.abs(z-1.2)):0,ash=1-ss(.5,1.15,r+m*.3);let v=(.62+m*.8)*(1-wet*.5)*(1+path*.35)*(1-ash*.75);
      col.push(v,v*(1+.12*(m-.5)),v*(1-.1*path))}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2.7,p.getZ(i)/2.7);
    const m=new THREE.MeshStandardMaterial({map:tex(fa,1),normalMap:tex(fn),normalScale:new THREE.Vector2(1.1,1.1),roughness:.92,vertexColors:true});
    const o=new THREE.Mesh(g,m);o.receiveShadow=true;scene.add(o)}
  const bark=new THREE.MeshStandardMaterial({map:tex(ba,1),normalMap:tex(bn),normalScale:new THREE.Vector2(1.6,1.6),roughness:.95});
  // ---- pinos
  const btex=tex(branchTex(),1);btex.wrapS=btex.wrapT=THREE.ClampToEdgeWrapping;
  const fol=new THREE.MeshStandardMaterial({map:btex,alphaTest:.42,side:2,roughness:.85,color:0xdfe8d8});
  const trees=[];
  const add=(x,z,s=1,low=3.2)=>trees.push({x,z,s,low});
  // cercanos puestos a mano: enmarcan la fogata y el sendero
  add(-5.1,-3.4,1.15,3.1);add(-6.6,-1.6,1,3.6);add(-7.4,-4.4,1.25,2.2);add(4.9,-3.9,1.2,2.9);add(6.6,-2.2,1.05,3.4);add(7.6,-5,1.3,2);add(5.9,.4,1,3.6);add(-5.8,2.9,1.05,3.5);
  add(-18.9,3.9,.9,3.8);add(-16.7,4.9,.8,3.9);
  add(-20.5,-1.4,1,2.6);add(-17.2,-2.3,1.2,3.2);add(-14.1,-1.2,.85,3.4);add(-12.0,-3.4,1.2,2.6);add(-9.6,-1.3,.95,3.2);
  for(let i=0;i<900&&trees.length<66;i++){const x=-34+R()*62,z=-6.4+R()*24;if(Math.hypot(x,z)<6.6)continue;if(x<2&&Math.abs(z-1.2)<1.9)continue;if(z>1.8&&z<13&&x>-22&&x<7)continue;if(z<-2&&x>-4.6&&x<4.5)continue;
    if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<1.9))continue;add(x,z,.8+R()*.6,z<-3?1.6+R()*2:2.8+R()*1.4)}
  const mats=[],M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Eu=new THREE.Euler();
  for(const t of trees){const H=11+R()*6,r0=.15+.085*t.s,y0=height(t.x,t.z)-.15,g=new THREE.CylinderGeometry(r0*.22,r0,H,14,26);
    const p=g.attributes.position,lx=(R()-.5)*.5,lz=(R()-.5)*.4,sd=R()*50;
    for(let i=0;i<p.count;i++){const y=p.getY(i)+H/2,u=y/H,an=Math.atan2(p.getZ(i),p.getX(i)),fl=1+.9*Math.exp(-y*3.2)*(.55+.45*Math.sin(an*4+sd))+(vnoise(an*2+sd,y*2)-.5)*.14;
      p.setXYZ(i,p.getX(i)*fl+lx*u*u*3+Math.sin(y*.5+sd)*.05*Math.min(1,y),y,p.getZ(i)*fl+lz*u*u*3)}
    const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*H/1.15);
    g.computeVertexNormals();const o=new THREE.Mesh(g,bark);o.position.set(t.x,y0,t.z);o.rotation.y=R()*6;o.castShadow=o.receiveShadow=true;scene.add(o);
    const n=74*t.s|0;for(let i=0;i<n;i++){const u=i/n,y=lerp(t.low,H*.985,Math.pow(u,.9)),L=(1-Math.pow(y/H,1.5))*2.5*t.s*(.7+R()*.5)+.35,az=i*2.399+R()*.5;
      Eu.set((R()-.5)*.9,az,lerp(-.42,.35,y/H)+(R()-.5)*.2,'YXZ');Q.setFromEuler(Eu);const u2=y/H;
      M.compose(new THREE.Vector3(t.x+lx*u2*u2*3,y0+y,t.z+lz*u2*u2*3),Q,new THREE.Vector3(L,L,L*.9));mats.push(M.clone())}}
  {const q=new THREE.PlaneGeometry(1,.56,5,2);q.rotateX(-Math.PI/2);q.translate(.5,0,0);const q2=q.clone();q2.rotateX(1.25);const pos=[],uv=[],nor=[],idx=[];let o=0;
    for(const G of[q,q2]){const p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);pos.push(x,p.getY(i)-x*x*.2-Math.abs(p.getZ(i))*.18,p.getZ(i));uv.push(G.attributes.uv.getX(i),G.attributes.uv.getY(i));nor.push(.35,.9,p.getZ(i))}for(const i of G.index.array)idx.push(i+o);o+=p.count}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
    const im=new THREE.InstancedMesh(g,fol,mats.length);mats.forEach((m,i)=>{im.setMatrixAt(i,m);const v=.6+R()*.7;im.setColorAt(i,new THREE.Color(v,v,v*.95))});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}
  // ---- hierba, helechos, piedras
  {const N=26000,g=new THREE.PlaneGeometry(.011,.17,1,3);g.translate(0,.085,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.17;p.setX(i,p.getX(i)*(1-y*.9));p.setZ(i,y*y*.07)}
    const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,.9,.4);
    const m=new THREE.MeshStandardMaterial({color:0x5d6b34,side:2,roughness:.8}),im=new THREE.InstancedMesh(g,m,N);let k=0;
    for(let i=0;i<N*14&&k<N;i++){const x=-24+R()*34,z=-7.2+R()*13.6,r=Math.hypot(x,z),d=fbm(x*.8+40,z*.8,3);if(r<2.7&&R()>.012)continue;if(x<-1&&Math.abs(z-1.2)<.55&&R()>.05)continue;if(d<.5&&R()>.05)continue;
      Eu.set((R()-.5)*.6,R()*6.28,(R()-.5)*.6);Q.setFromEuler(Eu);const s=.55+R()*1.15;M.compose(new THREE.Vector3(x,height(x,z)-.01,z),Q,new THREE.Vector3(1,s,s));im.setMatrixAt(k,M);const v=.45+R()*.8;im.setColorAt(k,new THREE.Color(v*1.05,v,v*.7));k++}
    im.count=k;im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}
  {const m=fol.clone();m.color.set(0xbfe090);const list=[];const fern=(x,z,s)=>{const n=9;for(let i=0;i<n;i++){Eu.set(0,i/n*6.28+R()*.5,.75+R()*.35,'YXZ');Q.setFromEuler(Eu);const L=s*(.45+R()*.25);M.compose(new THREE.Vector3(x,height(x,z),z),Q,new THREE.Vector3(L,L,L*.6));list.push(M.clone())}};
    [[-4.4,-1.9,1],[4.3,-2.2,1.1],[3.9,1.3,.9],[-4.5,2.1,.9],[-3.6,-3.5,1],[3.2,-4.1,1],[-13.4,2.75,1.1],[-16.6,2.9,1],[-10.9,2.8,1.1],[-15,-.6,1],[-12.8,-.7,1],[-18.9,-.5,1.1],[-10.8,-.5,.9]].forEach(a=>fern(...a));
    for(let i=0;i<70;i++){const x=-24+R()*33,z=-6+R()*8;if(Math.hypot(x,z)<4.4||(x<0&&Math.abs(z-1.2)<1.1))continue;fern(x,z,.7+R()*.5)}
    const q=new THREE.PlaneGeometry(1,.5,7,2);q.rotateX(-Math.PI/2);q.translate(.5,0,0);const p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,-x*x*x*.95-Math.abs(p.getZ(i))*.2);n.setXYZ(i,.2,.95,.1)}
    const im=new THREE.InstancedMesh(q,m,list.length);list.forEach((a,i)=>im.setMatrixAt(i,a));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}
  const rockM=new THREE.MeshStandardMaterial({color:0x8b8580,normalMap:tex(bn,0,.8,.5),normalScale:new THREE.Vector2(.7,.7),roughness:.88});
  const rock=(x,y,z,s,sd)=>{const g=new THREE.SphereGeometry(1,30,22),p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=fbm(v.x*1.3+sd,v.y*1.3+v.z*1.7+sd,3);const q=.72+n*.6;p.setXYZ(i,v.x*q,clamp(v.y*q,-.6,.80)*.8,v.z*q)}
    g.computeVertexNormals();const o=new THREE.Mesh(g,rockM);o.position.set(x,y,z);o.scale.set(s,s*.85,s*(.8+(sd%1)*.3));o.rotation.set(0,sd*3,0);o.castShadow=o.receiveShadow=true;scene.add(o)};
  for(let i=0;i<13;i++){const a=i/13*6.283+R()*.12,r=.66+R()*.05;rock(Math.cos(a)*r,.05,Math.sin(a)*r,.125+R()*.045,R()*30)}
  [[-4.6,-5.7,.6],[-2.2,-6.7,.42],[1.2,-6.9,.5],[3.4,-6.2,.7],[4.1,-5.6,.35],[-3.4,-6.4,.3],[-16.4,.05,.3],[-11.3,2.6,.28]].forEach(a=>rock(a[0],height(a[0],a[1])+.05,a[1],a[2],R()*40));
  // ---- troncos para sentarse
  const endM=new THREE.MeshStandardMaterial({color:0xb08a5c,roughness:.8});
  {const[c,g]=mk(256,256);g.fillStyle='#a57f52';g.fillRect(0,0,256,256);for(let r=4;r<150;r+=4+R()*3){g.strokeStyle=`rgba(74,44,20,${.25+R()*.5})`;g.lineWidth=1+R()*1.6;g.beginPath();for(let a=0;a<=6.4;a+=.1){const q=r*(1+.05*Math.sin(a*3+1)+.02*Math.sin(a*7));g.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q)}g.stroke()}
    endM.map=tex(c,1);endM.color.set(0xffffff)}
  const log=(x,z,L,r,ry)=>{const g=new THREE.CylinderGeometry(r,r*1.05,L,30,24,false),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),q=1+(vnoise(a*2+x,p.getY(i)*2.2)-.5)*.13;p.setX(i,p.getX(i)*q);p.setZ(i,p.getZ(i)*q)}
    const uv=g.attributes.uv,n0=31*25;for(let i=0;i<n0;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*L/1.1);g.computeVertexNormals();
    const o=new THREE.Mesh(g,[bark,endM,endM]);o.rotation.order='YXZ';o.rotation.set(0,ry,Math.PI/2);o.position.set(x,r*.9,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o};
  log(-.05,-2.42,5.2,.225,0);log(-3.25,-1.0,1.5,.215,.95);log(3.35,-.55,1.5,.2,-1.0);
  // raíz atravesada en el sendero (donde se atora la maleta)
  {const c=new THREE.CatmullRomCurve3([[-14.1,-.1,-.9],[-14.0,.05,.2],[-14.02,.085,.9],[-13.98,.075,1.4],[-14.08,.05,2.1],[-14.0,-.1,2.9]].map(a=>new THREE.Vector3(...a)));
    const g=new THREE.TubeGeometry(c,60,.055,12);const o=new THREE.Mesh(g,bark);o.castShadow=o.receiveShadow=true;scene.add(o);W.rootX=-14.0}
  // ---- carpa con luz por dentro
  {const g=new THREE.Group(),L=2.3,w=1.25,h=1.42,[c,x]=mk(512,512);const gr=x.createRadialGradient(256,400,20,256,330,330);gr.addColorStop(0,'#ffd28a');gr.addColorStop(.45,'#d98a3c');gr.addColorStop(1,'#6e3b1c');x.fillStyle=gr;x.fillRect(0,0,512,512);
    x.strokeStyle='rgba(60,28,10,.55)';x.lineWidth=3;for(let i=1;i<6;i++){x.beginPath();x.moveTo(i*85,0);x.lineTo(i*85,512);x.stroke()}
    const[n,nx]=mk(512,512),id=nx.createImageData(512,512);for(let j=0;j<512;j++)for(let i=0;i<512;i++){const v=fbm(i/90,j/22+Math.sin(i/60)*2,4)*255,k=(j*512+i)*4;id.data[k]=id.data[k+1]=id.data[k+2]=v;id.data[k+3]=255}nx.putImageData(id,0,0);
    const m=new THREE.MeshStandardMaterial({color:0xc8813f,emissive:0xffffff,emissiveMap:tex(c,1),emissiveIntensity:.40,side:2,roughness:.8,normalMap:tex(normalFrom(n,3)),normalScale:new THREE.Vector2(.8,.8)});
    const side=s=>{const q=new THREE.PlaneGeometry(L,1,16,12),p=q.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i)+.5,sag=Math.sin(v*Math.PI)*.07;p.setXYZ(i,s*(w*(1-v)-sag),h*v-Math.pow(Math.sin((u/L+.5)*Math.PI),1)*.05*v,u)}q.computeVertexNormals();const o=new THREE.Mesh(q,m);o.castShadow=true;g.add(o)};side(1);side(-1);
    const f=new THREE.Shape();f.moveTo(-w,0);f.lineTo(0,h);f.lineTo(w,0);f.lineTo(.42,0);f.quadraticCurveTo(.1,.6,0,h*.86);f.quadraticCurveTo(-.1,.6,-.42,0);const fg=new THREE.ShapeGeometry(f,12);const uu=fg.attributes.uv,pp=fg.attributes.position;for(let i=0;i<uu.count;i++)uu.setXY(i,pp.getX(i)/w/2+.5,pp.getY(i)/h);const fr=new THREE.Mesh(fg,m);fr.position.z=L/2-.02;g.add(fr);
    const ins=new THREE.Mesh(new THREE.PlaneGeometry(w*1.9,h*.95),new THREE.ShaderMaterial({side:2,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;void main(){float d=length(p-vec2(.12,.62));gl_FragColor=vec4(mix(vec3(1.25,.62,.22),vec3(.16,.06,.02),smoothstep(.05,.95,d)),1.);}`}));ins.position.set(0,h*.42,-.7);const tri=new THREE.Shape();tri.moveTo(-w*.95,0);tri.lineTo(0,h*.96);tri.lineTo(w*.95,0);ins.geometry=new THREE.ShapeGeometry(tri);ins.position.set(0,0,-.9);g.add(ins);
    g.position.set(3.75,.01,-3.55);g.rotation.y=-.62;scene.add(g);const l=new THREE.PointLight(0xffa850,2.6,7,2);l.position.set(3.4,.7,-2.7);scene.add(l)}
  // ---- guirnalda de bombillos
  {const a=new THREE.Vector3(-5.0,3.05,-3.3),b=new THREE.Vector3(4.75,3.2,-3.8),pts=[];for(let i=0;i<=60;i++){const u=i/60,p=a.clone().lerp(b,u);p.y-=Math.sin(u*Math.PI)*.62+Math.abs(Math.sin(u*Math.PI*3))*0;pts.push(p)}
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.007,5),new THREE.MeshStandardMaterial({color:0x15120f})));
    const g=new THREE.SphereGeometry(.034,12,10),n=17;W.bulbs=[];for(let i=1;i<n;i++){const m=new THREE.MeshBasicMaterial({color:new THREE.Color(4,2.1,.75)}),o=new THREE.Mesh(g,m);o.position.copy(pts[Math.round(i/n*60)]);o.position.y-=.055;scene.add(o);W.bulbs.push(m)}}
  // ---- lejanos: montañas, bosque del otro lado, cielo, lago (capa 1 = se refleja)
  const far=o=>{o.layers.enable(1);scene.add(o);return o};
  {const g=new THREE.PlaneGeometry(1500,420,420,120);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),u=(z+210)/420;let r=0,a=1,fx=x*.0052+3.1,fz=z*.0075+7;for(let o=0;o<6;o++){r+=a*(1-Math.abs(vnoise(fx,fz)*2-1));fx=fx*2.03+1.7;fz=fz*2.03;a*=.48}
      const pk=.55+.75*Math.exp(-Math.pow((x+150)/170,2))+.4*Math.exp(-Math.pow((x-330)/150,2));p.setY(i,(r*r*62*pk)*Math.sin(clamp(1-u)*Math.PI*.5+.02)*ss(1,.55,u)-6)}
    g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){const sn=ss(62,120,p.getY(i)+(fbm(p.getX(i)*.05,p.getZ(i)*.05,3)-.5)*46)*ss(.45,.75,n.getY(i));col.push(lerp(.05,.82,sn),lerp(.065,.88,sn),lerp(.075,1,sn))}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const o=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexColors:true,uniforms:{L:{value:new THREE.Vector3(.75,.5,.15).normalize()}},
      vertexShader:`varying vec3 c,n;varying float y;void main(){c=color;n=normal;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform vec3 L;varying vec3 c,n;varying float y;void main(){float d=max(dot(normalize(n),L),0.);vec3 k=c*(vec3(.03,.048,.09)+vec3(.34,.47,.70)*d);k=mix(vec3(.030,.052,.10),k,smoothstep(-8.,70.,y)*.85+.1);gl_FragColor=vec4(k,1.);}`}));
    o.position.set(0,0,-300);far(o)}
  {const t=tex(farTreeTex(),1);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const N=620,g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const va=new Float32Array(N);
    const m=new THREE.ShaderMaterial({uniforms:{map:{value:t}},vertexShader:`attribute float v;varying vec2 u;varying float k,h;void main(){u=vec2((uv.x+v)/4.,uv.y);vec4 w=instanceMatrix*vec4(position,1.);k=smoothstep(-58.,-90.,w.z);h=uv.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`uniform sampler2D map;varying vec2 u;varying float k,h;void main(){vec4 c=texture2D(map,u);if(c.a<.5)discard;vec3 a=c.rgb*vec3(.5,.75,1.05)*(.4+.9*h);gl_FragColor=vec4(mix(a,vec3(.028,.048,.088),.35+k*.45+(1.-h)*.25),1.);}`});
    const im=new THREE.InstancedMesh(g,m,N);for(let i=0;i<N;i++){const row=i%3,s=4.5+R()*5+row*2;va[i]=Math.floor(R()*4);M.compose(new THREE.Vector3(-150+R()*300,-1,-60-row*14-R()*9),new THREE.Quaternion(),new THREE.Vector3(s*.5,s,1));im.setMatrixAt(i,M)}
    g.setAttribute('v',new THREE.InstancedBufferAttribute(va,1));im.frustumCulled=false;far(im)}
  const NO=`float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return no(p)*.5+no(p*2.03+5.)*.27+no(p*4.1+9.)*.15+no(p*8.3)*.08;}`;
  W.NO=NO;
  {const m=new THREE.ShaderMaterial({side:1,depthWrite:false,uniforms:{M:{value:MOON},t:{value:0},ss:{value:-1}},vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
    fragmentShader:NO+`uniform vec3 M;uniform float t,ss;varying vec3 d;
    float star(vec3 d,float s,float th){vec3 p=d*s,i=floor(p),f=fract(p)-.5;float h=h1(i+3.);vec3 o=(vec3(h1(i+11.),h1(i+23.),h1(i+37.))-.5)*.6;float r=length(f-o);return step(th,h)*smoothstep(.13,.0,r)*(.3+1.8*pow(h1(i+51.),5.))*(.8+.2*sin(t*5.+h*900.));}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.040,.072,.135),vec3(.0055,.012,.034),pow(smoothstep(0.,.75,y),.6));
      float mw=dot(v,normalize(vec3(.62,.52,.42)));float b=exp(-mw*mw*22.);float n=fb(v*5.+2.),n2=fb(v*13.);c+=b*pow(n,1.6)*vec3(.075,.080,.125)*(.4+n2*1.4);
      float s=star(v,95.,.93)+star(v,170.,.92)*.6+star(v,60.,.975)*1.7;s+=star(v,240.,.9)*b*.55;float md=max(dot(v,M),0.);
      float cl=smoothstep(.56,.9,fb(vec3(v.xz/(v.y+.22)*1.7,t*.012)));c=mix(c,vec3(.05,.075,.125)*(1.+pow(md,10.)*3.5),cl*.42*smoothstep(.02,.2,y));
      c+=s*1.7*vec3(.85,.93,1.1)*(1.-cl*.85)*smoothstep(0.02,.16,y)*(1.-smoothstep(.985,.999,md));
      vec3 mx=normalize(cross(M,vec3(0,1,0))),my=cross(mx,M);vec2 q=vec2(dot(v,mx),dot(v,my))/.034;float r=length(q);float disc=smoothstep(1.,.955,r)*step(0.,dot(v,M));float cr=fb(vec3(q*1.6+4.,1.))*.75+fb(vec3(q*4.5,7.))*.25;
      c=mix(c,vec3(2.3,2.35,2.3)*(.42+.95*smoothstep(.25,.72,cr))*(1.-r*r*.2),disc);c+=vec3(.42,.55,.85)*(pow(md,900.)*.55+pow(md,90.)*.13+pow(md,14.)*.05);
      if(ss>0.){vec3 a=normalize(vec3(-.32,.60,-.80)),e=normalize(vec3(.10,.47,-.86));float k=ss;vec3 hd=normalize(mix(a,e,k)),tl=normalize(mix(a,e,max(k-.28,0.)));vec3 ab=tl-hd;float u=clamp(dot(v-hd,ab)/max(dot(ab,ab),1e-5),0.,1.);float ds=length(v-hd-ab*u);c+=vec3(1.5,1.7,2.)*smoothstep(.0026*(1.-u)+.0004,0.,ds)*(1.-u)*sin(k*3.14159)*1.6;}
      gl_FragColor=vec4(c,1.);}`});
    const o=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),m);o.frustumCulled=false;o.renderOrder=-10;far(o);W.sky=m}
  {const rt=new THREE.WebGLRenderTarget(960,540,{type:THREE.HalfFloatType});W.reflRT=rt;const m=new THREE.ShaderMaterial({uniforms:{r:{value:rt.texture},t:{value:0},res:{value:new THREE.Vector2()},M:{value:MOON},spl:{value:new THREE.Vector4(0,0,-1,0)}},
    vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:NO+`uniform sampler2D r;uniform float t;uniform vec2 res;uniform vec3 M;uniform vec4 spl;varying vec3 w;
    float hh(vec2 p){return no(vec3(p*vec2(.55,1.5),t*.5))*.6+no(vec3(p*vec2(1.7,4.3)+3.,t*.8))*.28+no(vec3(p*vec2(5.,11.),t*1.2))*.12;}
    void main(){float ds=length(w-cameraPosition);vec2 p=w.xz;float e=.03+ds*.0025;float h=hh(p);vec2 g=vec2(hh(p+vec2(e,0))-h,hh(p+vec2(0,e))-h)/e;
      if(spl.z>0.){vec2 q=p-spl.xy;float a=length(q);g+=q/max(a,.01)*sin(a*9.-spl.z*11.)*exp(-a*.9)*smoothstep(spl.z*2.2+.1,spl.z*2.2-.4,a)*exp(-spl.z*1.1)*2.2;}
      vec3 n=normalize(vec3(-g.x*.055,1.,-g.y*.055));vec3 v=normalize(cameraPosition-w);float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);
      vec2 u=gl_FragCoord.xy/res;u.x=1.-u.x;u.x=1.-u.x;u+=vec2(-g.x*.012,g.y*.03*min(1.,8./ds));u=clamp(u,.002,.998);vec3 c=texture2D(r,vec2(u.x,u.y)).rgb;
      vec3 k=mix(vec3(.004,.010,.016),c,clamp(fr*1.25+.12,0.,1.));vec3 hv=normalize(v+M);k+=vec3(.75,.85,1.)*pow(max(dot(normalize(vec3(-g.x*.16,1.,-g.y*.16)),hv),0.),420.)*1.6;
      gl_FragColor=vec4(k,1.);}`});
    const o=new THREE.Mesh(new THREE.PlaneGeometry(420,120),m);o.rotation.x=-Math.PI/2;o.position.set(0,WATER,-63);scene.add(o);W.lake=m;W.lakeMesh=o}
  // ---- FOGATA: leños en brasa, cama de carbón, llama volumétrica, chispas
  const ember=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:NO+`uniform float t;varying vec3 w,n;void main(){float a=fb(w*17.),c=abs(fb(w*vec3(11.,24.,11.)+4.)-.5)*2.;float cr=smoothstep(.17,.0,c);float heat=smoothstep(.62,.05,w.y+length(w.xz)*.35)*(.65+.55*no(vec3(w.xz*5.,t*1.7)));
      vec3 b=mix(vec3(.010,.008,.007),vec3(.055,.045,.04),a);b+=vec3(.30,.10,.02)*max(dot(n,normalize(vec3(0,.7,0)-w)),0.)*.5;b+=vec3(3.6,.62,.06)*(cr*1.6+pow(a,3.)*1.6)*heat;gl_FragColor=vec4(b,1.);}`});
  for(let i=0;i<7;i++){const a=i/7*6.283+.3,L=.78+R()*.16,g=new THREE.CylinderGeometry(.043,.056,L,14,10),p=g.attributes.position;for(let k=0;k<p.count;k++){const q=1+(vnoise(k*.7,i)-.5)*.2;p.setX(k,p.getX(k)*q);p.setZ(k,p.getZ(k)*q)}g.computeVertexNormals();
    const o=new THREE.Mesh(g,ember),top=new THREE.Vector3(Math.cos(a+2.6)*.12,.40+R()*.13,Math.sin(a+2.6)*.12),bot=new THREE.Vector3(Math.cos(a)*.45,.02,Math.sin(a)*.45);o.position.copy(top).add(bot).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),top.sub(bot).normalize());scene.add(o)}
  {const g=new THREE.CircleGeometry(.6,40);g.rotateX(-Math.PI/2);const gg=new THREE.SphereGeometry(.56,40,16);gg.scale(1,.16,1);const o=new THREE.Mesh(gg,ember);o.position.y=.0;scene.add(o)}
  {const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:1,depthTest:true,uniforms:{t:{value:0},g:{value:1}},
    vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:NO+`uniform float t,g;varying vec3 w;
    float den(vec3 p,out float core){float y=p.y/1.5;vec3 q=p;q.x+=(no(vec3(p.y*2.2-t*2.4,3.,t*.5))-.5)*.42*y;q.z+=(no(vec3(p.y*2.2-t*2.2,9.,t*.5))-.5)*.42*y;float r=length(q.xz);
      float w=.47*pow(max(1.-y,0.),.75)*(.55+.45*smoothstep(0.,.18,y));vec3 k=vec3(q.x*4.2,p.y*2.1-t*3.1,q.z*4.2);float n=no(k)*.6+no(k*2.1+vec3(0,-t*1.6,0))*.28+no(k*4.3+vec3(0,-t*2.,0))*.14;float d=w*g-r+(n-.53)*(.26+.60*y);core=d;return smoothstep(0.,.085,d);}
    void main(){vec3 ro=cameraPosition,rd=normalize(w-ro);vec3 mn=vec3(-.72,.03,-.72),mx=vec3(.72,1.62,.72);vec3 a=(mn-ro)/rd,b=(mx-ro)/rd;vec3 l=min(a,b),h=max(a,b);float n=max(max(l.x,l.y),max(l.z,0.)),f=min(h.x,min(h.y,h.z));if(f<n)discard;
      const int N=34;float st=(f-n)/float(N);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 c=vec3(0);float T=1.;for(int i=0;i<N;i++){vec3 p=ro+rd*(n+st*(float(i)+j));float k;float d=den(p,k);if(d>0.){float y=p.y/1.5;float hot=clamp(k*4.2+.22-y*.35,0.,1.);
        vec3 e=mix(vec3(1.9,.20,.012),vec3(4.6,1.45,.17),hot);e=mix(e,vec3(6.4,3.6,1.1),smoothstep(.62,1.,hot));e*=mix(1.,.45,y);e+=vec3(.02,.06,.35)*smoothstep(.16,.02,p.y)*.8;c+=e*d*st*5.2*T;T*=exp(-d*st*2.1);}}
      gl_FragColor=vec4(c,(1.-T)*.55);}`});
    const o=new THREE.Mesh(new THREE.BoxGeometry(1.44,1.6,1.44),m);o.position.y=.83;o.renderOrder=50;scene.add(o);W.flame=m}
  {const N=150,g=new THREE.PlaneGeometry(1,1),s=new Float32Array(N*4);for(let i=0;i<N*4;i++)s[i]=R();g.setAttribute('s',new THREE.InstancedBufferAttribute(s,4));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},b:{value:0}},
    vertexShader:`attribute vec4 s;uniform float t,b;varying vec2 u;varying float k;vec3 P(float a,float L){float y=.35+a*(1.0+s.w*1.1)*(1.-a*.07);float r=.18+a*.22;return vec3((s.x-.5)*r*2.2+sin(a*3.1+s.y*20.)*.16*a+.12*a*a*.5,y,(s.z-.5)*r*2.2+cos(a*2.6+s.x*20.)*.16*a);}
     void main(){float L=1.3+s.y*2.3;float a=mod(t+s.x*17.+s.z*5.,L);k=(1.-a/L)*(.65+.35*sin(a*22.+s.w*9.))*step(s.w,.62+b);vec3 p=P(a,L),q=P(a+.035,L);vec4 A=viewMatrix*vec4(p,1.),B=viewMatrix*vec4(q,1.);vec2 d=normalize(B.xy-A.xy+1e-5);float z=.0055+.006*s.z;A.xy+=d*position.y*(z*2.+length(B.xy-A.xy))+vec2(-d.y,d.x)*position.x*z*2.;u=uv*2.-1.;gl_Position=projectionMatrix*A;}`,
    fragmentShader:`varying vec2 u;varying float k;void main(){float a=smoothstep(1.,0.,length(u));gl_FragColor=vec4(vec3(9.,2.9,.45)*a*k,1.);}`});
    const o=new THREE.InstancedMesh(g,m,N);const I=new THREE.Matrix4();for(let i=0;i<N;i++)o.setMatrixAt(i,I);o.frustumCulled=false;o.renderOrder=51;scene.add(o);W.sparks=m}
  // ---- luces
  W.hemi=new THREE.HemisphereLight(0x6f90cf,0x2a2420,.95);scene.add(W.hemi);W.fill=new THREE.PointLight(0xff9a55,0,12,2);scene.add(W.fill);
  const moon=new THREE.DirectionalLight(0x9dbbf2,1.35);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);moon.shadow.bias=-.0006;moon.shadow.normalBias=.03;moon.shadow.radius=3;scene.add(moon,moon.target);W.moon=moon;
  const fire=new THREE.PointLight(0xff9c55,30,26,2);fire.position.set(0,.75,0);fire.castShadow=true;fire.shadow.mapSize.set(1024,1024);fire.shadow.bias=-.004;fire.shadow.normalBias=.02;fire.shadow.radius=3.5;fire.shadow.camera.near=.12;scene.add(fire);W.fire=fire;
  W.update=t=>{const f=.86+.16*Math.sin(t*9.1)*Math.sin(t*5.3+1)+.14*(vnoise(t*8.5,3.3)*2-1);W.flick=f;fire.intensity=33*f;fire.position.set((vnoise(t*4.7,8)-.5)*.10,.74+(vnoise(t*5.2,18)-.5)*.10,(vnoise(t*4.1,28)-.5)*.10);
    ember.uniforms.t.value=t;W.flame.uniforms.t.value=t;W.sparks.uniforms.t.value=t;W.sky.uniforms.t.value=t;W.lake.uniforms.t.value=t;};
  return W;
}
