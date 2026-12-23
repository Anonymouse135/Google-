// Horno de luz: trazador de caminos difuso con BVH. Precalcula irradiancia (cielo+rebotes) y visibilidad del sol/claridad.
#include <cstdio>
#include <cmath>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
#include <cstdint>
#include <cstring>
using namespace std; struct V{float x,y,z;}; static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} static inline V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};} static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} static inline V nz(V a){float l=sqrtf(dot(a,a));return a*(1/(l+1e-20f));}
struct Tri{V a,e1,e2,n,alb,emi;}; struct Nd{V lo,hi;int l,r,s,c;}; vector<Tri> T;vector<Nd> N;vector<int> id;
struct Sky{float zen[3],hor[3],sue[3],kd[3],kcol[3],kang,brillo,pad;} S;
static int build(int s,int e){Nd n;n.lo={1e9,1e9,1e9};n.hi={-1e9,-1e9,-1e9};V cl=n.lo,ch=n.hi;auto ex=[](V&l,V&h,V p){l.x=min(l.x,p.x);l.y=min(l.y,p.y);l.z=min(l.z,p.z);h.x=max(h.x,p.x);h.y=max(h.y,p.y);h.z=max(h.z,p.z);};
 auto cen=[&](int t){return T[t].a+(T[t].e1+T[t].e2)*(1/3.f);};for(int i=s;i<e;i++){Tri&t=T[id[i]];ex(n.lo,n.hi,t.a);ex(n.lo,n.hi,t.a+t.e1);ex(n.lo,n.hi,t.a+t.e2);ex(cl,ch,cen(id[i]));}
 n.s=s;n.c=e-s;n.l=n.r=-1;int me=N.size();N.push_back(n);if(e-s<=4)return me;V d=ch-cl;int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);float L=(&cl.x)[ax],D=(&d.x)[ax];if(D<1e-6)return me;
 const int B=16;int cnt[B]={0};V bl[B],bh[B];for(int b=0;b<B;b++){bl[b]={1e9,1e9,1e9};bh[b]={-1e9,-1e9,-1e9};}auto bin=[&](int t){V c=cen(t);return min(B-1,(int)(((&c.x)[ax]-L)/D*B));};
 for(int i=s;i<e;i++){int b=bin(id[i]);cnt[b]++;Tri&t=T[id[i]];ex(bl[b],bh[b],t.a);ex(bl[b],bh[b],t.a+t.e1);ex(bl[b],bh[b],t.a+t.e2);}auto ar=[](V l,V h){V d=h-l;return d.x<0?0.f:d.x*d.y+d.y*d.z+d.z*d.x;};
 float best=1e30;int bs=-1;for(int k=1;k<B;k++){V l1={1e9,1e9,1e9},h1={-1e9,-1e9,-1e9},l2=l1,h2=h1;int c1=0,c2=0;for(int b=0;b<B;b++){if(!cnt[b])continue;if(b<k){ex(l1,h1,bl[b]);ex(l1,h1,bh[b]);c1+=cnt[b];}else{ex(l2,h2,bl[b]);ex(l2,h2,bh[b]);c2+=cnt[b];}}if(!c1||!c2)continue;float c=ar(l1,h1)*c1+ar(l2,h2)*c2;if(c<best){best=c;bs=k;}}
 if(bs<0)return me;int m=partition(id.begin()+s,id.begin()+e,[&](int t){return bin(t)<bs;})-id.begin();if(m==s||m==e)return me;int l=build(s,m),r=build(m,e);N[me].l=l;N[me].r=r;N[me].c=0;return me;}
static bool hit(V o,V d,float mx,int&ti,float&tt,bool any){V iv={1/d.x,1/d.y,1/d.z};int st[64],sp=0;st[sp++]=0;ti=-1;tt=mx;while(sp){Nd&n=N[st[--sp]];float a=(n.lo.x-o.x)*iv.x,b=(n.hi.x-o.x)*iv.x,c=(n.lo.y-o.y)*iv.y,e=(n.hi.y-o.y)*iv.y,f=(n.lo.z-o.z)*iv.z,g=(n.hi.z-o.z)*iv.z;float t0=max(max(min(a,b),min(c,e)),max(min(f,g),0.f)),t1=min(min(max(a,b),max(c,e)),min(max(f,g),tt));if(t0>t1)continue;
  if(n.l<0||n.c){for(int i=n.s;i<n.s+n.c;i++){Tri&t=T[id[i]];V p=cross(d,t.e2);float de=dot(t.e1,p);if(fabsf(de)<1e-12f)continue;float q=1/de;V s=o-t.a;float u=dot(s,p)*q;if(u<0||u>1)continue;V r=cross(s,t.e1);float v=dot(d,r)*q;if(v<0||u+v>1)continue;float k=dot(t.e2,r)*q;if(k>1e-4f&&k<tt){tt=k;ti=id[i];if(any)return true;}}}else{int nr=((&d.x)[0]>0)?n.l:n.r,fa=nr==n.l?n.r:n.l;st[sp++]=fa;st[sp++]=nr;}}return ti>=0;}
struct R{uint32_t s;float operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)*(1.f/16777216.f);}};
static V sky(V d){V z={S.zen[0],S.zen[1],S.zen[2]},h={S.hor[0],S.hor[1],S.hor[2]},g={S.sue[0],S.sue[1],S.sue[2]};if(d.y<0)return g;float k=powf(1-d.y,3.f);V c=z*(1-k)+h*k;float b=max(0.f,dot(d,V{S.kd[0],S.kd[1],S.kd[2]}));return c*(1+S.brillo*b*b*b);}
static V hemi(V n,R&r){float a=6.2831853f*r(),u=r(),s=sqrtf(u);V t=fabsf(n.x)>.5f?V{0,1,0}:V{1,0,0};V b=nz(cross(n,t)),c=cross(n,b);return nz(b*(cosf(a)*s)+c*(sinf(a)*s)+n*sqrtf(1-u));}
static V kdir(R&r){V n={S.kd[0],S.kd[1],S.kd[2]};float c0=cosf(S.kang),z=1-r()*(1-c0),s=sqrtf(max(0.f,1-z*z)),a=6.2831853f*r();V t=fabsf(n.x)>.5f?V{0,1,0}:V{1,0,0};V b=nz(cross(n,t)),c=cross(n,b);return nz(b*(cosf(a)*s)+c*(sinf(a)*s)+n*z);}
static float keyv(V p,V n,R&r){V d=kdir(r);float c=dot(n,d);if(c<=0)return 0;int t;float k;return hit(p+n*.003f,d,1e6,t,k,true)?0:c;}
struct Luz{V p;float r;V c;float pad;} LU[12];int NL=0;
static V lamp(V p,V n,R&r){V a={0,0,0};for(int i=0;i<NL;i++){Luz&l=LU[i];V q=l.p+nz(V{r()-.5f,r()-.5f,r()-.5f})*l.r;V d=q-(p+n*.003f);float D2=dot(d,d),D=sqrtf(D2);d=d*(1/D);float c=dot(n,d);if(c<=0)continue;int t;float k;if(!hit(p+n*.003f,d,D-.02f,t,k,true))a=a+l.c*(c/max(D2,.06f));}return a;}
static V lamp1(V p,V n,R&r){int i=min(NL-1,(int)(r()*NL));Luz&l=LU[i];V q=l.p+nz(V{r()-.5f,r()-.5f,r()-.5f})*l.r;V d=q-(p+n*.003f);float D2=dot(d,d),D=sqrtf(D2);d=d*(1/D);float c=dot(n,d);if(c<=0)return{0,0,0};int t;float k;if(hit(p+n*.003f,d,D-.02f,t,k,true))return{0,0,0};return l.c*(NL*c/max(D2,.06f));}
static V rad(V o,V d,R&r,int dep){V acc={0,0,0},th={1,1,1};V kc={S.kcol[0],S.kcol[1],S.kcol[2]};for(int b=0;b<dep;b++){int t;float k;if(!hit(o,d,1e6,t,k,false)){acc=acc+th*sky(d);break;}Tri&q=T[t];V n=dot(q.n,d)>0?q.n*-1.f:q.n;V p=o+d*k+n*.002f;acc=acc+th*q.emi;th=th*q.alb;acc=acc+th*kc*keyv(p,n,r);if(NL)acc=acc+th*lamp1(p,n,r);if(b>=2){float m=max(th.x,max(th.y,th.z));if(m<.15f){if(r()>m/.15f)break;th=th*(.15f/m);}}d=hemi(n,r);o=p;}return acc;}
int main(int c,char**v){ // horno escena.bin salida.bin spp modo(0=irradiancia 1=radiancia)
 FILE*f=fopen(v[1],"rb");int h[2];fread(h,4,2,f);fread(&S,sizeof S,1,f);{float nl;fread(&nl,4,1,f);NL=(int)nl;fread(LU,sizeof(Luz),12,f);}T.resize(h[0]);vector<float> b(h[0]*15);fread(b.data(),4,b.size(),f);for(int i=0;i<h[0];i++){float*p=&b[i*15];V a={p[0],p[1],p[2]},B={p[3],p[4],p[5]},C={p[6],p[7],p[8]};T[i]={a,B-a,C-a,nz(cross(B-a,C-a)),{p[9],p[10],p[11]},{p[12],p[13],p[14]}};}
 vector<float> q(h[1]*6),o(h[1]*4);fread(q.data(),4,q.size(),f);fclose(f);id.resize(h[0]);for(int i=0;i<h[0];i++)id[i]=i;N.reserve(h[0]*2);build(0,h[0]);int spp=atoi(v[3]),mode=atoi(v[4]);atomic<int> nx{0};
 auto w=[&](){for(;;){int s=nx.fetch_add(256);if(s>=h[1])return;for(int i=s;i<min(h[1],s+256);i++){R r{(uint32_t)(i*2654435761u)|1u};for(int k=0;k<4;k++)r();V p={q[i*6],q[i*6+1],q[i*6+2]},n={q[i*6+3],q[i*6+4],q[i*6+5]},a={0,0,0};float kv=0;if(!mode){V p2=p+n*.006f;for(int k=0;k<spp;k++){a=a+rad(p2,hemi(n,r),r,5);if(NL)a=a+lamp(p2,n,r);kv+=keyv(p2,n,r);}}else for(int k=0;k<spp;k++)a=a+rad(p,n,r,5);o[i*4]=a.x/spp;o[i*4+1]=a.y/spp;o[i*4+2]=a.z/spp;o[i*4+3]=kv/spp;}}};
 vector<thread> th;for(int i=0;i<4;i++)th.emplace_back(w);for(auto&t:th)t.join();f=fopen(v[2],"wb");fwrite(o.data(),4,o.size(),f);fclose(f);}
