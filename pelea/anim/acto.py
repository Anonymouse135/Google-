"""Infraestructura comun de los actos: resolver alcances en orden causal, fisica, tela, camara con inercia y exportacion."""
import sys,os,json; sys.path.insert(0,os.path.dirname(__file__)); from engine import *
UP=np.array([0,1.,0]); R=np.pi/2
class Acto:
    def __init__(s,name,T0,T1):
        s.name=name;s.T0=T0;s.T1=T1;s.T=np.arange(int(round((T1-T0)*HZ))+1)/HZ+T0; s.STR=[];s.want={};s.ev=[];s.imp=[];s.ign=[];s.fx=[];s.cam=[];s.shake=[];s.eB=[(T0,0)];s.eV=[(T0,0)];s.wind=None;s.off=[];s.cuts=[]
    def I(s,t): return int(np.clip(round((t-s.T0)*HZ),0,len(s.T)-1))
    def B(s,segs,start=(0,0)): s.b=Fighter('B',1.82,92,s.T,segs,start); return s.b
    def V(s,segs,start=(0,0)): s.v=Fighter('V',1.77,70,s.T,segs,start); return s.v
    def solve(s,verbose=True):
        B,V=s.b,s.v; q=lambda f:(f.compose(),setattr(f,'P',fk(f.rot,f.pos,f.off)[0]))
        for f in (B,V):
            for n,g in enumerate(f.segs): f.aim[n]=(g.face[1] if g.face else (R if f is B else -R))
            q(f)
        m=np.zeros(2)
        for name,f,k,ta,tc,j,tg in s.STR:
            o=V if f is B else B; i=s.I(tc); f.warp[name]=(ta,tc,np.zeros(2)); c=(f.segs[k].face[1] if k is not None and f.segs[k].face else (R if f is B else -R))
            for it in range(6):
                d=(tg() if tg else o.P[i,11])-f.P[i,0]
                if k is not None: f.aim[k]=c+np.clip((np.arctan2(d[0],d[2])-c+np.pi)%(2*np.pi)-np.pi,-.6,.6); q(f)
                if j is None: d=(o.P[i,0]-f.P[i,0])[[0,2]]; L=np.linalg.norm(d); m=d/L*(L-s.want[name])
                else: m=(tg()-f.P[i,j])[[0,2]]
                f.warp[name]=(ta,tc,f.warp[name][2]+m); q(f)
                if np.linalg.norm(m)<.004: break
            if verbose: print(name,'ajuste',f.warp[name][2].round(2),'resto',round(float(np.linalg.norm(m)),4))
        for f in (B,V): f.feet(); f.solve()
        for name,f,k,ta,tc,j,tg in s.STR:
            if j in (18,22):
                m=tg()-f.P[s.I(tc),j]; f.hands.append(dict(side=0 if j==18 else 1,t=(tc-.13,tc-.004,tc+.03,tc+.16),fn=(lambda f,j,m:(lambda s:f.base[:,j]+m))(f,j,m)))
        for f in (B,V): f.base=f.P.copy()
        for f in (B,V): f.compose(); f.feet(); f.solve()
        for f in (B,V): f.feet(); f.solve()
        s.X,log=physics([B,V],s.ev,s.imp,s.ign); s.clothes()
        nm=lambda f,m:'%s%s'%(f,['cadera','tor1','tor2','tor3','cuello','brI','anI','puI','brD','anD','puD','cdI','muI','caI','piI','cdD','muD','caD','piD','CAB','PUI','PUD'][m]); last={}; ini=[]
        for i,m,n,d in log:
            if i-last.get((m,n),-99)>12: ini.append(f'{s.T[i]:.3f}:{nm("B",m)}-{nm("V",n)}')
            last[(m,n)]=i
        if verbose:
            print(s.name,'contactos',' '.join(ini)[:700])
            D=np.linalg.norm((B.P-V.P)[:,0][:,[0,2]],axis=1); print('dist',' '.join(f'{t:.1f}:{D[s.I(t)]:.2f}' for t in np.arange(s.T0,s.T1,.4)))
            for k,f in enumerate((B,V)):
                P=s.X[k]; v=np.linalg.norm(np.gradient(P,axis=0)*HZ,axis=-1)
                a=np.linalg.norm(np.gradient(np.gradient(P,axis=0),axis=0),axis=-1)*HZ**2; w=[(round(float(s.T[i]),2),int(a[i].argmax()),int(a[i].max())) for i in range(12,len(a)-12) if a[i].max()>900 and a[i].max()==a[max(0,i-10):i+11].max()]
                sl=[]
                for sd,j in ((0,4),(1,8)):
                    pl=np.convolve(f.plant[:,sd]==1,np.ones(5),'same')==5; hv=np.linalg.norm(np.gradient(P[:,j,[0,2]],axis=0)*HZ,axis=-1); sl.append(round(float(hv[pl].max()) if pl.any() else 0,2))
                print(f.name,'desliz',sl,'vmax',round(float(v.max()),1),'picos',w[:12]); print('  pasos',' '.join(f"{a:.2f}-{b:.2f}{'ID'[q]}{c[0]}" for a,b,q,c in f.steps)[:420])
    def clothes(s):
        X,T=s.X,s.T; s.c={}
        w0=s.wind if s.wind is not None else np.stack([.9+.7*np.sin(T*1.1),0*T+.05,-.35+.3*np.sin(T*.7+1)],-1)
        for k,f in enumerate((s.b,s.v)):
            P=X[k]; hd=nrm(P[:,14]-P[:,11]); fw=f.fwd
            if k==0: a=P[:,12]*.55+P[:,13]*.45-fw*.045+f.lat*.02; s.c['bufanda']=cloth(P,nrm(-fw+np.array([0,-.55,0])),a,11,.46,T,w0,1)
            else:
                a=P[:,14]-fw*.118+hd*.015; s.c['cinta1']=cloth(P,nrm(-fw+np.array([0,-.25,0])),a,18,.95,T,w0,2); s.c['cinta2']=cloth(P,nrm(-fw*.8+np.array([0,-.5,0])+f.lat*.25),a-hd*.02,15,.72,T,w0*.95,3)
    def camera(s,keys,w=(14.,11.),fit=1.,ab=None):
        """claves: t,azimut,dist,alto,sesgo_x,mirar_y,fov,roll,foco (0=medio,-1=B,1=V). El encuadre contiene a los dos si fit=1."""
        T=s.T;N=len(T);f=s.keys(keys)
        idx=np.arange(N); X=s.X; cb=X[0][idx][:,[0,11]].mean(1); cv=X[1][idx][:,[0,11]].mean(1); fo=f[:,7:8]; c=(cb+cv)/2+(cv-cb)/2*fo
        az=np.radians(f[:,0]); right=np.stack([np.cos(az),0*az,-np.sin(az)],-1); back=np.stack([np.sin(az),0*az,np.cos(az)],-1)
        allp=X.transpose(1,0,2,3).reshape(N,-1,3); r=((allp-c[:,None])*right[:,None]).sum(-1); lo,hi=r.min(1),r.max(1); mid=(lo+hi)/2; half=(hi-lo)/2
        dist=np.maximum(f[:,1],fit*(half+.42)/(np.tan(np.radians(f[:,5]/2))*16/9))
        tgt=c+right*(mid*.8*fit*(1-abs(fo[:,0]))+f[:,3])[:,None]; tgt[:,1]=f[:,4]; pos=tgt+back*dist[:,None]; pos[:,1]=f[:,2]
        if ab:   # tramo con posicion absoluta: ab=(claves(t,p,q),(a,b,c,d))
            K2=np.array(ab[0],float); g=PchipInterpolator(K2[:,0],K2[:,1:])(np.clip(T,K2[0,0],K2[-1,0])); a,b,c,d=ab[1]; w2=(smooth((T-a)/(b-a))*(1-smooth((T-c)/(d-c))))[:,None]; pos=pos*(1-w2)+g[:,:3]*w2; tgt=tgt*(1-w2)+g[:,3:]*w2
        s.setcam(pos,tgt,f[:,5],f[:,6],w)
    def keys(s,keys):
        T=s.T; K=np.array([list(k)+[0]*(9-len(k)) for k in keys],float); ed=[-1e9]+[c-3/HZ for c in s.cuts]+[1e9]; f=np.zeros((len(T),K.shape[1]-1))
        for a,b in zip(ed[:-1],ed[1:]):
            k=K[(K[:,0]>=a+.0)&(K[:,0]<b)]; m=(T>=a)&(T<b); f[m]=PchipInterpolator(k[:,0],k[:,1:])(np.clip(T[m],k[0,0],k[-1,0])) if len(k)>1 else k[0,1:]
        return f
    def setcam(s,pos,tgt,fov,roll,w=(14.,11.)):
        T=s.T
        def spring(x,w):
            y=x.copy(); p=x[0].copy(); v=(x[1]-x[0])*HZ; dt=1/HZ
            for i in range(len(x)): a=w*w*(x[i]-p)-2*w*v+0; v=v+a*dt; p=p+v*dt; y[i]=p
            return y
        # inercia sin retraso neto: el operador anticipa (4/w); cada plano entre cortes se filtra aparte
        N=len(T); ed=[0]+[s.I(c)-3 for c in s.cuts]+[N]; fv=np.array(np.broadcast_to(np.asarray(fov,float),(N,))); rl=np.array(np.broadcast_to(np.asarray(roll,float),(N,))); tgt=tgt.copy();pos=pos.copy()
        for a,b in zip(ed[:-1],ed[1:]):
            for arr,ww in ((tgt,w[0]),(pos,w[1])):
                ld=int(4/ww*HZ); seg=arr[a:b]; e=np.concatenate([seg,seg[-1]+(seg[-1]-seg[-2])*np.arange(1,ld+1)[:,None]*.6]); arr[a:b]=spring(spring(e,ww),ww)[ld:ld+b-a]
        for t0,am in s.shake:
            u=np.clip(T-t0,0,None); e=am*np.exp(-u*(9 if am<.05 else 5))*(u>0); d=e[:,None]*np.stack([np.sin(u*82)*.7,np.sin(u*107),np.sin(u*61)*.3],-1); tgt+=d; pos+=d*.35
        s.pos,s.tgt,s.fov,s.roll=pos,tgt,fv[:,None],rl[:,None]
    def export(s):
        T=s.T; meta=dict(N=len(T),HZ=HZ,T0=float(T[0]),parts=[]); buf=[]; o=0; os.makedirs('data',exist_ok=True); os.makedirs('out',exist_ok=True)
        tr=lambda k:track(T,k) if len(k)>1 else np.full((len(T),1),k[0][1],float)
        for n,a in [('B',s.X[0]),('V',s.X[1])]+list(s.c.items())+[('camPos',s.pos),('camTgt',s.tgt),('fov',s.fov),('roll',s.roll),('fB',s.b.fwd),('fV',s.v.fwd),('en',np.concatenate([tr(s.eB),tr(s.eV)],1))]:
            a=np.asarray(a,np.float32); meta['parts'].append(dict(name=n,shape=list(a.shape),off=o)); buf.append(a.tobytes()); o+=a.size
        meta['fx']=[{k:([float(x) for x in np.ravel(v)] if isinstance(v,(list,tuple,np.ndarray)) else (float(v) if isinstance(v,(int,float,np.floating,np.integer)) else v)) for k,v in e.items()} for e in s.fx]
        # pisadas y derrapes para polvo y sonido
        ft=[]
        for k,f in enumerate((s.b,s.v)):
            for sd,j in ((0,4),(1,8)):
                p=f.plant[:,sd]; L=np.where((p[1:]>0)&(p[:-1]==0))[0]+1
                for i in L: v=abs(np.linalg.norm(np.gradient(s.X[k][:,0],axis=0)[i])*HZ); ft.append(dict(t=float(T[i]),p=[float(x) for x in s.X[k][i,j]],v=float(v),who=k))
                for i in np.where(p==2)[0][::12]: ft.append(dict(t=float(T[i]),p=[float(x) for x in s.X[k][i,j]],v=float(np.linalg.norm(np.gradient(s.X[k][:,j],axis=0)[i])*HZ),who=k,slide=1))
        meta['pasos']=ft; open(f'data/{s.name}.bin','wb').write(b''.join(buf)); json.dump(meta,open(f'data/{s.name}.json','w'))
        np.savez(f'out/{s.name}.npz',X=s.X,T=T,**s.c)
def relto(f,v,j=11):
    def g(s): return f.P[:,j]+f.fwd*v[0]+UP*v[1]+f.lat*v[2]
    return g
def hold(p): p=np.array(p,float); return lambda s:np.broadcast_to(p,(s.N,3))
def ballistic(t0,p0,t1,p1,g=G):
    """parabola exacta entre dos puntos"""
    p0=np.array(p0,float);p1=np.array(p1,float);D=t1-t0; v=(p1-p0)/D; v[1]+=.5*g*D
    return lambda T:p0+v*(np.clip(T,t0-.2,t1+.2)-t0)[:,None]-np.array([0,.5*g,0])*((np.clip(T,t0-.2,t1+.2)-t0)**2)[:,None]
