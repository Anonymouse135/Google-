"""Motor de actuación. Captura de movimiento real (CMU) como base + dirección encima.
Todo se calcula a 48 poses/s (24 fps + submuestras para el desenfoque de movimiento).
Convención: el cuerpo en reposo mira a +Z, su izquierda es +X, arriba +Y. Metros y segundos."""
import numpy as np, os, json, functools
from scipy.spatial.transform import Rotation as Rt
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
import bvh
FPS=48
CMU=os.environ.get('CMU','/home/user/una-dinosauria/cmu-mocap/data/')
J=['hips','spine','chest','neck','head','lsho','larm','lfore','lhand','rsho','rarm','rfore','rhand','lup','lleg','lfoot','ltoe','rup','rleg','rfoot','rtoe']
PAR=dict(spine='hips',chest='spine',neck='chest',head='neck',lsho='chest',larm='lsho',lfore='larm',lhand='lfore',rsho='chest',rarm='rsho',rfore='rarm',rhand='rfore',
 lup='hips',lleg='lup',lfoot='lleg',ltoe='lfoot',rup='hips',rleg='rup',rfoot='rleg',rtoe='rfoot')
UP=['spine','chest','neck','head','lsho','larm','lfore','lhand','rsho','rarm','rfore','rhand']
Rx=lambda a:bvh.axrot('X',np.asarray(a,float)); Ry=lambda a:bvh.axrot('Y',np.asarray(a,float)); Rz=lambda a:bvh.axrot('Z',np.asarray(a,float))
nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
mv=lambda R,v:np.einsum('...ij,...j->...i',R,v)
def ss(x): x=np.clip(x,0,1); return x*x*x*(x*(6*x-15)+10)
def smooth(a,s): return gaussian_filter1d(a,s*FPS,axis=0,mode='nearest') if s>0 else a
def slerp(A,B,w):
    d=Rt.from_matrix(np.swapaxes(A,-1,-2)@B).as_rotvec(); return A@Rt.from_rotvec(d*np.asarray(w)[:,None]).as_matrix()
def arc(a,b):
    """rotación mínima que lleva a->b (N,3)"""
    a,b=np.broadcast_arrays(nrm(a),nrm(b)); v=np.cross(a,b); c=(a*b).sum(-1); s=np.linalg.norm(v,axis=-1); ang=np.arctan2(s,c)
    return Rt.from_rotvec(nrm(v)*ang[...,None]).as_matrix()

class Body:
    def __init__(s,H,sho=.112,hip=.052,torso=1.0,rad=.10,belly=0.0,arm=1.0,head=1.0):
        s.H=H; s.rad=rad; s.belly=belly
        o={}; Y=np.array([0,1,0.]); X=np.array([1,0,0.])
        s.ank=.043*H; s.shin=.242*H; s.thigh=.246*H; s.ua=.166*H*arm; s.fa=.142*H*arm
        o['spine']=.05*H*Y; o['chest']=.09*H*Y; o['neck']=np.array([0,.148*H,-.004*H]); o['head']=np.array([0,.046*H,.004*H])
        for q,g in (('l',1),('r',-1)):
            o[q+'sho']=np.array([g*.02*H,.108*H,0]); o[q+'arm']=np.array([g*(sho-.02)*H,0,-.004*H])
            o[q+'fore']=g*s.ua*X; o[q+'hand']=g*s.fa*X
            o[q+'up']=np.array([g*hip*H,-.0*H,0]); o[q+'leg']=-s.thigh*Y; o[q+'foot']=-s.shin*Y; o[q+'toe']=np.array([0,-s.ank+.016,.080*H])
        s.off=o; s.hipH=s.ank+s.shin+s.thigh

@functools.lru_cache(64)
def clip(name):
    m=bvh.load(f"{CMU}{int(name.split('_')[0]):03d}/{name}.bvh"); r=m['rest']
    G={j:m['rot'][j].copy() for j in J}; can=lambda b,a:nrm((r[b]-r[a])[None])[0]
    C={'larm':(1,0,0),'lfore':(1,0,0),'rarm':(-1,0,0),'rfore':(-1,0,0)}; ch=dict(larm='lfore',lfore='lhand',rarm='rfore',rfore='rhand')
    for j,d in C.items(): G[j]=G[j]@arc(np.array([d],float),can(ch[j],j)[None])
    for q in 'lr':
        for a,b in((q+'up',q+'leg'),(q+'leg',q+'foot')): G[a]=G[a]@arc(np.array([[0,-1.,0]]),can(b,a)[None])
    leg=r['hips'][1]-r['ltoe'][1]
    return dict(G=G,root=m['pos']['hips'],fps=m['fps'],leg=leg,floor=np.percentile(np.minimum(m['pos']['ltoe'][:,1],m['pos']['rtoe'][:,1]),2))
def mirror(G,root):
    M=np.diag([-1,1,1.]); sw=lambda j:('r'+j[1:] if j[0]=='l' else 'l'+j[1:]) if j not in('hips','spine','chest','neck','head') else j
    return {j:M@G[sw(j)]@M for j in G},root*[-1,1,1]
def take(name,t0,t1,speed=1.0,mir=False,body=None):
    """Fragmento de clip -> dict con G (rumbo quitado), root relativo al rumbo, heading."""
    c=clip(name); n=max(2,int(round((t1-t0)/speed*FPS))+1); f=np.linspace(t0,t1,n)*c['fps']; i=np.clip(f.astype(int),0,len(c['root'])-2); w=f-i
    root=c['root'][i]*(1-w)[:,None]+c['root'][i+1]*w[:,None]; root=root-[0,c['floor'],0]
    G={j:slerp(c['G'][j][i],c['G'][j][i+1],w) for j in J}
    if mir: G,root=mirror(G,root)
    k=(body.hipH/(c['leg'])) if body else 1; root=root*k
    fz=mv(G['hips'],np.array([0,0,1.])); hd=np.unwrap(np.arctan2(fz[:,0],fz[:,2]))
    return dict(G=G,root=root,hd=hd,n=n)
def concat(parts,fades):
    """Une fragmentos (ya sin rumbo) con mezcla suave de poses."""
    A=parts[0]; 
    for B,f in zip(parts[1:],fades):
        k=int(f*FPS); na,nb=A['n'],B['n']; k=min(k,na-1,nb-1); w=ss(np.linspace(0,1,k)); C={}
        for j in J: C[j]=np.concatenate([A['G'][j][:na-k],slerp(A['G'][j][na-k:],B['G'][j][:k],w),B['G'][j][k:]])
        r=np.concatenate([A['root'][:na-k],A['root'][na-k:]*(1-w)[:,None]+B['root'][:k]*w[:,None],B['root'][k:]])
        A=dict(G=C,root=r,hd=np.zeros(len(r)),n=na+nb-k)
    return A
def unhead(p,sig=.35,keep=1.0,sway=.6):
    """Quita rumbo y desplazamiento; conserva el balanceo natural del cuerpo."""
    h=smooth(p['hd'],sig); R=Ry(-h); 
    G={j:R@p['G'][j] for j in J}; xz=p['root'].copy(); slow=smooth(xz,.5); d=mv(R,(xz-slow)); r=np.stack([d[:,0]*sway,p['root'][:,1],d[:,2]*sway],1)
    return dict(G=G,root=r,hd=np.zeros(p['n']),n=p['n'])

class Actor:
    def __init__(s,name,body,T,start=0.0):
        s.name=name; s.b=body; s.T=T; s.n=int(round(T*FPS))+1; s.t=np.arange(s.n)/FPS; s.ch={}; s.hands={'l':[],'r':[]}; s.look=[]; s.imp=[]; s.plan=None; s.F=None; s.events=[]
    def base(s,parts,fades=None):
        ps=[unhead(take(*p[:3],**(p[3] if len(p)>3 else {}),body=s.b)) for p in parts]
        m=concat(ps,fades or [.35]*(len(ps)-1)); 
        if m['n']<s.n:  # prolongar en vaivén: nadie queda congelado
            idx=np.concatenate([np.arange(m['n']),np.arange(m['n']-2,0,-1)]); idx=np.tile(idx,s.n//len(idx)+1)[:s.n]
        else: idx=np.arange(s.n)
        s.G={j:smooth_rot(m['G'][j][idx],.03) for j in J}; s.rootb=smooth(m['root'][idx],.05); return s
    def k(s,ch,keys): s.ch[ch]=keys; return s
    def v(s,ch,d=0.0):
        k=s.ch.get(ch)
        if k is None: return np.full(s.n,float(d))
        if callable(k): return k(s.t)
        t=np.array([a[0] for a in k],float); v=np.array([a[1] for a in k],float)
        if len(t)==1: return np.full(s.n,v[0])
        return PchipInterpolator(t,v)(np.clip(s.t,t[0],t[-1]))
    def impulse(s,ch,t0,amp,f=2.2,z=.45): s.imp.append((ch,t0,amp,f,z)); return s
    def _imp(s,ch):
        r=np.zeros(s.n)
        for c,t0,a,f,z in s.imp:
            if c==ch:
                x=np.clip(s.t-t0,0,None); w=2*np.pi*f; wd=w*np.sqrt(1-z*z); r+=a*np.exp(-z*w*x)*np.sin(wd*x)*1.6
        return r
    def V(s,ch,d=0.0): return s.v(ch,d)+s._imp(ch)
    def aim(s,t0,t1,fn,w=1.0,ease=.28): s.look.append((t0,t1,fn,w,ease)); return s
    def hand(s,q,t0,tin,tout,t1,fn,rot=None,pole=None,w=1.0): s.hands[q].append((t0,tin,tout,t1,fn,rot,pole,w)); return s
    # ---- plan de pies
    def feet(s,l,r,steps):
        """l,r=(x,z,yaw°) iniciales; steps=[(pie,t0,t1,x,z,yaw°[,alto,modo])]  modo: 'f' talón, 'b' punta"""
        s.plan=dict(l=l,r=r,steps=sorted(steps,key=lambda a:a[1])); return s
    def _plan(s):
        b=s.b; out={}; toe=b.off['ltoe']; heel=np.array([0,-b.ank,-.035*b.H]); con={}
        for q in 'lr':
            x0=s.plan[q]; P=np.tile([x0[0],b.ank,x0[1]],(s.n,1)).astype(float); yaw=np.full(s.n,np.radians(x0[2])); pit=np.zeros(s.n); c=np.ones(s.n); cur=x0
            for st in [a for a in s.plan['steps'] if a[0]==q]:
                _,t0,t1,x,z,y=st[:6]; h=st[6] if len(st)>6 else .07; mo=st[7] if len(st)>7 else 'f'; u=np.clip((s.t-t0)/(t1-t0),0,1); w=.55*(u*u*(3-2*u))+.45*ss(u)
                dst=np.array([x,b.ank,z]); src=np.array([cur[0],b.ank,cur[1]]); a=s.t>=t0
                P[a]=(src+(dst-src)*w[:,None])[a]; P[a,1]+=(h*np.sin(np.pi*np.clip(u,0,1)**.85)**1.3)[a]
                yaw[a]=np.radians(cur[2]+(y-cur[2])*w)[a]
                d=min(.16,(t1-t0)*.5); L=np.hypot(x-cur[0],z-cur[1]); g=min(1,L/.35)
                pre=np.clip((s.t-(t0-d))/d,0,1); off=np.where(s.t<t0,ss(pre),1-ss(np.clip(u/.55,0,1)))*(1 if mo=='f' else .45)
                lan=np.where(u<1,ss(np.clip((u-.45)/.5,0,1)),1-ss(np.clip((s.t-t1)/.10,0,1)))*(s.t>t0)
                pit+=g*(np.radians(38)*off*(s.t>t0-d)+(np.radians(-14) if mo=='f' else np.radians(20))*lan)
                c[(s.t>t0)&(s.t<t1)]=0; s.events.append((round(t1,3),'paso',q,float(x),float(z),float(g))); cur=(x,z,y)
            R=Ry(yaw)@Rx(pit)   # pitch>0: talón arriba, pivota en la punta; <0: pivota en el talón
            piv=np.where(pit[:,None]>0,toe[None],heel[None]); A=P+mv(Ry(yaw),piv)-mv(R,piv); out[q]=(A,R); con[q]=c
        s.F=out; s.contact=con; return out
    # ---- resolver
    def solve(s):
        b=s.b; n=s.n; G={j:s.G[j].copy() for j in J}; hd=np.radians(s.V('yaw')); H=Ry(hd)
        if s.plan:
            F=s._plan(); fl,fr=F['l'][0],F['r'][0]; cl,cr=s.contact['l'],s.contact['r']
            wl=smooth(np.where(cr<.5,.80,np.where(cl<.5,.20,.5)),.13); w=wl+s.V('peso')*.5  # + = izquierda
            mid=fl*w[:,None]+fr*(1-w)[:,None]; root=smooth(mid,.11)[:, [0,2]]
            sw=mv(H,s.rootb*[1,0,1]); rx=root[:,0]+sw[:,0]*.5+s.V('x'); rz=root[:,1]+sw[:,2]*.5+s.V('z')
            for t0,t1,e0,e1,k in getattr(s,'masa',[]):   # tramo físico: posición y VELOCIDAD de la cadera en X
                from scipy.interpolate import CubicHermiteSpline as CH
                T_=[a[0] for a in k]; f=CH(T_,[a[1] for a in k],[a[2] for a in k])(np.clip(s.t,T_[0],T_[-1])); wm=np.minimum(ss((s.t-t0)/e0),ss((t1-s.t)/e1)); rx=rx*(1-wm)+f*wm
            yb=np.clip(s.rootb[:,1],0,b.hipH*.985); ry=yb+s.V('dy')
        else: rx,ry,rz=s.path[:,0],s.path[:,1]+s.V('dy'),s.path[:,2]
        root=np.stack([rx,ry,rz],1)
        # torso: cadera -> columna -> pecho -> cuello (cada uno con su parte)
        P,Rl,Tw=[np.radians(s.V(c)) for c in('pitch','roll','twist')]; hp,hr,ht=[np.radians(s.V(c)) for c in('hpitch','hroll','htwist')]
        cp,cr_,ct=[np.radians(s.V(c)) for c in('cpitch','croll','ctwist')]; np_,nr,nt=[np.radians(s.V(c)) for c in('npitch','nroll','ntwist')]
        P,Rl=[smooth(x,.03) for x in(P,Rl)]; acx=np.gradient(np.gradient(smooth(np.stack([rx,rz],1),.05),axis=0),axis=0)*FPS**2; la=mv(np.swapaxes(H,1,2),np.stack([acx[:,0],0*rx,acx[:,1]],1)); la=smooth(np.clip(la,-9,9),.05); cp=cp-np.radians(.75)*la[:,2]; cr_=cr_+np.radians(.6)*la[:,0]; np_=np_-np.radians(.5)*np.roll(la[:,2],2)
        w=s.v('base',1.0)  # cuánta captura queda en el torso/brazos
        mk=lambda a,r,t:Ry(t)@Rx(a)@Rz(r)
        Ah=mk(hp,hr,ht); As=mk(hp+P*.45,hr+Rl*.45,ht+Tw*.4); Ac=mk(hp+P+cp,hr+Rl+cr_,ht+Tw+ct); An=mk(hp+P*.8+cp*.7+np_*.5,hr+Rl*.8+cr_*.6+nr*.5,ht+Tw+ct+nt*.5); Ad=mk(hp+P*.55+cp*.4+np_,hr+Rl*.5+cr_*.3+nr,ht+Tw*.9+ct*.8+nt)
        I=np.broadcast_to(np.eye(3),(n,3,3))
        for j in J:
            if j in('lup','lleg','lfoot','ltoe','rup','rleg','rfoot','rtoe'): continue
            g=G[j] if (w>.999).all() or j not in('spine','chest','neck','head') else slerp(np.array(I),G[j],w)
            A=Ah if j=='hips' else As if j=='spine' else An if j=='neck' else Ad if j=='head' else Ac
            G[j]=H@A@g
        br=s.v('resp_amp',1.0); fr_=s.v('resp_hz',.28); ph=np.cumsum(fr_)/FPS*2*np.pi+s.v('resp_fase',0)[0]; bw=(np.sin(ph)+.25*np.sin(2*ph+.6)); s.breath=bw*br
        cl=np.radians(s.v('hombros',0)+1.6*s.breath); 
        for q,g in(('l',1),('r',-1)):   # hombros: subir y cerrar
            enc=np.radians(s.v('encoger',0)); C=G['chest']@Ry(-g*enc)@Rz(g*cl); s_=q+'sho'; rel=np.swapaxes(H@Ac,1,2)@G[s_]; G[s_]=C@slerp(np.array(I),rel,np.full(n,.5))
        ab=np.radians(s.v('abrir',0))   # brazos separados del cuerpo (volumen)
        for q,g in(('l',1),('r',-1)):
            A=G['chest']@Rz(g*ab)@np.swapaxes(G['chest'],1,2)
            for j in('arm','fore','hand'): G[q+j]=A@G[q+j]
        root[:,1]+=0
        X=s.fk(G,root,legs=False)
        # cabeza: los ojos llegan primero, la cabeza después
        ey=np.zeros((n,2)); eyw=np.zeros(n)
        for t0,t1,fn,wt,ea in s.look:
            tgt=fn(s.t) if callable(fn) else np.tile(np.asarray(fn,float),(n,1)); eye=X['head']+mv(G['head'],np.array([0,.06*b.H,.05*b.H])); d=nrm(tgt-eye)
            we=np.clip(np.minimum((s.t-t0)/.09,(t1-s.t)/.12),0,1); wh=ss(np.minimum((s.t-t0-.07)/ea,(t1+.15-s.t)/ea))*wt
            hz=mv(G['head'],np.array([0,0,1.])); Rlook=arc(hz,d); rv=Rt.from_matrix(Rlook).as_rotvec(); a=np.linalg.norm(rv,axis=1,keepdims=True); rv=rv*np.minimum(1,np.radians(62)/(a+1e-9))
            G['head']=Rt.from_rotvec(rv*wh[:,None]).as_matrix()@G['head']; G['neck']=Rt.from_rotvec(rv*wh[:,None]*.4).as_matrix()@G['neck']
            up=level(G['head']); G['head']=slerp(G['head'],up,wh*.6)
            X=s.fk(G,root,legs=False)
            loc=mv(np.swapaxes(G['head'],1,2),d); e=np.degrees(np.stack([np.arctan2(loc[:,0],loc[:,2]),np.arcsin(np.clip(loc[:,1],-1,1))],1))
            ey=ey*(1-we[:,None])+e*we[:,None]
        s.eyes=np.clip(ey+np.stack([s.v('ojox'),s.v('ojoy')],1),[-34,-24],[34,20])
        s.G,s.X,s.root=G,X,root; s._feetfinal(); s._arms(); return s
    def fk(s,G,root,legs=True):
        o=s.b.off; X={'hips':root}
        for j in J[1:]:
            if not legs and j in('lleg','lfoot','ltoe','rleg','rfoot','rtoe'): continue
            X[j]=X[PAR[j]]+mv(G[PAR[j]],o[j])
        return X
    def _feetfinal(s):
        b=s.b; L=(b.thigh+b.shin)*.992
        need=np.full(s.n,-9.)
        for _ in range(2):   # la pelvis baja lo necesario para que ambos pies lleguen al piso
            X=s.fk(s.G,s.root,legs=False); ex=np.zeros(s.n)
            for q in 'lr':
                h=X[q+'up']; f=s.F[q][0]; d=np.hypot(h[:,0]-f[:,0],h[:,2]-f[:,2]); mx=f[:,1]+np.sqrt(np.clip(L*L-d*d,.05,None)); ex=np.maximum(ex,h[:,1]-mx)
            from scipy.ndimage import maximum_filter1d
            s.root=s.root.copy(); s.root[:,1]-=smooth(maximum_filter1d(ex,9),.065)
        X=s.X=s.fk(s.G,s.root,legs=False)
        for q,g in(('l',1),('r',-1)):
            f,R=s.F[q]; h=X[q+'up']; fwd=mv(R,np.array([0,0,1.])); hz=mv(s.G['hips'],np.array([g*.16,0,1.])); pole=nrm(fwd*[1,.2,1]+hz*.9)
            k,e=ik(h,f,b.thigh,b.shin,pole); X[q+'leg']=k; X[q+'foot']=e; s.G[q+'foot']=R; X[q+'toe']=e+mv(R,b.off[q+'toe'])
    def _arms(s):
        b=s.b; X=s.X; G=s.G
        for q,g in(('l',1),('r',-1)):
            for t0,ti,to,t1,fn,rot,pole,w in s.hands[q]:
                u=np.minimum(ss((s.t-t0)/max(ti-t0,1e-3)),ss((t1-s.t)/max(t1-to,1e-3)))*w; m=u>1e-4
                if not m.any(): continue
                tg=fn(s.t) if callable(fn) else np.tile(np.asarray(fn,float),(s.n,1)); sh=X[q+'arm']
                cur=X[q+'hand']; T=cur*(1-u[:,None])+tg*u[:,None]; dd=np.linalg.norm(tg-cur,axis=1); T=T+mv(G['chest'],nrm(np.array([g*.55,-.35,.75])))*(np.sin(np.pi*np.clip(u/max(w,1e-3),0,1))*np.minimum(dd*.16,.07))[:,None]
                tr=s.v('temblor'); T=T+np.stack([np.sin(2*np.pi*f_*s.t+p_+g)*(.6+.4*np.sin(1.7*s.t+p_)) for f_,p_ in((7.3,.3),(8.9,1.7),(8.1,4.))],1)*(tr*.0055)[:,None]
                mid=(sh+T)/2; po=X[q+'fore']-mid
                if pole is not None: 
                    pw=mv(G['chest'],np.asarray(pole,float)); po=nrm(po)*(1-u[:,None])+pw*u[:,None]
                e,h=ik(sh,T,b.ua,b.fa,nrm(po),True); fd0=nrm(h-e); old=nrm(cur-X[q+'fore'])
                X[q+'fore']=np.where(m[:,None],e,X[q+'fore']); X[q+'hand']=np.where(m[:,None],h,X[q+'hand'])
                Hn=arc(old,fd0)@G[q+'hand']
                if rot is not None: R=rot(s.t) if callable(rot) else np.broadcast_to(rot,(s.n,3,3)); Hn=slerp(Hn,np.array(R),u)
                G[q+'hand']=np.where(m[:,None,None],Hn,G[q+'hand'])
            sh,h=X[q+'arm'],X[q+'hand']; ax=nrm(h-sh); pe=X[q+'fore']-sh; pe=pe-(pe*ax).sum(1,keepdims=True)*ax; loc=mv(np.swapaxes(G['chest'],1,2),pe); loc=smooth(loc+np.array([g*.012,-.03,-.03]),.06)
            e0=X[q+'fore'].copy(); e,h2=ik(sh,h,b.ua,b.fa,mv(G['chest'],loc)); X[q+'fore']=e; G[q+'hand']=arc(nrm(h-e0),nrm(h2-e))@G[q+'hand']; X[q+'hand']=h2
            limit_wrist(X,G,q,g,s.v('muneca'+q,65))
    def P(s,j,off=(0,0,0),lag=0):
        """punto pegado al cuerpo: articulación + desplazamiento local (para que otra mano lo agarre)."""
        g={'fore':'arm'}.get(j,j); p=s.X[j]+mv(s.G[g],np.asarray(off,float)); return p
def ik(a,t,l1,l2,pole,soft=False):
    d=t-a; D=np.linalg.norm(d,axis=1); Lm=l1+l2; a0=.93*Lm; D2=np.where(D>a0,a0+.065*Lm*(1-np.exp(-(D-a0)/(.065*Lm))),D) if soft else D; D2=np.clip(D2,abs(l1-l2)+.06*Lm,Lm*.997); u=d/(D[:,None]+1e-9); t2=a+u*D2[:,None]
    c=np.clip((l1*l1+D2*D2-l2*l2)/(2*l1*D2),-1,1); p=nrm(pole-(pole*u).sum(1,keepdims=True)*u); return a+u*(l1*c)[:,None]+p*(l1*np.sqrt(1-c*c))[:,None],t2
def level(R):
    f=mv(R,np.array([0,0,1.])); x=nrm(np.cross(np.array([0,1.,0]),f)); y=np.cross(f,x); return np.stack([x,y,f],-1)
def smooth_rot(R,s): a=smooth(R,s); U,_,V=np.linalg.svd(a); return U@V
def limit_wrist(X,G,q,g,mx=65):
    fd=nrm(X[q+'hand']-X[q+'fore']); hd=mv(G[q+'hand'],np.array([g,0,0.])); R=arc(fd,hd); rv=Rt.from_matrix(R).as_rotvec(); a=np.degrees(np.linalg.norm(rv,axis=1)); k=np.where(a>mx,mx/(a+1e-9),1)
    G[q+'hand']=Rt.from_rotvec(rv*(k-1)[:,None]).as_matrix()@G[q+'hand']
def handrot(q,fingers,palm):
    """orientación de mano: dedos hacia 'fingers', palma hacia 'palm' (mundo)"""
    g=1 if q=='l' else -1; f=nrm(np.atleast_2d(np.asarray(fingers,float))); p=np.atleast_2d(np.asarray(palm,float)); p=nrm(p-(p*f).sum(-1,keepdims=True)*f); x=f*g; y=-p; z=np.cross(x,y); return np.stack([x,y,z],-1)

def locomotion(act,name,t0,t1,speed,path0,yaw,loops,mir=False,fade=.22,wide=0.0):
    """Caminata cíclica en línea recta a partir de captura; pies bloqueados al piso."""
    b=act.b; p=take(name,t0-fade*speed/2,t1+fade*speed/2,speed,mir,b); h=smooth(p['hd'],.5); 
    vel=mv(Ry(-h),np.gradient(p['root'],axis=0)); G={j:Ry(-h)@p['G'][j] for j in J}
    k=int(fade*FPS); n=p['n']; w=ss(np.linspace(0,1,k)); cyc=n-k
    def loop(a,rot):
        head=a[:k]; tail=a[n-k:]; m=slerp(tail,head,w) if rot else tail*(1-w).reshape((-1,)+(1,)*(a.ndim-1))+head*w.reshape((-1,)+(1,)*(a.ndim-1)); return np.concatenate([a[k:n-k],m])
    G={j:loop(G[j],True) for j in J}; vel=loop(vel,False); y=loop(p['root'][:,1:2],False)[:,0]
    idx=np.arange(act.n)%cyc; act.G={j:smooth_rot(G[j][idx],.02) for j in J}; v=smooth(vel[idx],.03); vm=v.mean(0); lat=np.cumsum(v[:,0]-vm[0]); lat-=smooth(lat,1.2)
    fw=np.cumsum(v[:,2]); r=np.stack([lat,smooth(y[idx],.03),fw],1); R=Ry(np.radians(yaw)); act.path=mv(R,r)+[path0[0],0,path0[1]]; act.speed=vm[2]*FPS
    act.G={j:R@act.G[j] for j in J}
    X=act.fk(act.G,act.path); act.F={}; act.contact={}
    side=mv(R,np.array([1.,0,0]))
    for q,g in(('l',1),('r',-1)):
        toe,ank=X[q+'toe'],X[q+'foot']; Rf=act.G[q+'foot'].copy(); heel=ank+mv(Rf,np.array([0,-b.ank,-.035*b.H])); toe=toe+side*g*wide; heel=heel+side*g*wide; ank=ank+side*g*wide
        vt=smooth(np.linalg.norm(np.gradient(toe,axis=0),axis=1)*FPS,.03); vh=smooth(np.linalg.norm(np.gradient(heel,axis=0),axis=1)*FPS,.03); lim=max(.35,.42*act.speed)
        ct=(vt<lim)&(toe[:,1]<np.percentile(toe[:,1],5)+.05); chh=(vh<lim)&(heel[:,1]<np.percentile(heel[:,1],5)+.05)
        c=np.zeros((act.n,3)); st=np.zeros(act.n); prev=None; lock=None; mode=None
        for i in range(act.n):
            m='t' if ct[i] else 'h' if chh[i] else None
            if m and not mode:
                pt=(toe if m=='t' else heel)[i]; lock=np.array([pt[0],.016 if m=='t' else 0.,pt[2]]); act.events.append((round(i/FPS,3),'paso',q,float(pt[0]),float(pt[2]),1.0))
            elif m and mode and m!=mode:
                lock=(toe if m=='t' else heel)[i]+c[i-1]; lock[1]=.016 if m=='t' else 0.
            if m: c[i]=lock-(toe if m=='t' else heel)[i]; st[i]=1
            mode=m
        # corrección continua entre apoyos
        I=np.where(st>0)[0]
        if len(I): 
            for a in range(3): c[:,a]=np.interp(np.arange(act.n),I,c[I,a])
        c=np.where(st[:,None]>0,c,smooth(c,.02)); A=ank+c
        low=np.minimum((A+mv(Rf,b.off[q+'toe']))[:,1]-.016,(A+mv(Rf,np.array([0,-b.ank,-.035*b.H])))[:,1]); A[:,1]+=np.clip(-low,0,None)
        act.F[q]=(A,Rf); act.contact[q]=st
    act.ch.setdefault('yaw',[(0,0)]); act.G={j:np.swapaxes(R,-1,-2)@act.G[j] for j in J}; act.ch['yaw']=[(0,yaw)]
    act.plan=None; return act

FACE=['cejaL','cejaR','fruncir','parp','boca','sonrisa','labio','ojox_','ojoy_']
def export(actors,path,meta):
    """binario: por actor y pose -> 21 pos(3) + rot de hips,chest,head,lhand,rhand,lfoot,rfoot,neck (quat) + canales"""
    out=dict(meta); out['actores']=[]; buf=[]; off=0
    for a in actors:
        pos=np.stack([a.X[j] for j in J],1).reshape(a.n,-1); RJ=['hips','spine','chest','neck','head','lhand','rhand','lfoot','rfoot']
        Q=np.concatenate([fixq(Rt.from_matrix(a.G[j]).as_quat()) for j in RJ],1)
        ch=np.stack([a.V('cejaL')+a.V('ceja'),a.V('cejaR')+a.V('ceja'),a.V('fruncir'),np.clip(a.V('parp')+blinks(a),0,1),np.clip(a.V('boca'),0,1),a.V('sonrisa'),a.V('labio'),a.eyes[:,0],a.eyes[:,1],a.breath,np.clip(a.V('punoL',.35),0,1),np.clip(a.V('punoR',.35),0,1),a.V('golpe'),a.V('senL'),a.V('senR')],1)
        A=np.concatenate([pos,Q,ch],1).astype('<f4'); out['actores'].append(dict(nombre=a.name,off=off,n=a.n,ancho=A.shape[1],nq=len(RJ),nc=ch.shape[1],H=a.b.H,visible=a.ch.get('_vis'))); off+=A.size; buf.append(A.ravel())
    np.concatenate(buf).tofile(path+'.bin'); json.dump(out,open(path+'.json','w'),ensure_ascii=False)
def fixq(q):
    q=q.copy(); s=np.sign((q[1:]*q[:-1]).sum(1)); s[s==0]=1; q[1:]*=np.cumprod(s)[:,None]; return q
def blinks(a):
    rng=np.random.default_rng(abs(hash_(a.name))%9999); r=np.zeros(a.n); t=rng.uniform(.6,2.5)
    while t<a.T: x=(a.t-t); r=np.maximum(r,np.where(x<0,ss(1+x/.07),1-ss((x-.04)/.13))); t+=rng.uniform(1.8,4.6)
    return r
def hash_(x): return sum((i+7)*ord(c)*31 for i,c in enumerate(x))
def habla(txt,t0,t1):
    """boca por sílabas a partir del texto: vocales abren distinto"""
    V=dict(a=1,á=1,o=.72,ó=.72,e=.62,é=.62,i=.35,í=.35,u=.38,ú=.38); L=[(t0-.06,0.)]; cs=[c for c in txt.lower() if c.isalpha() or c in' ,.¿?']; k=len(cs); prev=0
    for i,c in enumerate(cs):
        t=t0+(t1-t0)*(i+.5)/k
        if c in V: L.append((t,V[c]*.85))
        elif c in 'mbp': L.append((t,0.))
        elif c in ' ,.': L.append((t,.12))
    L.append((t1+.08,0.)); o=[L[0]]
    for a in L[1:]:
        if a[0]-o[-1][0]>.045: o.append(a)
    return o

def base_at(act,segs,fade=.4):
    """segs=[(t_inicio,clip,c0,c1,{opts})]: cada clip arranca en t_inicio y se mezcla con el anterior."""
    P=[];Fd=[]
    for i,s in enumerate(segs):
        name,c0,c1=s[1:4]; o=dict(s[4]) if len(s)>4 else {}; f=o.pop('fade',fade); sp=o.get('speed',1.0)
        end=(segs[i+1][0]+(segs[i+1][4].get('fade',fade) if len(segs[i+1])>4 else fade)) if i+1<len(segs) else act.T+.2
        need=(end-s[0])*sp; p=unhead(take(name,c0,min(c1,c0+need),body=act.b,**o)); want=int(round((end-s[0])*FPS))+1
        if p['n']<want:
            idx=np.concatenate([np.arange(p['n']),np.arange(p['n']-2,0,-1)]); idx=np.tile(idx,want//len(idx)+1)[:want]; p=dict(G={j:p['G'][j][idx] for j in J},root=p['root'][idx],hd=np.zeros(want),n=want)
        P.append(p); 
        if i: Fd.append(f)
    m=concat(P,Fd); idx=np.clip(np.arange(act.n),0,m['n']-1); act.G={j:smooth_rot(m['G'][j][idx],.02) for j in J}; act.rootb=smooth(m['root'][idx],.05); return act
def andar(path,t0,t1,l,r,first='l',step=.55,ancho=.09,yaw_end=None):
    """pasos alternados sobre una ruta [(x,z),...]; devuelve steps y (llaves de rumbo)."""
    p=np.array(path,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; L=d[-1]; n=max(2,int(round(L/step))); f=PchipInterpolator(d,p) 
    ts=np.linspace(t0,t1,n+2); S=[]; q=first; yk=[]
    for i in range(1,n+2):
        s=min(L,L*i/n); c=f(s); tg=f(min(L,s+.12))-f(max(0,s-.12)); y=np.degrees(np.arctan2(tg[0],tg[1])); 
        if yaw_end is not None and i>=n: y=yaw_end
        if yk: y=yk[-1][1]+((y-yk[-1][1]+180)%360-180)
        yr=np.radians(y); lat=np.array([np.cos(yr),-np.sin(yr)])*ancho*(1 if q=='l' else -1); dur=(t1-t0)/(n+1); S.append((q,ts[i-1]+dur*.02,ts[i]-dur*.12+.0,c[0]+lat[0],c[1]+lat[1],y+(6 if q=='l' else -6),.06)); yk.append((ts[i-1]+dur*.5,y)); q='r' if q=='l' else 'l'
    return S,yk
