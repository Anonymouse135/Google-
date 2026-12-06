import numpy as np, json, sys
from scipy.optimize import least_squares
import os; S=os.path.dirname(os.path.abspath(__file__))+'/'
segs=json.load(open(S+'img/segs.json'))
W,H=1512,2016; c=np.array([W/2,H/2])
def rot(a):  # rodrigues
    th=np.linalg.norm(a)
    if th<1e-12: return np.eye(3)
    k=a/th; Kx=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]])
    return np.eye(3)+np.sin(th)*Kx+(1-np.cos(th))*Kx@Kx
def err(seg,vh):  # angle between segment and line from midpoint to VP (homog vh)
    p1=np.array([seg[0],seg[1],1.]);p2=np.array([seg[2],seg[3],1.])
    m=(p1+p2)/2
    d=p2[:2]-p1[:2]; d/=np.linalg.norm(d)
    # direction from m to vp
    v=vh[:2]-m[:2]*vh[2]
    nv=np.linalg.norm(v)
    if nv<1e-9: return 0
    v/=nv
    return np.degrees(np.arcsin(min(1,abs(d[0]*v[1]-d[1]*v[0]))))
def vps(f,R,cx=c[0],cy=c[1]):
    K=np.array([[f,0,cx],[0,f,cy],[0,0,1]])
    return [K@R[:,i] for i in range(3)]
rng=np.random.default_rng(0)
res={}
for n,L in segs.items():
    L=np.array(L); ln=np.hypot(L[:,2]-L[:,0],L[:,3]-L[:,1])
    best=None
    # param: f, rotation vector. RANSAC by sampling 2 segments for vertical VP and 2 for horizontal
    ang=np.degrees(np.arctan2(L[:,3]-L[:,1],L[:,2]-L[:,0]))%180
    vert=np.where(abs(ang-90)<25)[0]; hor=np.where(abs(ang-90)>=20)[0]
    def line(s): return np.cross([s[0],s[1],1],[s[2],s[3],1])
    for it in range(4000):
        a,b=rng.choice(vert,2,replace=False); v3=np.cross(line(L[a]),line(L[b]))
        a,b=rng.choice(hor,2,replace=False); v1=np.cross(line(L[a]),line(L[b]))
        if abs(v3[2])<1e-12 or abs(v1[2])<1e-12: continue
        p3=v3[:2]/v3[2]-c; p1=v1[:2]/v1[2]-c
        f2=-(p1@p3)
        if f2<500**2 or f2>2200**2: continue
        f=np.sqrt(f2)
        r1=np.r_[p1,f];r1/=np.linalg.norm(r1); r3=np.r_[p3,f];r3/=np.linalg.norm(r3)
        if v3[2]*1<0: pass
        r2=np.cross(r3,r1)
        K=np.array([[f,0,c[0]],[0,f,c[1]],[0,0,1]])
        V=[K@r1,K@r2,K@r3]
        E=np.array([[err(s,v) for v in V] for s in L])
        lab=E.argmin(1); m=E.min(1)<1.5
        score=(ln*m).sum()
        if best is None or score>best[0]: best=(score,f,np.c_[r1,r2,r3],lab,m)
    score,f,R,lab,m=best
    # refine
    if np.linalg.det(R)<0: R[:,1]*=-1
    def resid(p):
        f=p[0]; Rr=rot(p[1:4])@R
        V=vps(f,Rr)
        return np.array([err(L[i],V[lab[i]])*np.sqrt(ln[i]/100) for i in np.where(m)[0]])
    sol=least_squares(resid,np.r_[f,0,0,0])
    f=sol.x[0]; R2=rot(sol.x[1:4])@R
    V=vps(f,R2)
    E=np.array([[err(s,v) for v in V] for s in L]); lab=E.argmin(1); m=E.min(1)<1.5
    cnt=[int(((lab==i)&m).sum()) for i in range(3)]
    print(n,'f=%.0f'%f,'inliers',cnt,'rms=%.2f deg'%np.sqrt(np.mean(sol.fun**2)),
          'VPs',[ (v[:2]/v[2]).round(0).tolist() if abs(v[2])>1e-9 else 'inf' for v in V])
    res[n]=dict(f=f,R=R2.tolist(),lab=lab.tolist(),m=m.tolist())
json.dump(res,open(S+'cal.json','w'))
