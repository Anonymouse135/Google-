// Horneador de luz: path tracer difuso por texel. Uso: bake escena.txt salida.bin spp
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <algorithm>
#include <thread>
#include <atomic>
#include <cstdint>
#include <cstring>
using namespace std;
struct V{float x,y,z;V(float a=0):x(a),y(a),z(a){}V(float a,float b,float c):x(a),y(b),z(c){}};
static V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}
static V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);} static V operator*(V a,float b){return V(a.x*b,a.y*b,a.z*b);}
static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V cross(V a,V b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static float len(V a){return sqrtf(dot(a,a));} static V norm(V a){float l=len(a);return l>1e-20f?a*(1/l):V(0,1,0);} static float lum(V a){return .3f*a.x+.6f*a.y+.1f*a.z;}
struct Rng{uint64_t s;Rng(uint64_t a):s(a*0x9E3779B97F4A7C15ull+1){}float f(){s^=s>>12;s^=s<<25;s^=s>>27;return ((s*0x2545F4914F6CDD1Dull)>>40)*(1.f/16777216.f);}};
struct Tri{V a,e1,e2,n;int m;}; struct Mat{V alb,em;int cast;};
struct Patch{int nu,nv,off,x,y,w,h,m;vector<float> U,W;};
struct Light{int type;V p,e1,e2,n,c;float area,c0,c1;}; // 0 tri, 1 spot/punto
vector<Tri> T; vector<Mat> M; vector<Patch> P; vector<V> VP,VN; vector<Light> L; vector<float> cdf; float tot=0;
V skyZ,skyH,skyG,sunD,sunC;
float CL=2.5;
struct Node{V lo,hi;int l,n;}; vector<Node> N; vector<int> I;
static V vmin(V a,V b){return V(min(a.x,b.x),min(a.y,b.y),min(a.z,b.z));} static V vmax(V a,V b){return V(max(a.x,b.x),max(a.y,b.y),max(a.z,b.z));}
float ax(V v,int k){return k==0?v.x:k==1?v.y:v.z;}
void build(int id,int s,int n,vector<V>&c){
  V lo(1e9),hi(-1e9),cl(1e9),ch(-1e9);
  for(int i=s;i<s+n;i++){Tri&t=T[I[i]];V p[3]={t.a,t.a+t.e1,t.a+t.e2};for(V q:p){lo=vmin(lo,q);hi=vmax(hi,q);}cl=vmin(cl,c[I[i]]);ch=vmax(ch,c[I[i]]);}
  N[id].lo=lo;N[id].hi=hi;N[id].l=s;N[id].n=n; if(n<=4)return;
  float best=1e30;int bk=-1,bb=0;const int B=16;
  for(int k=0;k<3;k++){float a=ax(cl,k),d=ax(ch,k)-a;if(d<1e-6)continue;V bl[B],bh[B];int bn[B]={0};for(int i=0;i<B;i++){bl[i]=V(1e9);bh[i]=V(-1e9);}
    for(int i=s;i<s+n;i++){int b=min(B-1,int((ax(c[I[i]],k)-a)/d*B));Tri&t=T[I[i]];V p[3]={t.a,t.a+t.e1,t.a+t.e2};bn[b]++;for(V q:p){bl[b]=vmin(bl[b],q);bh[b]=vmax(bh[b],q);}}
    auto ar=[](V l,V h){V d=h-l;return d.x*d.y+d.y*d.z+d.z*d.x;};
    float la[B];int ln[B];V l(1e9),h(-1e9);int cn=0;for(int i=0;i<B;i++){l=vmin(l,bl[i]);h=vmax(h,bh[i]);cn+=bn[i];la[i]=cn?ar(l,h):0;ln[i]=cn;}
    l=V(1e9);h=V(-1e9);cn=0;for(int i=B-1;i>0;i--){l=vmin(l,bl[i]);h=vmax(h,bh[i]);cn+=bn[i];if(!cn||!ln[i-1])continue;float co=la[i-1]*ln[i-1]+ar(l,h)*cn;if(co<best){best=co;bk=k;bb=i;}}}
  int mid; if(bk<0)mid=s+n/2; else{float a=ax(cl,bk),d=ax(ch,bk)-a;mid=partition(I.begin()+s,I.begin()+s+n,[&](int i){return min(B-1,int((ax(c[i],bk)-a)/d*B))<bb;})-I.begin();if(mid==s||mid==s+n)mid=s+n/2;}
  int l=N.size();N.push_back({});N.push_back({});N[id].l=l;N[id].n=0;build(l,s,mid-s,c);build(l+1,mid,s+n-mid,c);}
bool hitT(const Tri&t,V o,V d,float&tm){V p=cross(d,t.e2);float det=dot(t.e1,p);if(fabsf(det)<1e-12f)return false;float id=1/det;V s=o-t.a;float u=dot(s,p)*id;if(u<0||u>1)return false;V q=cross(s,t.e1);float v=dot(d,q)*id;if(v<0||u+v>1)return false;float r=dot(t.e2,q)*id;if(r<1e-4f||r>=tm)return false;tm=r;return true;}
int trace(V o,V d,float&tm,bool any){V id(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0,res=-1;st[sp++]=0;
  auto box=[&](const Node&n){float a=(n.lo.x-o.x)*id.x,b=(n.hi.x-o.x)*id.x,c=(n.lo.y-o.y)*id.y,e=(n.hi.y-o.y)*id.y,f=(n.lo.z-o.z)*id.z,g=(n.hi.z-o.z)*id.z;float t0=max(max(min(a,b),min(c,e)),max(min(f,g),0.f)),t1=min(min(max(a,b),max(c,e)),min(max(f,g),tm));return t0<=t1*1.00001f?t0:1e30f;};
  while(sp){const Node&n=N[st[--sp]];if(n.n){for(int i=n.l;i<n.l+n.n;i++)if(hitT(T[I[i]],o,d,tm)){res=I[i];if(any)return res;}}else{float a=box(N[n.l]),b=box(N[n.l+1]);int x=n.l,y=n.l+1;if(a>b){swap(a,b);swap(x,y);}if(b<1e29f)st[sp++]=y;if(a<1e29f)st[sp++]=x;}}return res;}
V sky(V d){float t=d.y;if(t<0)return skyG;float k=powf(1-t,3.f);V c=skyZ*(1-k)+skyH*k;float s=max(0.f,dot(d,sunD));return c+sunC*(0.02f*powf(s,8.f));}
V cosD(V n,Rng&r){float u=r.f(),a=6.2831853f*r.f(),z=2*u-1,q=sqrtf(max(0.f,1-z*z));return norm(n+V(q*cosf(a),q*sinf(a),z)*0.999f);}
// luz directa / pi
V nee(V p,V n,Rng&r,int cand){V out(0);
  if(tot>0){float ws=0;V pc(0),pt(0);float sel=0;for(int i=0;i<cand;i++){float u=r.f()*tot;int k=lower_bound(cdf.begin(),cdf.end(),u)-cdf.begin();if(k>=(int)L.size())k=L.size()-1;const Light&l=L[k];float pk=(cdf[k]-(k?cdf[k-1]:0))/tot;V q=l.p,c;
      if(l.type==0){float a=r.f(),b=r.f();if(a+b>1){a=1-a;b=1-b;}q=l.p+l.e1*a+l.e2*b;V d=q-p;float d2=max(dot(d,d),1e-3f),dl=sqrtf(d2);d=d*(1/dl);float cs=dot(n,d),cl=-dot(l.n,d);if(cs<=0||cl<=0)continue;c=l.c*(cs*cl*l.area/d2);}
      else{q=q+V(r.f()-.5f,r.f()-.5f,r.f()-.5f)*(2*l.area);V d=q-p;float d2=max(dot(d,d),.02f);d=norm(d);float cs=dot(n,d),cl=-dot(l.n,d);if(cs<=0)continue;float s=l.c0<=-1?1:min(1.f,max(0.f,(cl-l.c1)/(l.c0-l.c1)));if(s<=0)continue;c=l.c*(cs*s*s/d2);}
      float w=lum(c)/pk;ws+=w;if(r.f()*ws<w){pc=c;pt=q;sel=lum(c);}}
    if(ws>0&&sel>0){V d=pt-p;float dl=len(d);d=d*(1/dl);float tm=dl-2e-3f;if(trace(p+n*1e-3f,d,tm,true)<0)out=out+pc*(ws/(cand*sel));}}
  if(lum(sunC)>0){V d=norm(sunD+V(r.f()-.5f,r.f()-.5f,r.f()-.5f)*0.03f);float cs=dot(n,d);if(cs>0){float tm=1e9;if(trace(p+n*1e-3f,d,tm,true)<0)out=out+sunC*cs;}}
  return out*(1/3.14159265f);}
V indirect(V p,V n,Rng&r,int B){V out(0),th(1);for(int b=0;b<B;b++){V d=cosD(n,r);float tm=1e9;int h=trace(p+n*1e-3f,d,tm,false);if(h<0){out=out+th*sky(d);break;}const Tri&t=T[h];V hn=dot(t.n,d)<0?t.n:t.n*-1;p=p+d*tm;n=hn;th=th*M[t.m].alb;V e=nee(p,n,r,4);out=out+th*e;if(b>0){float q=min(.95f,max(th.x,max(th.y,th.z)));if(r.f()>q)break;th=th*(1/q);}}
  float l=lum(out);if(l>CL)out=out*(CL/l);return out;}
int main(int c,char**v){FILE*f=fopen(v[1],"r");int spp=atoi(v[3]);char k[32];int W=0,H=0;vector<V> pr;
  auto rv=[&](){V a;if(fscanf(f,"%f%f%f",&a.x,&a.y,&a.z)!=3)exit(2);return a;};
  while(fscanf(f,"%31s",k)==1){if(!strcmp(k,"size")){if(fscanf(f,"%d%d",&W,&H)!=2)return 2;}
    else if(!strcmp(k,"sky")){skyZ=rv();skyH=rv();skyG=rv();sunD=norm(rv());sunC=rv();}
    else if(!strcmp(k,"mat")){Mat m;m.alb=rv();m.em=rv();if(fscanf(f,"%d",&m.cast)!=1)return 2;M.push_back(m);}
    else if(!strcmp(k,"spot")){Light l;l.type=1;l.p=rv();l.n=norm(rv());l.c=rv();if(fscanf(f,"%f%f%f",&l.area,&l.c0,&l.c1)!=3)return 2;L.push_back(l);}
    else if(!strcmp(k,"probe"))pr.push_back(rv());
    else if(!strcmp(k,"patch")){Patch p;if(fscanf(f,"%d%d%d%d%d%d%d",&p.nu,&p.nv,&p.x,&p.y,&p.w,&p.h,&p.m)!=7)return 2;for(int i=0;i<p.nu;i++){float q;if(fscanf(f,"%f",&q)!=1)return 2;p.U.push_back(q);}for(int i=0;i<p.nv;i++){float q;if(fscanf(f,"%f",&q)!=1)return 2;p.W.push_back(q);}p.off=VP.size();for(int i=0;i<p.nu*p.nv;i++){VP.push_back(rv());VN.push_back(rv());}P.push_back(p);
      for(int j=0;j+1<p.nv;j++)for(int i=0;i+1<p.nu;i++){int a=p.off+j*p.nu+i;int q[2][3]={{a,a+1,a+p.nu+1},{a,a+p.nu+1,a+p.nu}};for(auto&t:q){Tri r;r.a=VP[t[0]];r.e1=VP[t[1]]-r.a;r.e2=VP[t[2]]-r.a;V g=cross(r.e1,r.e2);float A=len(g)*.5f;if(A<1e-10f)continue;r.n=norm(g);if(dot(r.n,VN[t[0]])<0)r.n=r.n*-1;r.m=p.m;if(M[p.m].cast)T.push_back(r);if(lum(M[p.m].em)>0){Light l;l.type=0;l.p=r.a;l.e1=r.e1;l.e2=r.e2;l.n=r.n;l.c=M[p.m].em;l.area=A;L.push_back(l);}}}}}
  fclose(f);for(auto&l:L){tot+=l.type?lum(l.c)*3:lum(l.c)*l.area*3.14f;cdf.push_back(tot);}
  vector<V> cn(T.size());I.resize(T.size());for(size_t i=0;i<T.size();i++){I[i]=i;cn[i]=T[i].a+(T[i].e1+T[i].e2)*(1/3.f);}N.reserve(T.size()*2+4);N.push_back({});build(0,0,T.size(),cn);
  fprintf(stderr,"tris %zu luces %zu patches %zu atlas %dx%d\n",T.size(),L.size(),P.size(),W,H);
  vector<float> out(W*H*3,0.f);atomic<int> nx(0),nr(0);vector<vector<V>> PC(P.size());vector<vector<char>> PO(P.size());vector<vector<float>> PV(P.size());vector<pair<int,int>> J;
  for(size_t i=0;i<P.size();i++){PC[i].resize(P[i].w*P[i].h);PO[i].assign(P[i].w*P[i].h,1);PV[i].assign(P[i].w*P[i].h,0);if(lum(M[P[i].m].em)<=0)for(int y=0;y<P[i].h;y++)J.push_back({(int)i,y});}
  auto rows=[&](){for(;;){int j0=nr.fetch_add(4);if(j0>=(int)J.size())break;for(int j=j0;j<min(j0+4,(int)J.size());j++){int pi=J[j].first,y=J[j].second;Patch&p=P[pi];int w=p.w,h=p.h;auto&c=PC[pi];auto&ok=PO[pi];for(int x=0;x<w;x++){Rng r(uint64_t(pi)*7919*4096+y*4096+x+17);r.f();r.f();V s(0);int bad=0;float m2=0;
      for(int i=0;i<spp;i++){float u=(x+(w>2?(r.f()-.5f)*.9f:0))/max(1,w-1),v=(y+(h>2?(r.f()-.5f)*.9f:0))/max(1,h-1);u=min(.998f,max(.002f,u));v=min(.998f,max(.002f,v));int iu=min(p.nu-2,max(0,int(upper_bound(p.U.begin(),p.U.end(),u)-p.U.begin())-1)),iv=min(p.nv-2,max(0,int(upper_bound(p.W.begin(),p.W.end(),v)-p.W.begin())-1));float a=(u-p.U[iu])/max(1e-6f,p.U[iu+1]-p.U[iu]),b=(v-p.W[iv])/max(1e-6f,p.W[iv+1]-p.W[iv]);int o=p.off+iv*p.nu+iu;
        auto L4=[&](vector<V>&A){return A[o]*((1-a)*(1-b))+A[o+1]*(a*(1-b))+A[o+p.nu]*((1-a)*b)+A[o+p.nu+1]*(a*b);};V q=L4(VP),n=norm(L4(VN));
        if(i<16){V d=cosD(n,r);float tm=.6f;int hh=trace(q+n*2e-3f,d,tm,false);if(hh>=0&&dot(T[hh].n,d)>0.05f)bad++;}
        V e=nee(q+n*1e-3f,n,r,8)+indirect(q+n*1e-3f,n,r,4);float l=lum(e);m2+=l*l;s=s+e;}
      c[y*w+x]=s*(1.f/spp);{float l=lum(s)/spp;PV[pi][y*w+x]=max(0.f,m2/spp-l*l)/spp;}ok[y*w+x]=bad<=min(16,spp)*.45f;}}}};
  auto work=[&](){for(;;){int pi=nx++;if(pi>=(int)P.size())break;Patch&p=P[pi];int w=p.w,h=p.h;auto&c=PC[pi];auto&ok=PO[pi];if(lum(M[p.m].em)<=0){
      for(int it=0;it<6;it++){bool any=false;auto c2=c;auto o2=ok;for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(!ok[y*w+x]){V s(0);float n=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h||!ok[Y*w+X])continue;s=s+c[Y*w+X];n++;}if(n){c2[y*w+x]=s*(1/n);o2[y*w+x]=1;any=true;}}c=c2;ok=o2;if(!any)break;}
      {auto c2=c;for(int y=0;y<h;y++)for(int x=0;x<w;x++){float a=0,b=0;int n=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){if(!i&&!j)continue;int X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)continue;n++;float l=lum(c[Y*w+X]);if(l>a){b=a;a=l;}else if(l>b)b=l;}float l=lum(c[y*w+x]);if(n>3&&l>b*1.05f&&l>0)c2[y*w+x]=c[y*w+x]*(b*1.05f/l);}c=c2;}
      // limpieza guiada por la incertidumbre medida en cada texel (à trous): lo que parece ruido se promedia, los bordes de sombra se quedan
      auto&vr=PV[pi];{auto v2=vr;for(int y=0;y<h;y++)for(int x=0;x<w;x++){float a=0,n=0;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)continue;a+=vr[Y*w+X];n++;}v2[y*w+x]=a/n;}vr=v2;}
      for(int st=1;st<=8;st*=2){auto c2=c;auto v2=vr;vector<float> g(w*h);for(int y=0;y<h;y++)for(int x=0;x<w;x++){float a=0,n=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h)continue;float q=(i?1:2)*(j?1:2);a+=q*lum(c[Y*w+X]);n+=q;}g[y*w+x]=a/n;}
        for(int y=0;y<h;y++)for(int x=0;x<w;x++){V s(0);float n=0,vs=0,l0=g[y*w+x],sg=2.6f*sqrtf(vr[y*w+x])+.035f*l0+1e-4f;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=x+i*st,Y=y+j*st;if(X<0||Y<0||X>=w||Y>=h)continue;float d=fabsf(g[Y*w+X]-l0)/sg,q=expf(-d-(i*i+j*j)*.28f);s=s+c[Y*w+X]*q;vs+=vr[Y*w+X]*q*q;n+=q;}c2[y*w+x]=s*(1/n);v2[y*w+x]=vs/(n*n);}c=c2;vr=v2;}}
    for(int y=-1;y<=h;y++)for(int x=-1;x<=w;x++){int X=p.x+x,Y=p.y+y;if(X<0||Y<0||X>=W||Y>=H)continue;V q=c[min(h-1,max(0,y))*w+min(w-1,max(0,x))];float*o=&out[(Y*W+X)*3];o[0]=q.x;o[1]=q.y;o[2]=q.z;}}};
  int nt=max(1u,thread::hardware_concurrency());vector<thread> th;for(int i=0;i<nt;i++)th.emplace_back(rows);for(auto&t:th)t.join();th.clear();for(int i=0;i<nt;i++)th.emplace_back(work);for(auto&t:th)t.join();
  vector<float> po(pr.size()*18);atomic<int> np(0);auto pw=[&](){for(;;){int i=np++;if(i>=(int)pr.size())break;V d[6]={V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)};for(int k=0;k<6;k++){Rng r(i*6+k+99);r.f();V s(0);int n=256;for(int q=0;q<n;q++)s=s+nee(pr[i],d[k],r,8)+indirect(pr[i],d[k],r,3);s=s*(1.f/n);po[i*18+k*3]=s.x;po[i*18+k*3+1]=s.y;po[i*18+k*3+2]=s.z;}}};
  th.clear();for(int i=0;i<nt;i++)th.emplace_back(pw);for(auto&t:th)t.join();
  f=fopen(v[2],"wb");int hd[4]={W,H,(int)pr.size(),0};fwrite(hd,4,4,f);fwrite(out.data(),4,out.size(),f);fwrite(po.data(),4,po.size(),f);fclose(f);}
