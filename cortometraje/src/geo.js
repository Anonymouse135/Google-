// Constructor de geometría por parches. Cada parche recibe su rectángulo en el mapa de luz.
import * as THREE from 'three';
export class Geo{
  constructor(dens=10){this.dens=dens;this.P=[];this.mats=[];this.mi={};this.lights=[];this.probes=[];this.st=[new THREE.Matrix4()];this.sky={z:[0,0,0],h:[0,0,0],g:[0,0,0],d:[0,1,0],c:[0,0,0]};}
  mat(name,def){this.mi[name]=this.mats.length;this.mats.push({name,color:[.8,.8,.8],...def});}
  at(x,y,z,ry=0,fn,rx=0,rz=0,sx=1){const m=this.st[this.st.length-1].clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,1,1)));this.st.push(m);fn();this.st.pop();}
  patch(fn,nu,nv,mat,o={}){
    if(!(mat in this.mi))throw new Error('material '+mat);
    const M=this.st[this.st.length-1],NM=new THREE.Matrix3().getNormalMatrix(M),mir=M.determinant()<0;
    const pos=[],nor=[],v=new THREE.Vector3(),raw=[];
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)raw.push(fn(i/(nu-1),j/(nv-1),i,j));
    const a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3(),g=(i,j)=>raw[Math.min(nv-1,Math.max(0,j))*nu+Math.min(nu-1,Math.max(0,i))];
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=raw[j*nu+i];
      if(p.length===6)n.set(p[3],p[4],p[5]);
      else{const d=(A,B,t)=>t.set(A[0]-B[0],A[1]-B[1],A[2]-B[2]);d(g(i+1,j),g(i-1,j),a);d(g(i,j+1),g(i,j-1),b);if(a.lengthSq()<1e-12)d(g(i+1,j+(j?-1:1)),g(i-1,j+(j?-1:1)),a);if(b.lengthSq()<1e-12)d(g(i+(i?-1:1),j+1),g(i+(i?-1:1),j-1),b);n.crossVectors(a,b);}
      if(o.flip)n.negate();n.normalize().applyMatrix3(NM).normalize();if(mir&&p.length!==6)n.negate();v.set(p[0],p[1],p[2]).applyMatrix4(M);pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);}
    // longitudes de arco medias para uv y tamaño del mapa de luz
    const D=(k,l)=>Math.hypot(pos[k*3]-pos[l*3],pos[k*3+1]-pos[l*3+1],pos[k*3+2]-pos[l*3+2]);
    const U=[0],V=[0];for(let i=1;i<nu;i++){let s=0;for(let j=0;j<nv;j++)s=Math.max(s,D(j*nu+i,j*nu+i-1));U.push(U[i-1]+s+1e-5);}
    for(let j=1;j<nv;j++){let s=0;for(let i=0;i<nu;i++)s=Math.max(s,D(j*nu+i,(j-1)*nu+i));V.push(V[j-1]+s+1e-5);}
    const lu=U[nu-1],lv=V[nv-1],d=this.dens*(o.d??1),em=this.mats[this.mi[mat]].em;
    this.P.push({pos,nor,nu,nv,mat,lu,lv,U:U.map(x=>x/lu),V:V.map(x=>x/lv),uv:o.uv,uo:o.uo||[0,0],fit:o.fit,d:em?0:d,cast:o.cast!==false});}
  quad(a,b,c,d,mat,o={}){const n=o.n||2,m=o.m||2;this.patch((u,v)=>[0,1,2].map(k=>(a[k]*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c[k]*u)*v),n,m,mat,o);}
  box(x,y,z,sx,sy,sz,mat,o={}){const X=sx/2,Z=sz/2,q=(a,b,c,d,f)=>{if(!(o.skip||'').includes(f))this.quad(a,b,c,d,(o.m&&o.m[f])||mat,{...o,n:0,m:0,fit:(o.fit||'').includes(f)});};
    this.at(x,y,z,o.ry||0,()=>{ // y = base
      q([-X,0,Z],[X,0,Z],[X,sy,Z],[-X,sy,Z],'f');q([X,0,-Z],[-X,0,-Z],[-X,sy,-Z],[X,sy,-Z],'b');
      q([X,0,Z],[X,0,-Z],[X,sy,-Z],[X,sy,Z],'r');q([-X,0,-Z],[-X,0,Z],[-X,sy,Z],[-X,sy,-Z],'l');
      q([-X,sy,Z],[X,sy,Z],[X,sy,-Z],[-X,sy,-Z],'t');if(!o.bottom&&y<=.001)return;q([-X,0,-Z],[X,0,-Z],[X,0,Z],[-X,0,Z],'d');},o.rx||0,o.rz||0);}
  // caja redondeada, centro en base
  rbox(x,y,z,sx,sy,sz,r,mat,o={}){r=Math.min(r,sx/2-1e-3,sy/2-1e-3,sz/2-1e-3);const k=o.k||3,A=[],B=[[-1,-Math.PI/2]];
    for(let c=0;c<4;c++)for(let i=0;i<=k;i++)A.push([c,Math.PI/2*(c+i/k)]);A.push([0,Math.PI*2]);
    for(let i=0;i<=k;i++)B.push([0,-Math.PI/2+Math.PI/2*i/k]);for(let i=0;i<=k;i++)B.push([1,Math.PI/2*i/k]);B.push([2,Math.PI/2]);
    const hx=sx/2-r,hz=sz/2-r,sg=[[1,1],[-1,1],[-1,-1],[1,-1]];
    this.at(x,y+sy/2,z,o.ry||0,()=>this.patch((_,__,i,j)=>{const[c,a]=A[i],[t,b]=B[j],cb=Math.cos(b),nx=Math.cos(a)*cb,ny=Math.sin(b),nz=Math.sin(a)*cb;const pole=t<0||t>1,Y=(sy/2-r)*(t<=0?-1:1);
      const w=o.shape?o.shape((Y+r*ny)/sy+.5):[1,0];return[(pole?0:sg[c][0]*hx+r*nx)*w[0],Y+r*ny,(pole?0:sg[c][1]*hz+r*nz)+w[1],nx,ny,nz];},A.length,B.length,mat,o),o.rx||0,o.rz||0);}
  cyl(x,y,z,r,h,mat,o={}){const n=o.seg||16,r2=o.r2??r;this.at(x,y,z,o.ry||0,()=>{this.patch((u,v)=>{const a=-u*Math.PI*2,R=r+(r2-r)*v;return[Math.cos(a)*R,v*h,Math.sin(a)*R,Math.cos(a),(r-r2)/h,Math.sin(a)];},n+1,o.vs||2,mat,o);
    if(o.cap!==false&&r2>.001)this.patch((u,v)=>{const a=-u*Math.PI*2;return[Math.cos(a)*r2*(1-v),h,Math.sin(a)*r2*(1-v),0,1,0];},n+1,2,o.capMat||mat,o);
    if(o.bot)this.patch((u,v)=>{const a=-u*Math.PI*2;return[Math.cos(a)*r*(1-v),0,Math.sin(a)*r*(1-v),0,-1,0];},n+1,2,o.capMat||mat,o);},o.rx||0,o.rz||0);}
  // cilindro entre dos puntos
  rod(a,b,r,mat,o={}){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    this.st.push(this.st[this.st.length-1].clone().multiply(new THREE.Matrix4().compose(A,q,new THREE.Vector3(1,1,1))));this.cyl(0,0,0,r,L,mat,{seg:8,cap:false,d:.5,...o});this.st.pop();}
  spot(p,dir,c,o={}){const v=new THREE.Vector3(...p).applyMatrix4(this.st[this.st.length-1]);this.lights.push([v.x,v.y,v.z,...dir,...c,o.r||.05,Math.cos((o.a0??25)*Math.PI/180),Math.cos((o.a1??60)*Math.PI/180)]);}
  point(p,c,r=.05){const v=new THREE.Vector3(...p).applyMatrix4(this.st[this.st.length-1]);this.lights.push([v.x,v.y,v.z,0,-1,0,...c,r,-1,-1]);}
  probeGrid(x0,x1,z0,z1,st,y){const nx=Math.round((x1-x0)/st)+1,nz=Math.round((z1-z0)/st)+1;this.pg={x0,z0,st,nx,nz,y};for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)this.probes.push([x0+i*st,y,z0+j*st]);}
  pack(){const W=2048;let k=1;for(;;){const R=this.P.map((p,i)=>{const s=(l)=>p.d===0?2:Math.max(2,Math.min(1400,Math.ceil(l*p.d*k)+1));return{i,w:s(p.lu),h:s(p.lv)};}).sort((a,b)=>b.h-a.h);
      let x=1,y=1,row=0;for(const r of R){if(x+r.w+2>W){x=1;y+=row+2;row=0;}r.x=x;r.y=y;x+=r.w+2;row=Math.max(row,r.h);}const H=y+row+1;
      if(H>4096){k*=.9;continue;}for(const r of R)Object.assign(this.P[r.i],{X:r.x,Y:r.y,w:r.w,h:r.h});this.W=W;this.H=Math.ceil(H/4)*4;this.k=k;return;}}
  exportText(){const f=x=>+x.toFixed(5),o=[`size ${this.W} ${this.H}`,`sky ${[this.sky.z,this.sky.h,this.sky.g,this.sky.d,this.sky.c].flat().join(' ')}`];
    for(const m of this.mats)o.push(`mat ${(m.bake||m.color).join(' ')} ${(m.em||[0,0,0]).join(' ')} ${m.nocast?0:1}`);
    for(const l of this.lights)o.push('spot '+l.map(f).join(' '));for(const p of this.probes)o.push('probe '+p.join(' '));
    for(const p of this.P){const a=[];for(let i=0;i<p.pos.length/3;i++)a.push(f(p.pos[i*3]),f(p.pos[i*3+1]),f(p.pos[i*3+2]),f(p.nor[i*3]),f(p.nor[i*3+1]),f(p.nor[i*3+2]));o.push(`patch ${p.nu} ${p.nv} ${p.X} ${p.Y} ${p.w} ${p.h} ${this.mi[p.mat]} ${p.U.map(f).join(' ')} ${p.V.map(f).join(' ')} ${a.join(' ')}`);}
    return o.join('\n')+'\n';}
  geometry(name){const pos=[],nor=[],uv=[],u2=[],ix=[];let c=0;for(const p of this.P){if(p.mat!==name)continue;
      for(let j=0;j<p.nv;j++)for(let i=0;i<p.nu;i++){if(p.planar)uv.push(p.planar[(j*p.nu+i)*2],p.planar[(j*p.nu+i)*2+1]);else uv.push((p.fit?p.U[i]:p.U[i]*p.lu)+p.uo[0],(p.fit?p.V[j]:p.V[j]*p.lv)+p.uo[1]);u2.push((p.X+.5+p.U[i]*(p.w-1))/this.W,(p.Y+.5+p.V[j]*(p.h-1))/this.H);}
      for(const x of p.pos)pos.push(x);for(const x of p.nor)nor.push(x);for(let j=0;j+1<p.nv;j++)for(let i=0;i+1<p.nu;i++){const a=c+j*p.nu+i;ix.push(a,a+1,a+p.nu+1,a,a+p.nu+1,a+p.nu);}c+=p.nu*p.nv;}
    if(!c)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('uv2',new THREE.Float32BufferAttribute(u2,2));g.setIndex(ix);return g;}
}
