"""Geometría y texturas por código (numpy/PIL). Unidades: metros."""
import numpy as np, os, json, subprocess; from PIL import Image, ImageDraw, ImageFilter
AQ=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(AQ,'..','build'); os.makedirs(OUT,exist_ok=True)
def lin(c):
    if isinstance(c,str): c=[int(c[i:i+2],16)/255 for i in(1,3,5)]
    c=np.asarray(c,float); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
class Malla:
    def __init__(s): s.p=[];s.n=[];s.u=[];s.i=[];s.k=0
    def add(s,p,n,u,i): s.p.append(np.asarray(p,float)); s.n.append(np.asarray(n,float)); s.u.append(np.asarray(u,float)); s.i.append(np.asarray(i,int).reshape(-1,3)+s.k); s.k+=len(p); return s
    def grid(s,P,U=None,flip=False):
        """P: (a,b,3) malla regular -> normales suaves"""
        a,b=P.shape[:2]; du=np.gradient(P,axis=0); dv=np.gradient(P,axis=1); n=np.cross(du,dv); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-12
        if flip: n=-n
        ii,jj=np.mgrid[0:a-1,0:b-1]; q=(ii*b+jj).ravel(); t=np.stack([q,q+b,q+1,q+1,q+b,q+b+1],1).reshape(-1,3); 
        if flip: t=t[:,::-1]
        if U is None: U=np.stack(np.meshgrid(np.linspace(0,1,a),np.linspace(0,1,b),indexing='ij'),-1)
        return s.add(P.reshape(-1,3),n.reshape(-1,3),U.reshape(-1,2),t)
    def rect(s,o,u,v,nu=1,nv=1,uvs=1.0):
        o,u,v=[np.asarray(x,float) for x in(o,u,v)]; a=np.linspace(0,1,nu+1)[:,None,None]; b=np.linspace(0,1,nv+1)[None,:,None]; P=o+u*a+v*b; lu,lv=np.linalg.norm(u),np.linalg.norm(v); U=np.stack(np.broadcast_arrays(a[...,0]*lu*uvs,b[...,0]*lv*uvs),-1); return s.grid(P,U)
    def caja(s,c,d,sub=.5,bis=0.0,uvs=1.0,rot=0.0,caras='xXyYzZ'):
        """caja centrada en c, tamaño d, bisel opcional"""
        c=np.asarray(c,float); d=np.asarray(d,float)/2; R=np.array([[np.cos(rot),0,np.sin(rot)],[0,1,0],[-np.sin(rot),0,np.cos(rot)]])
        for ax in range(3):
            for sg in(-1,1):
                if 'xyz'[ax] not in caras and sg<0 or 'XYZ'[ax] not in caras and sg>0: continue
                i,j=(ax+1)%3,(ax+2)%3; n=np.zeros(3); n[ax]=sg; u=np.zeros(3); v=np.zeros(3); u[i]=2*(d[i]-bis)*sg; v[j]=2*(d[j]-bis); o=np.zeros(3); o[ax]=sg*d[ax]; o[i]=-(d[i]-bis)*sg; o[j]=-(d[j]-bis)
                nu=max(1,int(np.ceil(abs(u[i])/sub))); nv=max(1,int(np.ceil(abs(v[j])/sub))); a=np.linspace(0,1,nu+1)[:,None,None]; b=np.linspace(0,1,nv+1)[None,:,None]; P=(o+u*a+v*b)
                q=P.copy(); U=np.stack([q[...,2] if ax==0 else q[...,0],q[...,1] if ax!=1 else q[...,2]],-1)*uvs+[c[2] if ax==0 else c[0],c[1]]*np.array(uvs); s.grid(P@R.T+c,U)
        if bis>0:
            for ax in range(3):
                i,j=(ax+1)%3,(ax+2)%3
                for si in(-1,1):
                    for sj in(-1,1):
                        A=[];
                        for ang in np.linspace(0,np.pi/2,4):
                            p=np.zeros((2,3)); p[:,i]=si*(d[i]-bis+bis*np.cos(ang)); p[:,j]=sj*(d[j]-bis+bis*np.sin(ang)); p[:,ax]=[-(d[ax]-bis*.3),(d[ax]-bis*.3)]; A.append(p)
                        s.grid(np.array(A)@R.T+c,np.zeros((4,2,2))+.5,flip=(si*sj<0))
        return s
    def cil(s,a,b,r,r2=None,seg=12,tapas=True,uvs=1.0,sub=1):
        a,b=np.asarray(a,float),np.asarray(b,float); r2=r if r2 is None else r2; t=(b-a)/np.linalg.norm(b-a); u=np.cross(t,[0,1,0] if abs(t[1])<.9 else [1,0,0]); u/=np.linalg.norm(u); w=np.cross(t,u); g=np.linspace(0,2*np.pi,seg+1); C=np.cos(g)[:,None]*u+np.sin(g)[:,None]*w; k=np.linspace(0,1,sub+1)
        P=np.stack([a+(b-a)*x+C*(r+(r2-r)*x) for x in k],0); L=np.linalg.norm(b-a); U=np.stack(np.broadcast_arrays(g[None]*r*uvs,(k*L*uvs)[:,None]),-1); s.grid(P,U,flip=True)
        if tapas:
            for c,rr,sg in((a,r,-1),(b,r2,1)):
                p=np.concatenate([[c],c+C*rr]); i=[[0,j+1,j+2] if sg>0 else [0,j+2,j+1] for j in range(seg)]; s.add(p,np.tile(t*sg,(len(p),1)),np.zeros((len(p),2))+.5,i)
        return s
    def tubo(s,P,r,seg=8):
        P=np.asarray(P,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); u=np.cross(T,[1,0,.01] if np.abs(T[:,1]).mean()>.7 else [0,1,.01]); u/=np.linalg.norm(u,axis=1,keepdims=True); w=np.cross(T,u); g=np.linspace(0,2*np.pi,seg+1); r=np.broadcast_to(r,len(P)); return s.grid(P[:,None]+r[:,None,None]*(np.cos(g)[None,:,None]*u[:,None]+np.sin(g)[None,:,None]*w[:,None]),flip=True)
    def arr(s): return np.concatenate(s.p),np.concatenate(s.n),np.concatenate(s.u),np.concatenate(s.i)
# ---------- ruido y texturas
def ruido(n,b=1.8,seed=0,lo=0,hi=None,m=None):
    m=m or n; r=np.random.default_rng(seed); fx=np.fft.fftfreq(m)*m; fy=np.fft.rfftfreq(n)*n; f=np.hypot(fx[:,None],fy[None]); f[0,0]=1; A=f**-b; A[f<lo]=0; 
    if hi: A*=np.exp(-(f/hi)**2)
    A[0,0]=0; x=np.fft.irfft2(np.fft.rfft2(r.standard_normal((m,n)))*A,s=(m,n)); return (x-x.mean())/x.std()
def guardar(name,rgb,alt=None,q=None):
    a=np.clip(rgb,0,1); 
    if alt is not None: a=np.concatenate([a,np.clip(alt,0.004,1)[...,None]],-1)
    Image.fromarray((a*255+.5).astype('u1')).save(f'{OUT}/{name}.png',compress_level=4); return name
def asfalto(n=1024):
    r=np.random.default_rng(3); g=ruido(n,.25,1,8,330); g2=ruido(n,.6,2,4,160); m=ruido(n,1.6,3,1,40); h=np.clip(.5+.16*g+.10*g2,0,1); pie=(ruido(n,.05,5,20,300)>1.75)*1.; pie=np.asarray(Image.fromarray((pie*255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)))/255.
    v=.285+.040*g+.032*g2+.020*m+.13*pie; c=v[...,None]*np.array([1.0,.985,.955])+pie[...,None]*np.array([.02,.01,-.01]); return guardar('asfalto',c,h)
def concreto(n=1024):
    m=ruido(n,1.5,11,1,200); f=ruido(n,.4,12,10,350); po=(ruido(n,.3,13,16,130)>2.35)*1.; po=np.asarray(Image.fromarray((po*255).astype('u1')).filter(ImageFilter.GaussianBlur(1)))/255.; v=.60+.045*m+.028*f-.22*po; return guardar('concreto',v[...,None]*np.array([1,.98,.94]),.6+.08*f-.4*po)
def ladrillo(n=1024,name='ladrillo',base=(.60,.335,.235)):
    fil,col=16,5; im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im); r=np.random.default_rng(5); H,W=n/fil,n/col; tono=np.zeros((n,n,3)); jx=n*.0095
    for f in range(fil):
        for c in range(-1,col+1):
            x=(c+(.5 if f%2 else 0))*W; k=r.uniform(-1,1); kk=r.uniform(-1,1); sem=(f*31+(c%col)*7)%97; q=np.random.default_rng(sem); k,kk=q.uniform(-1,1),q.uniform(-1,1); b=[x+jx*.5,f*H+jx*.5,x+W-jx*.5,(f+1)*H-jx*.5]; d.rounded_rectangle(b,5,fill=255)
            y0,y1=int(f*H),int((f+1)*H); 
            for xx in(int(x),):
                a,e=max(0,xx),min(n,int(x+W)); 
                if e>a: tono[y0:y1,a:e]=[.075*k,.058*k+.018*kk,.045*k+.022*kk]
    M=np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)))/255.; g=ruido(n,.5,21,6,300); m=ruido(n,1.5,22,1,60); L=np.array(base)+tono+(.035*g+.030*m)[...,None]; J=np.array([.56,.52,.47])+(.04*g+.03*m)[...,None]; return guardar(name,L*M[...,None]+J*(1-M[...,None]),M*.75+.06*g+.1)
def pintura(n=1024,name='panete',c=(.80,.76,.66)):
    m=ruido(n,1.7,31,1,60); f=ruido(n,.5,32,8,260); des=np.clip((ruido(n,1.25,33,2,120)-1.7)*3,0,1); v=np.array(c)+(.030*m+.016*f)[...,None]; return guardar(name,v*(1-des[...,None])+np.array([.60,.56,.50])*des[...,None],.6+.06*f-.25*des)
def metal(n=512,name='metal',c=(.52,.54,.55)):
    m=ruido(n,1.3,41,1,90); f=ruido(n,.4,42,10,200); ox=np.clip((ruido(n,1.2,43,2,140)-1.45)*2,0,1)[...,None]; return guardar(name,(np.array(c)+(.03*m+.015*f)[...,None])*(1-ox)+np.array([.40,.23,.13])*ox,.6+.05*f)
def liso(name,c,n=256,a=.012): g=ruido(n,.8,51,2,100); return guardar(name,np.array(c)+(a*g)[...,None],.5+.03*g)
# ---------- escena
class Set:
    def __init__(s,name): s.name=name; s.o=[]; s.mat={}; s.cielo=None
    def material(s,name,tex,esc=1.0,rug=.8,esp=.04,bump=.0,tinte=(1,1,1),**k): s.mat[name]=dict(tex=tex,esc=esc,rug=rug,esp=esp,bump=bump,tinte=list(map(float,tinte)),**k)
    def add(s,name,mat,m,**k): s.o.append(dict(name=name,mat=mat,m=m,**k)); return m
    def panel(s,name,mat,o,u,v,res=.05,macro=None,**k):
        o,u,v=[np.asarray(x,float) for x in(o,u,v)]; lu,lv=np.linalg.norm(u),np.linalg.norm(v); s.o.append(dict(name=name,mat=mat,panel=(o,u,v),w=int(np.ceil(lu/res)),h=int(np.ceil(lv/res)),macro=macro,m=Malla().rect(o,u,v,max(1,int(lu/2)),max(1,int(lv/2))),**k))
    def hornear(s,spp=160,sondas=None,env=(0,1.3,0),fuera=()):
        """arma sopa de triángulos, hornea y exporta"""
        tri=[]; smp=[]; 
        def alb(mt):
            t=np.asarray(Image.open(f"{OUT}/{s.mat[mt]['tex']}.png").convert('RGB').resize((8,8)),float)/255.; return lin(t).mean((0,1))*s.mat[mt]['tinte']
        A={k:alb(k) for k in s.mat}
        for o in s.o:
            p,n,u,i=o['m'].arr(); o['a']=(p,n,u,i)
            if not o.get('sin_sombra'): q=p[i].reshape(-1,9); c=np.array(o.get('alb',A[o['mat']])); e=np.array(o.get('emi',(0,0,0)),float); tri.append(np.concatenate([q,np.tile(np.r_[np.clip(c,0,.85),e],(len(q),1))],1))
            if 'panel' in o:
                O,U,W=o['panel']; a=(np.arange(o['w'])+.5)/o['w']; b=(np.arange(o['h'])+.5)/o['h']; N=np.cross(U,W); N/=np.linalg.norm(N); P=O+U*a[None,:,None]+W*b[:,None,None]; smp.append(np.concatenate([P.reshape(-1,3),np.tile(N,(o['w']*o['h'],1))],1))
            else: smp.append(np.concatenate([p,n],1))
        TR=np.concatenate(tri).astype('<f4'); nx=[len(x) for x in smp]
        g=sondas; gx,gy,gz=[np.linspace(a,b,k) for a,b,k in g]; X=np.stack(np.meshgrid(gx,gy,gz,indexing='ij'),-1).reshape(-1,3); D=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1.]]); smp.append(np.concatenate([np.repeat(X,6,0),np.tile(D,(len(X),1))],1))
        S=np.concatenate(smp).astype('<f4'); c=s.cielo; kd=np.array(c['dir'],float); kd/=np.linalg.norm(kd); sk=np.array([*c['cenit'],*c['horizonte'],*c['suelo'],*kd,*c['clave'],c['ang'],c.get('brillo',0),0],'<f4')
        ex='/tmp/horno_bin'; subprocess.check_call(['g++','-O3','-march=native','-ffast-math','-fno-finite-math-only','-pthread',AQ+'/horno.cpp','-o',ex,'-include','cstdlib','-w'])
        def run(S,spp,mode,tag):
            f=f'/tmp/h_{s.name}_{tag}'; 
            with open(f+'.in','wb') as h: np.array([len(TR),len(S)],'<i4').tofile(h); sk.tofile(h); lz=np.zeros(97,'<f4'); LZ=getattr(s,'luces',[]); lz[0]=len(LZ); [lz.__setitem__(slice(1+8*i,1+8*i+7),[*p,r_,*c_]) for i,(p,r_,c_) in enumerate(LZ)]; lz.tofile(h); TR.tofile(h); S.tofile(h)
            subprocess.check_call([ex,f+'.in',f+'.out',str(spp),str(mode)]); r=np.fromfile(f+'.out','<f4').reshape(-1,4); os.remove(f+'.in'); os.remove(f+'.out'); return r
        L=run(S,spp,0,'i'); print('tri',len(TR),'muestras',len(S))
        W,Hh=256,128; ph=(np.arange(W)+.5)/W*2*np.pi-np.pi; th=(np.arange(Hh)+.5)/Hh*np.pi; d=np.stack([np.sin(th)[:,None]*np.sin(ph)[None],np.tile(np.cos(th)[:,None],(1,W)),np.sin(th)[:,None]*np.cos(ph)[None]],-1).reshape(-1,3); E=run(np.concatenate([np.tile(np.array(env,float),(len(d),1)),d],1).astype('<f4'),96,1,'e')[:,:3].reshape(Hh,W,3)
        k=0; buf=[]; meta=[]; off=0; atl=[]
        def put(a,t='<f4'):
            nonlocal off; b=np.ascontiguousarray(a).astype(t).tobytes(); b+=b'\0'*(-len(b)%4); buf.append(b); r=off; off+=len(b); return r
        for o,n in zip(s.o,nx):
            l=L[k:k+n]; k+=n; p,N,u,i=o['a']; m=dict(name=o['name'],mat=o['mat'],nv=len(p),ni=i.size,pos=put(p),nor=put(N),uv=put(u),idx=put(i,'<u4'),**{q:o[q] for q in('transp','fg','alfa','macro','cielo','lejos') if o.get(q)})
            if 'panel' in o:
                im=l.reshape(o['h'],o['w'],4); im=suav(im); m['lm']=dict(w=o['w'],h=o['h'],off=put(im)); O,U,WW=o['panel']; m['uv2']=put(np.stack([((p-O)@U)/(U@U),((p-O)@WW)/(WW@WW)],1))
            else: m['luz']=put(l)
            meta.append(m)
        pr=L[k:].reshape(len(gx),len(gy),len(gz),6,4); J=dict(objetos=meta,materiales=s.mat,sondas=dict(min=[x[0] for x in g],max=[x[1] for x in g],n=[x[2] for x in g],off=put(pr)),env=dict(w=W,h=Hh,off=put(E)),clave=dict(dir=kd.tolist(),col=list(c['clave']),ang=c['ang']),niebla=c.get('niebla'))
        open(f'{OUT}/{s.name}.bin','wb').write(b''.join(buf)); json.dump(J,open(f'{OUT}/{s.name}.json','w'))
def suav(im):
    from scipy.ndimage import gaussian_filter, median_filter
    a=median_filter(im,size=(3,3,1)); return gaussian_filter(a,(.7,.7,0))
