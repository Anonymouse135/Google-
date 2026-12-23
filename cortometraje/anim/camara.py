"""Cámara física: lente real, operador con peso (sigue tarde), mano leve. Exporta a 48 Hz."""
import numpy as np, json; from motor import FPS, smooth, PchipInterpolator, fixq, Rt
def ruido_mano(n,seed,amp,f=(.23,.41,.83,1.37,2.3),a=(1,.8,.42,.22,.10)):
    r=np.random.default_rng(seed); t=np.arange(n)/FPS; o=np.zeros((n,3))
    for k in range(3):
        for x,y in zip(f,a): o[:,k]+=y*np.sin(2*np.pi*x*r.uniform(.85,1.15)*t+r.uniform(0,6.28))
    return o*amp/1.4
def llaves(k,t): 
    T=[a[0] for a in k]; V=np.array([a[1] for a in k],float); return PchipInterpolator(T,V,axis=0)(np.clip(t,T[0],T[-1])) if len(T)>1 else np.tile(V[0],(len(t),1))
def plano(n,t0,t1,lente,pos,mira,foco,mano=1.0,seed=1,lag=.16,N=2.8,**k):
    """pos/mira/foco: llaves [(t,(x,y,z))] o función(t)->(n,3)"""
    t=np.arange(n)/FPS; ev=lambda q:q(t) if callable(q) else llaves(q,t); p=ev(pos); m=smooth(ev(mira),lag); f=smooth(ev(foco),.10); m=np.roll(m,int(.05*FPS),0); m[:int(.05*FPS)]=m[int(.05*FPS)]
    p=p+ruido_mano(n,seed,.011*mano)+0; d=m-p; yaw=np.unwrap(np.arctan2(d[:,0],d[:,2])); pit=np.arctan2(d[:,1],np.hypot(d[:,0],d[:,2])); h=ruido_mano(n,seed+50,.0034*mano); yaw+=h[:,0]; pit+=h[:,1]*.8; rol=h[:,2]*.7
    fd=np.stack([np.sin(yaw)*np.cos(pit),np.sin(pit),np.cos(yaw)*np.cos(pit)],1); dist=((f-p)*fd).sum(1); L=np.full(n,float(lente)) if np.isscalar(lente) else llaves(lente,t)[:,0]
    return dict(t0=t0,t1=t1,N=N,cam=np.round(np.c_[p,yaw,pit,rol,L,dist],5).tolist(),**k)
