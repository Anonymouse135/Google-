"""Motor de actuacion: captura (base) -> mezcla por grupos -> raiz -> pasos -> IK -> cuerpo fisico -> tela.
Todo a HZ pasos/s; la fisica a HZ*SUB. Determinista."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from bvh import *
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d,maximum_filter1d
from numba import njit
HZ=240; SUB=4; G=9.81
LEG=[1,2,3,4,5,6,7,8]; SP=[9,10,11]; NK=[12,13,14]; LA=[15,16,17,18]; RA=[19,20,21,22]
def smooth(x): x=np.clip(x,0,1); return x*x*x*(x*(6*x-15)+10)
def nrm(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def aa(axis,ang):
    ax=nrm(np.asarray(axis,float)); ang=np.asarray(ang,float)[...,None]
    return np.concatenate([np.broadcast_to(ax,ang.shape[:-1]+(3,))*np.sin(ang/2),np.cos(ang/2)],-1)
def nlerp(a,b,w):
    s=np.where((a*b).sum(-1,keepdims=True)<0,-1,1); q=a*(1-w)+b*s*w; return q/np.linalg.norm(q,axis=-1,keepdims=True)
def track(T,keys):
    """curva suave por claves (t,valor)"""
    k=np.array(keys,float); 
    if len(k)==1: return np.full_like(T,k[0,1])
    return PchipInterpolator(k[:,0],k[:,1:],extrapolate=False)(np.clip(T,k[0,0],k[-1,0]))
def skeleton(h,sh=.78,hp=.72):
    o=load('14_01')['off'].copy(); P,_=fk(np.tile([0,0,0,1.],(23,1)),np.zeros(3),o)
    o*=(h-.125)/ (P[14,1]-P[4,1]+.05)
    for j in (15,16,19,20): o[j,0]*=sh
    for j in (1,5): o[j,0]*=hp
    return o
_mir=np.array([0,5,6,7,8,1,2,3,4,9,10,11,12,13,14,19,20,21,22,15,16,17,18])
def clip(name,mirror=False):
    c=load(name); rot,pos=c['rot'],c['pos'].copy(); P,_=fk(rot,pos,c['off'])
    toe=P[:,[4,8]]; fl=np.percentile(toe[...,1].min(1),4); leg=np.linalg.norm(c['off'][[2,3]],axis=1).sum()
    v=np.linalg.norm(np.gradient(toe,axis=0)*120,axis=-1); v=gaussian_filter1d(v,2,axis=0)
    con=((v<.55)&(toe[...,1]-fl<.075)).astype(float)
    pos[:,1]-=fl
    if mirror: rot=rot[:,_mir]*np.array([1,-1,-1,1.]); pos=pos*np.array([-1,1,1.]); con=con[:,::-1]
    return rot,pos/leg,con
class Seg:
    """clip, knots=[(t,idx60)], bt=inicio de mezcla, bd=duracion; face=(t,angulo) o strike=(t,joint) para orientar"""
    def __init__(s,clip,knots,bt=None,bd=.3,face=None,strike=None,inplace=1,mirror=False,late=None,adj=0.):
        s.clip=clip;s.knots=knots;s.bt=bt;s.bd=bd;s.face=face;s.strike=strike;s.inplace=inplace;s.mirror=mirror;s.late=late or {};s.adj=adj
class Fighter:
    def __init__(s,name,h,mass,T,segs,start):
        s.name=name;s.T=T;s.mass=mass;s.off=skeleton(h);s.segs=segs;s.start=np.array(start,float)
        s.leg=np.linalg.norm(s.off[[2,3]],axis=1).sum(); s.N=len(T)
        s.add={}; s.move=[]; s.warp={}; s.hits=[]; s.hands=[]; s.kicks=[]; s.slide=[]; s.dy=[(0,0)]; s.aim={}; s.stay=set(); s.free=[]; s.over=[]; s.gy=np.zeros(len(T)); s.gfun=None; s.path=None
        for g in segs: s.prep(g)
    def prep(s,g):
        rot,pos,con=clip(g.clip,g.mirror); k=np.array(g.knots,float); T=s.T
        if len(k)>1:
            f=PchipInterpolator(k[:,0],k[:,1]*2); u=np.where(T<k[0,0],k[0,1]*2+(T-k[0,0])*120*.6,np.where(T>k[-1,0],k[-1,1]*2+(T-k[-1,0])*120*.35,f(np.clip(T,k[0,0],k[-1,0]))))
        else: u=k[0,1]*2+(T-k[0,0])*120
        u=np.clip(u,0,len(pos)-1.001); i=u.astype(int); w=(u-i)[:,None]
        g.rot=nlerp(rot[i],rot[i+1],w[...,None]); g.pos=(pos[i]*(1-w)+pos[i+1]*w)*s.leg
        g.con=con[i]*(1-w)+con[i+1]*w
        P,Gq=fk(g.rot,g.pos,s.off); g.P=P
        if g.inplace: 
            q=gaussian_filter1d(g.pos[:,[0,2]],HZ*.30,axis=0); g.pos[:,[0,2]]-=q*g.inplace
    def compose(s):
        T=s.T;N=s.N; rot=None
        for n,g in enumerate(s.segs):
            t0=g.bt if g.bt is not None else T[0]
            # orientacion
            if g.strike is not None:
                tc,jn=g.strike; i=int(round((tc-T[0])*HZ)); v=g.P[i,jn]-g.P[i,0]; cur=np.arctan2(v[0],v[2]); want=s.aim.get(n,g.face[1] if g.face else 0)
            else:
                tc,want=g.face; i=int(round((tc-T[0])*HZ)); q=qmul(g.rot[i,0],g.rot[i,9]); v=qrot(q,np.array([0,0,1.])); cur=np.arctan2(v[0],v[2])
            yaw=want+g.adj-cur; Y=aa([0,1,0],yaw); r=g.rot.copy(); r[:,0]=qmul(np.broadcast_to(Y,r[:,0].shape),r[:,0]); p=qrot(np.broadcast_to(Y,r[:,0].shape),g.pos)
            if rot is None:
                p=p+np.array([s.start[0]-p[0,0],0,s.start[1]-p[0,2]]); rot=r;pos=p;con=g.con.copy(); continue
            
            W=lambda dl,du=1.: smooth((T-t0-dl)/(g.bd*du))[:,None]
            wr=W(0); dl={'leg':0,'hip':0,'sp':.03,'nk':.07,'la':.08,'ra':.05}; dl.update(g.late)
            new=np.empty_like(rot); new[:,0]=nlerp(rot[:,0],r[:,0],wr)
            for js,k in ((LEG,'leg'),(SP,'sp'),(NK,'nk'),(LA,'la'),(RA,'ra')): new[:,js]=nlerp(rot[:,js],r[:,js],W(dl[k])[:,None])
            rot=new; vel=np.gradient(pos,axis=0)*(1-wr)+np.gradient(p,axis=0)*wr; q=pos[0]+np.cumsum(vel,axis=0)-vel[0]; q[:,1]=(pos*(1-wr)+p*wr)[:,1]; pos=q   # se mezclan velocidades: la inercia se conserva
            con=np.where(wr>.5,g.con,con)
        s.rot=rot; s.pos=pos; s.con=con
        # desplazamientos: plan de distancia + correccion de alcance + impulsos (J/m con friccion)
        xz=np.zeros((N,2)); s.pos=s.pos.copy()
        if s.path is not None:
            k=np.array(s.path,float); b=s.pos[:,[0,2]]; m=int(.45*HZ); ex=np.concatenate([b[0]+(b[0]-b[1:m+1][::-1]),b,b[-1]+(b[-1]-b[-m-1:-1][::-1])]); lo=gaussian_filter1d(ex,HZ*.30,axis=0)[m:-m]
            s.pos[:,[0,2]]=np.clip(b-lo,-.28,.28)+gaussian_filter1d(PchipInterpolator(k[:,0],k[:,1:])(np.clip(T,k[0,0],k[-1,0])),HZ*.05,axis=0)
        for (ta,tb,dx,dz) in s.move: xz+=smooth((T-ta)/(tb-ta))[:,None]*np.array([dx,dz])
        for nm,(ta,tb,m) in s.warp.items(): xz+=(smooth((T-ta)/(tb-ta))*(1 if nm in s.stay else 1-smooth((T-tb-.06)/.6)))[:,None]*m   # al fallar/acertar vuelve al plan
        for (tc,v0,mu,ramp) in s.hits:
            v0=np.array(v0,float); sp=np.linalg.norm(v0); u=np.clip(T-tc,0,None); a=mu*G
            v=np.maximum(sp-a*u,0)*(1-np.exp(-u/ramp)); xz+=(np.cumsum(v)/HZ)[:,None]*(v0/sp)
        s.pos[:,[0,2]]+=xz
        s.pos[:,1]+=track(T,s.dy)[:,0] if len(s.dy)>1 else 0
        s.pos[:,1]+=s.gy
        for o in s.over:
            a,b,c,d=o['t']; w=(smooth((T-a)/(b-a))*(1-smooth((T-c)/(d-c))))[:,None]; q=o['fn'](T); m=~np.isnan(q); s.pos=np.where(m,s.pos*(1-w)+np.where(m,q,0)*w,s.pos)
        s.additive()
    def additive(s):
        """capas de actuacion: rotaciones en ejes del peleador (fwd=inclinar, side=ladear a su derecha, twist)"""
        T=s.T; q=qmul(s.rot[:,0],s.rot[:,9]); f=qrot(q,np.array([0,0,1.])); ub=qrot(q,np.array([0,1.,0])); f=f-ub*np.clip((np.abs(f[:,1:2])-.5)*2,0,1)*f[:,1:2]; f[:,1]=0; f=nrm(gaussian_filter1d(f,HZ*.06,axis=0)); 
        lat=np.stack([f[:,2],0*T,-f[:,0]],-1); up=np.array([0,1.,0]); s.fwd=f; s.lat=lat
        for part,js in (('hip',[0]),('sp',SP),('nk',[12,13]),):
            for kind,ax in (('fwd',lat),('side',f),('twist',np.broadcast_to(up,f.shape))):
                k=s.add.get(part+'_'+kind)
                if not k: continue
                a=np.radians(track(T,k)[:,0])/len(js)
                for j in js:
                    ch=[];c=PAR[j]
                    while c>=0: ch.append(c); c=PAR[c]
                    par=np.tile([0,0,0,1.],(s.N,1))
                    for c in ch[::-1]: par=qmul(par,s.rot[:,c])
                    W=np.concatenate([ax*np.sin(a/2)[:,None],np.cos(a/2)[:,None]],-1)
                    s.rot[:,j]=qmul(qinv(par),qmul(W,qmul(par,s.rot[:,j])))
    # ---------- pasos
    def feet(s):
        T=s.T;N=s.N; P,Gq=fk(s.rot,s.pos,s.off); D={0:P[:,4].copy(),1:P[:,8].copy()}; s.D=D
        out={0:np.zeros((N,3)),1:np.zeros((N,3))}; plant=np.zeros((N,2)); s.steps=[]
        def interval_off(side,i):   # cuanto dura el vuelo pedido por la captura
            j=i
            while j<N and s.con[j,side]<.5: j+=1
            return j
        st={}
        for sd in (0,1): st[sd]=dict(mode='P',p=D[sd][0].copy(),since=-99); st[sd]['p'][1]=s.gy[0]
        kick={sd:[k for k in s.kicks if k['side']==sd] for sd in (0,1)}
        sl=np.zeros(N,bool)
        for a,b in s.slide: sl|=(T>=a)&(T<b)
        fr=np.zeros(N,bool)
        for a,b in s.free: fr|=(T>=a)&(T<b)
        gy=s.gy; GY=(lambda p,i: s.gfun(p,T[i])) if s.gfun else (lambda p,i: gy[i])
        for i in range(N):
            for sd in (0,1):
                S=st[sd]; O=st[1-sd]; t=T[i]
                k=[k for k in kick[sd] if abs(k['t'][0]-t)<.5/HZ]
                if k:
                    k=k[0]; a=i; b=min(N-1,int(round((k['t'][-1]-T[0])*HZ))); end=D[sd][b].copy(); end[1]=GY(end,b)
                    p0=out[sd][i-1].copy(); tt=np.array(k['t']); pts=[p0]+[np.asarray(q(s) if callable(q) else q,float) for q in k['p']]+[end]
                    from scipy.interpolate import Akima1DInterpolator
                    S.update(mode='S',a=a,b=b,corr=True,kick=Akima1DInterpolator(tt,np.array(pts),method='makima')(np.clip(T[a:b+1],tt[0],tt[-1]))); S['kick'][:,1]=np.maximum(S['kick'][:,1],gy[a:b+1]); s.steps.append((t,T[b],sd,'patada'))
                if fr[i] and not (S['mode']=='S' and S.get('kick') is not None):
                    if S.get('fo') is None: S['fo']=(out[sd][i-1] if i else D[sd][0])-D[sd][i]
                    S['fo']=S['fo']*np.exp(-1/HZ/.07); out[sd][i]=D[sd][i]+S['fo']; out[sd][i,1]=max(out[sd][i,1],GY(out[sd][i],i)); S['mode']='P'; S['p']=out[sd][i].copy(); S['since']=i-int(.2*HZ); continue
                if S.get('fo') is not None:
                    S['fo']=None
                    if out[sd][i-1,1]-GY(out[sd][i-1],i)>.03:   # aterriza
                        b=min(N-1,i+int(.10*HZ)); p1=D[sd][b].copy(); p1[1]=GY(p1,b); S.update(mode='S',a=i-1,b=b,corr=True,p0=out[sd][i-1].copy(),p1=p1,h=0,kick=None)
                    else: S['p'][1]=GY(S['p'],i)
                soon=any(0<k['t'][0]-t<.16 for k in kick[sd])
                if S['mode']=='S':
                    a,b=S['a'],S['b']; u=(i-a)/(b-a)
                    if S['kick'] is not None:
                        out[sd][i]=S['kick'][i-a]
                    else:
                        base=D[sd][i]; e=smooth(u) if S['corr'] else u*u*(3-2*u)
                        if S['corr']:
                            pt=S['p0']*(1-e)+S['p1']*e; pt[1]+=S['h']*np.sin(np.pi*min(1,u**.85))
                        else:
                            pt=base+(S['p0']-S['d0'])*(1-e)+(S['p1']-S['d1'])*e; pt[1]=GY(pt,i)+max(base[1]-gy[i],0,.02*np.sin(np.pi*u))*min(1,(1-u)*8)*min(1,u*10+.0)
                        out[sd][i]=pt
                    if i>=b: S['mode']='P'; S['p']=out[sd][i].copy(); S['p'][1]=GY(S['p'],i); S['since']=i
                if S['mode']=='P':
                    if sl[i]:
                        off=S.setdefault('soff',S['p']-D[sd][i]); S['p']=D[sd][i]+off*max(0,1-(t-[a for a,b in s.slide if a<=t<b][0])/.25); S['p'][1]=GY(S['p'],i); out[sd][i]=S['p']; plant[i,sd]=2; continue
                    S.pop('soff',None)
                    S['p'][1]=GY(S['p'],i); out[sd][i]=S['p']; plant[i,sd]=1
                    if soon: continue
                    if s.con[i,sd]<.5 and i-S['since']>.09*HZ:
                        j=interval_off(sd,i)
                        if j-i>.09*HZ and j<N:
                            b=j; p1=D[sd][min(N-1,j+6)].copy(); p1[1]=GY(p1,b)
                            if np.linalg.norm(p1-S['p'])>.07:
                                S.update(mode='S',a=i,b=b,corr=False,p0=S['p'].copy(),d0=D[sd][i]*[1,0,1],p1=p1,d1=D[sd][b]*[1,0,1],kick=None); s.steps.append((t,T[b],sd,'clip')); continue
                    if s.con[i,sd]<.5 and i-S['since']<=.09*HZ and interval_off(sd,i)-i>.12*HZ: continue
                    la=min(N-1,i+int(.09*HZ)); e=np.linalg.norm((D[sd][la]-S['p'])[[0,2]]); hip=s.pos[la]; rch=np.linalg.norm((S['p']-hip))/s.leg
                    busy=O['mode']=='S'
                    if s.con[i:min(N,i+int(.17*HZ)),sd].min()<.5 and s.con[i,sd]>.5: continue   # la captura ya va a levantar este pie: no inventar un paso
                    thr=.20 if not busy else .52
                    if i-S['since']<.10*HZ: thr=max(thr,.45)
                    if (e>thr or (rch>1.17 and e>.1)) and not (busy and O.get('kick') is not None):
                        dist=e; vel=np.linalg.norm(s.pos[min(N-1,i+24),[0,2]]-s.pos[i,[0,2]])/.1
                        du=np.clip(.21+.16*dist-.035*vel,.16,.34); b=min(N-1,i+int(du*HZ)); p1=D[sd][min(N-1,b+int(.07*HZ))].copy(); p1[1]=GY(p1,b)
                        if b-i>5: S.update(mode='S',a=i,b=b,corr=True,p0=S['p'].copy(),p1=p1,h=.045+.09*min(1,np.linalg.norm(p1-S['p'])),kick=None); s.steps.append((t,T[b],sd,'ajuste'))
        for sd in (0,1): 
            sg=gaussian_filter1d(out[sd],1.6,axis=0); m=(plant[:,sd]==1)[:,None]; out[sd]=np.where(m,out[sd],sg)
        s.ball=out; s.plant=plant
    def solve(s,iters=1):
        """piernas y brazos por IK; devuelve posiciones objetivo"""
        N=s.N; P,Gq=fk(s.rot,s.pos,s.off); lens=np.linalg.norm(s.off,axis=1); drop=np.zeros(N)
        for ps in range(2):
            pel=s.pos.copy(); pel[:,1]-=drop; P,Gq=fk(s.rot,pel,s.off); need=np.zeros(N)
            for sd,(u,l,f,t) in enumerate(((1,2,3,4),(5,6,7,8))):
                v=P[:,t]-P[:,f]; ank=s.ball[sd]-v; ank[:,1]=np.maximum(ank[:,1],np.where(s.plant[:,sd]>0,s.ball[sd][:,1],-9)+.055); 
                L=(lens[l]+lens[f])*.985; hip=P[:,u]; d=ank-hip; r=np.linalg.norm(d,axis=1)
                # levantar talon si no alcanza
                ov=r>L; 
                if ov.any():
                    fl=lens[t]; c=s.ball[sd]; tgt=hip+nrm(d)*L; w=nrm(tgt-c)*fl; k=np.clip((r-L)/.07,0,1)[:,None]; ank=c+nrm((ank-c)*(1-k)+w*k)*fl; ank[:,1]=np.maximum(ank[:,1],np.where(s.plant[:,sd]>0,s.ball[sd][:,1],-9)+.055); d=ank-hip; r=np.linalg.norm(d,axis=1)
                need=np.maximum(need,np.where(s.plant[:,sd]>0,r-L,(r-L)*0))
                P[:,l],P[:,f]=ik2(hip,ank,lens[l],lens[f],P[:,l],qrot(Gq[:,0],np.array([0,0,1.]))); P[:,t]=P[:,f]+nrm(s.ball[sd]-P[:,f])*lens[t]
            if ps==0: drop=gaussian_filter1d(maximum_filter1d(np.maximum(need,0)*1.05,int(.12*HZ)),HZ*.035)
        s.P=P; s.Gq=Gq; s.lens=lens
        for h in s.hands: s.hand(h)
        return P
    def hand(s,h):
        """h: side, t=(a,b,c,d) trapecio suave, fn(s)->[N,3], elbow opcional"""
        T=s.T; a,b,c,d=h['t']; w=(smooth((T-a)/(b-a))*(1-smooth((T-c)/(d-c)))*h.get('w',1))[:,None]
        i0=max(0,int((a-T[0])*HZ)-1); i1=min(s.N,int((d-T[0])*HZ)+2); sl=slice(i0,i1); sh,el,ha=(16,17,18) if h['side']==0 else (20,21,22); P=s.P
        if h.get('joint')=='elbow':
            tg=h['fn'](s); dlt=(tg-P[:,el])*w; P[sl,el]=P[sl,sh]+nrm(P[sl,el]+dlt[sl]-P[sl,sh])*s.lens[el]; P[sl,ha]=P[sl,el]+nrm(P[sl,ha]+dlt[sl]-P[sl,el])*s.lens[ha]; return
        tg=P[:,ha]+(h['fn'](s)-P[:,ha])*w; e,hh=ik2(P[sl,sh],tg[sl],s.lens[el],s.lens[ha],P[sl,el],-s.fwd[sl]*.3+np.array([0,-1,0])); P[sl,el]=e; P[sl,ha]=hh
def ik2(a,c,l1,l2,pole,fallback):
    d=c-a; r=np.linalg.norm(d,axis=1,keepdims=True); rr=np.clip(r,abs(l1-l2)+.02,(l1+l2)*.995); u=d/(r+1e-9); c=a+u*rr
    x=(l1*l1-l2*l2+rr*rr)/(2*rr); h=np.sqrt(np.maximum(l1*l1-x*x,0)); pv=pole-a; pv=pv-(pv*u).sum(1,keepdims=True)*u
    fb=fallback-(fallback*u).sum(1,keepdims=True)*u; m=np.linalg.norm(pv,axis=1,keepdims=True); k=np.clip(m/.05,0,1); n=nrm(nrm(pv)*k+nrm(fb)*(1-k)); return a+u*x+n*h,c
# ---------- cuerpo fisico: 23 masas por peleador, huesos rigidos, musculos PD, colisiones de capsulas
MASS=np.array([.16,.05,.075,.02,.006,.05,.075,.02,.006,.08,.09,.12,.03,.02,.07,.015,.02,.018,.012,.015,.02,.018,.012]); MASS/=MASS.sum()
BR=[(PAR[j],j) for j in range(1,23)]+[(1,5),(1,9),(5,9),(1,10),(5,10),(10,15),(10,19),(16,20),(12,16),(12,20),(11,16),(11,20),(0,10),(9,11),(10,12),(11,13),(12,14)]
CAPS=[(0,9),(9,10),(10,11),(11,12),(12,14),(11,16),(16,17),(17,18),(11,20),(20,21),(21,22),(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8)]
R_LINE=.043; R_HEAD=.125; R_FIST=.062
@njit(cache=True)
def seg_seg(p1,q1,p2,q2):
    d1=q1-p1;d2=q2-p2;r=p1-p2;a=(d1*d1).sum()+1e-12;e=(d2*d2).sum()+1e-12;f=(d2*r).sum();c=(d1*r).sum();b=(d1*d2).sum();den=a*e-b*b
    s=min(max((b*f-c*e)/den,0.),1.) if den>1e-9 else 0.; t=(b*s+f)/e
    if t<0: t=0.; s=min(max(-c/a,0.),1.)
    elif t>1: t=1.; s=min(max((b-c)/a,0.),1.)
    return s,t
@njit(cache=True)
def simulate(X,V,A,pin,gain,mass,br,bl,caps,cr,imp_i,imp_f,imp_v,ignore,HZs,sub,gyy):
    F,N,J,_=X.shape; out=np.zeros_like(X); x=X[:,0].copy(); v=V[:,0].copy(); dt=1./(HZs*sub); log=[]; out[:,0]=x; nc=len(caps); po=np.zeros((F,J,3))
    lam=np.exp(-dt/.035)
    for i in range(1,N):
        for s in range(sub):
            a=(s+1)/sub; old=x.copy()
            for f in range(F):
                for j in range(J):
                    if pin[f,i,j]>0:
                        for c in range(3):
                            if pin[f,i-1,j]==0 and s==0: po[f,j,c]=x[f,j,c]-X[f,i-1,j,c]
                            po[f,j,c]*=lam
            for f in range(F):
                for j in range(J):
                    k=gain[f,i,j]
                    for c in range(3):
                        xt=X[f,i-1,j,c]*(1-a)+X[f,i,j,c]*a; vt=V[f,i-1,j,c]*(1-a)+V[f,i,j,c]*a; at=A[f,i,j,c]
                        damp=1.7 if k<30 else 2.
                        v[f,j,c]+=dt*(k*k*(xt-x[f,j,c])+damp*k*(vt-v[f,j,c])+at*min(1.,k/25.)-(9.81*max(0.,1-k/25.)*.6 if c==1 else 0.))
                        x[f,j,c]+=dt*v[f,j,c]
            if s==0:
                for m in range(len(imp_i)):
                    if imp_i[m]==i:
                        for j in range(J):
                            for c in range(3): x[imp_f[m],j,c]+=dt*imp_v[m,j,c]
            for it in range(8):
                for f in range(F):
                    for b in range(len(br)):
                        p,q=br[b]; wp=0. if pin[f,i,p]>0 else 1/mass[f,p]; wq=0. if pin[f,i,q]>0 else 1/mass[f,q]
                        if wp+wq==0: continue
                        d=x[f,q]-x[f,p]; r=np.sqrt((d*d).sum())+1e-9; L=bl[f,i,b]; g=(r-L)/r/(wp+wq)*(1. if b<22 else .5); x[f,p]+=d*g*wp; x[f,q]-=d*g*wq
                    for j in range(J):
                        if pin[f,i,j]>0:
                            for c in range(3): x[f,j,c]=X[f,i-1,j,c]*(1-a)+X[f,i,j,c]*a+po[f,j,c]
                        elif x[f,j,1]<gyy[f,i]+.0: x[f,j,1]=gyy[f,i]+.0
                if F==2 and it%2==1:
                    for m in range(nc):
                        for n in range(nc):
                            if ignore[i,m,n]: continue
                            a1,b1=caps[m];a2,b2=caps[n]; R=cr[m]+cr[n]
                            mid=(x[0,a1]+x[0,b1]-x[1,a2]-x[1,b2])*.5
                            if (mid*mid).sum()>1.3: continue
                            u,w=seg_seg(x[0,a1],x[0,b1],x[1,a2],x[1,b2]); pa=x[0,a1]*(1-u)+x[0,b1]*u; pb=x[1,a2]*(1-w)+x[1,b2]*w; d=pb-pa; r=np.sqrt((d*d).sum())+1e-9
                            if m==nc or r>=R: continue
                            wa1=(1-u)/mass[0,a1]*(pin[0,i,a1]==0);wb1=u/mass[0,b1]*(pin[0,i,b1]==0);wa2=(1-w)/mass[1,a2]*(pin[1,i,a2]==0);wb2=w/mass[1,b2]*(pin[1,i,b2]==0)
                            den=(1-u)*wa1+u*wb1+(1-w)*wa2+w*wb2
                            if den<1e-9: continue
                            g=(R-r)/r/den*.6; x[0,a1]-=d*g*wa1; x[0,b1]-=d*g*wb1; x[1,a2]+=d*g*wa2; x[1,b2]+=d*g*wb2
                            if it==7: log.append((i,m,n,R-r))
            v=(x-old)/dt
        out[:,i]=x
    return out,log
def physics(fs,events,impulses,ignore_pairs):
    """events: (fighter,t,{joint:caida 0..1},duracion). impulses: (t,fighter,joint,vec m/s,alcance)"""
    T=fs[0].T;N=len(T);X=np.stack([gaussian_filter1d(f.P,.9,axis=0) for f in fs]); 
    for k,f in enumerate(fs):      # el pie plantado no se suaviza: queda clavado
        for sd,j in ((0,4),(1,8)): X[k,:,j]=f.P[:,j]
    V=np.gradient(X,axis=1)*HZ; A=np.gradient(V,axis=1)*HZ
    A=np.clip(gaussian_filter1d(A,2,axis=1),-900,900); gain=np.full((len(fs),N,23),70.); gain[:,:,[0,1,5]]=80; gain[:,:,[14,13]]=45
    for (f,t,js,du) in events:
        u=T-t; env=np.where(u<0,0,np.where(u<.03,u/.03,1-smooth((u-.03-du*.25)/du)))
        for j,d in js.items(): gain[f,:,j]*=(1-d*env)
    pin=np.zeros((len(fs),N,23))
    for k,f in enumerate(fs):
        for sd,j in ((0,4),(1,8)):
            pin[k,:,j]=1
            for q in f.kicks:
                if q['side']==sd: pin[k,(T>q['t'][0]+.08)&(T<q['t'][-1]-.05),j]=0
    mass=np.stack([MASS*f.mass for f in fs]); mass=np.maximum(mass,.6); br=np.array(BR); bl=np.linalg.norm(X[:,:,br[:,0]]-X[:,:,br[:,1]],axis=-1)
    for k,f in enumerate(fs):
        for b in range(22): bl[k,:,b]=f.lens[br[b,1]]
    cr=np.array([R_LINE]*len(CAPS)); cr[4]=R_LINE; caps=np.array(CAPS)
    # cabeza y punos como capsulas degeneradas
    caps=np.concatenate([caps,[[14,14],[18,18],[22,22]]]); cr=np.concatenate([cr,[R_HEAD,R_FIST,R_FIST]])
    ig=np.zeros((N,len(caps),len(caps)),bool)
    for (a,b,ms,ns) in ignore_pairs:
        t=(T>=a)&(T<b)
        for m in (ms if ms is not None else range(len(caps))):
            for n in (ns if ns is not None else range(len(caps))): ig[t,m,n]=True
    ii=np.array([int(round((t-T[0])*HZ)) for t,*_ in impulses]+[-1]); ff=np.array([i[1] for i in impulses]+[0]); vv=np.zeros((len(impulses)+1,23,3))
    for m,(t,f,j,vec,reach) in enumerate(impulses):
        d=np.linalg.norm(X[f,ii[m]]-X[f,ii[m],j],axis=1); vv[m]=np.exp(-(d/reach)**2)[:,None]*np.array(vec)
    out,log=simulate(X,V,A,pin,gain,mass,br,bl,caps,cr,ii,ff,vv,ig,HZ,SUB,np.stack([np.minimum(f.gy,np.minimum(f.ball[0][:,1],f.ball[1][:,1])) for f in fs]))
    return out,log
def cloth(P,G_dir,anchor,n,L,T,wind,seed,width_dir=None,mass_drag=2.2):
    """tira verlet anclada; P=[N,23,3] posiciones para colision con cabeza/torso"""
    N=len(T); x=np.zeros((n,3)); a0=anchor[0]; 
    for k in range(n): x[k]=a0+G_dir[0]*L/n*k
    return _cloth(anchor,G_dir,P,x,L/(n-1),wind,HZ,8)
@njit(cache=True)
def _cloth(anchor,gd,P,x,sl,wind,hz,sub):
    N=len(anchor);n=len(x);v=np.zeros_like(x);out=np.zeros((N,n,3));dt=1./(hz*sub)
    for warm in range(2):
        for i in range(N if warm else 1):
            for s in range(sub if warm else 2000):
                f=(s+1)/sub if warm else 1.; k=max(i-1,0); a=anchor[k]*(1-f)+anchor[i]*f; g=gd[i]; old=x.copy()
                for j in range(n):
                    if j==0: x[0]=a; continue
                    if j==1: x[1]+= (a+g*sl-x[1])*.12
                    rel=wind[i]-v[j]; sp=np.sqrt((rel*rel).sum()); ph=i/hz*9.+j*.9
                    dr=rel*(2.6+.5*sp); dr[2]+=np.sin(ph)*min(sp*sp,30.)*.09; dr[1]+=np.cos(ph*.83)*min(sp*sp,30.)*.06
                    v[j]+=dt*dr; v[j,1]-=dt*9.81; x[j]+=dt*v[j]
                for it in range(12):
                    x[0]=a
                    for j in range(1,n):
                        d=x[j]-x[j-1]; r=np.sqrt((d*d).sum())+1e-9; c=(r-sl)/r
                        if j==1: x[j]-=d*c
                        else: x[j]-=d*c*.5; x[j-1]+=d*c*.5
                    for j in range(2,n):   # flexion
                        d=x[j]-x[j-2]; r=np.sqrt((d*d).sum())+1e-9; m=1.82*sl
                        if r<m:
                            c=(r-m)/r*.12; x[j]-=d*c; x[j-2]+=d*c*(1. if j>2 else 0.)
                    for j in range(2,n):
                        for (pj,qj,R) in ((14,14,.135),(12,11,.055),(11,10,.055),(10,9,.055),(9,0,.055)):
                            p=P[i,pj];q=P[i,qj]; e=q-p; l=(e*e).sum(); u=0. if l<1e-9 else min(max(((x[j]-p)*e).sum()/l,0.),1.); c2=p+e*u; d=x[j]-c2; r=np.sqrt((d*d).sum())+1e-9
                            if r<R: x[j]+=d*(R-r)/r
                        if x[j,1]<-.9: x[j,1]=-.9
                v=(x-old)/dt
            out[i]=x
    return out
