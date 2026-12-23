"""Puesta en escena: atajos de dirección sobre el motor. Una Escena = un set, sus actores, objetos, planos y subtítulos."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from motor import *; import camara as C; from cuerpos import CUERPO
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','build')
A1=dict(ex=1.34,sat=.80,con=1.10,ti=(.955,1.0,1.06),so=(-.004,.002,.016)); A2=dict(ex=1.34,sat=.98,con=1.05,ti=(1.03,1.0,.955),so=(.006,.002,-.004)); A3=dict(ex=1.36,sat=.88,con=1.16,ti=(.99,1.0,1.02),so=(-.004,.003,.014))
CICLO={'35_01':(1.24,1.12),'17_08':(.78,1.73),'07_04':(.53,1.44)}   # contacto izquierdo, periodo
def fijo(x,y,z): return lambda t:np.tile(np.array([x,y,z],float),(len(t),1))
def ruta(*k): return lambda t:C.llaves([(a,b) for a,b in k],t)
def ch(a,x,y,z,j='chest'):
    f=lambda v,t:v(t) if callable(v) else np.full(len(t),float(v)); return lambda t:a.X[j]+mv(a.G[j],np.stack([f(x,t),f(y,t),f(z,t)],1))
def cab(b,dy=.08):
    def f(t):
        if hasattr(b,'X') and 'head' in b.X: return b.X['head']+[0,dy,0]
        p=np.array([[a[1],b.b.H*.93+(-.42 if b._sent0 else 0),a[2]] for a in b._ruta]); T=[a[0] for a in b._ruta]; return np.stack([np.interp(t,T,p[:,i]) for i in range(3)],1)
    return f
def rm(a,q,dedos,palma):  # orientación de la mano respecto al frente del cuerpo
    return lambda t:Ry(np.radians(a.V('yaw')))@handrot(q,dedos,palma)
def osc(f,am,ph=0): return lambda t:am*(np.sin(2*np.pi*f*t+ph)+.4*np.sin(2*np.pi*f*1.7*t+ph*2+1))
class Persona(Actor):
    def __init__(s,E,name,x,z,yaw,clip_='82_08',c0=.5,cuerpo=None,dib=None,an=None,fase=None,sent=None,atras=.40):
        super().__init__(name,CUERPO[cuerpo or name],E.T+.5); s.dib=dib; s._cl=(clip_,c0); w=an or .062*s.b.H; c,q=np.cos(np.radians(yaw)),np.sin(np.radians(yaw)); s._w=w; s._p=(x,z); s._yaw=yaw; s._l=(x+c*w,z-q*w,yaw+9); s._r=(x-c*w,z+q*w,yaw-11); s._st=[]; s._yk=[(-9,yaw)]; s._wk=[]; s._ruta=[(-9,x,z)]; s._sent=[]; s._sent0=sent; s.atras=atras; s.sync=[]
        s.k('resp_fase',[(0,(fase if fase is not None else (hash_(name)%63)/10))]); E.A.append(s); s._extra={}
        if sent: s._sent.append((-9,-8,sent,yaw))
    def ir(s,path,t0,t1,yaw=None,first='l',step=.62,clip_='35_01'):
        P=[s._p]+list(path); st,yk=andar(P,t0,t1,None,None,first,step,s._w*.62,yaw); y0=s._yk[-1][1]; d=round((yk[0][1]-y0)/360)*360; yk=[(t,y-d) for t,y in yk]; st=[(a[0],a[1],a[2],a[3],a[4],a[5]-d,*a[6:]) for a in st]
        s._yk+=[(t0-.12,y0)]+yk; dur=st[1][1]-st[0][1]; s._wk.append((t0,t1,clip_,t0+dur*(1 if first=='l' else 2),dur)); s._st+=st; p=np.array(P); D=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; s._ruta+=[(t0+(t1-t0)*k/D[-1],*q) for k,q in zip(D,P)]; s._p=P[-1]
        yf=yk[-1][1]; s._yaw=yf; s.pies(t1-.05,yf,.34); return s
    def pies(s,t,yaw,d=.36,first='l'):   # reacomoda los pies alrededor del punto actual
        c,q=np.cos(np.radians(yaw)),np.sin(np.radians(yaw)); x,z=s._p; w=s._w; F=dict(l=('l',x+c*w,z-q*w,yaw+9),r=('r',x-c*w,z+q*w,yaw-11)); o=[first,'r' if first=='l' else 'l']
        for i,k in enumerate(o): f=F[k]; s._st.append((k,t+i*d*1.02,t+i*d*1.02+d*.92,f[1],f[2],f[3],.045)); 
        return s
    def girar(s,t,yaw,d=.42,first=None):
        y0=s._yk[-1][1]; yaw=y0+((yaw-y0+180)%360-180); s._yk+=[(t,y0),(t+2*d,yaw)]; s._yaw=yaw; return s.pies(t+.05,yaw,d,first or('l' if yaw>y0 else 'r'))
    def sentar(s,t0,t1,h): s._sent.append((t0,t1,h,s._yk[-1][1])); return s
    def parar(s,t0,t1): s._sent.append((t0,t1,None,s._yk[-1][1])); return s
    def ky(s,ch_,*k): s.k(ch_,list(k)); return s
    def mano(s,q,t0,t1,fn,rot=None,pole=None,e=.34,w=1.): s.hand(q,t0,t0+e,t1-e,t1,fn,rot=rot,pole=pole or(.7 if q=='l' else -.7,-1,-.3),w=w); return s
    def listo(s):
        base_at(s,[(0,s._cl[0],s._cl[1],s._cl[1]+7)]); s.feet(s._l,s._r,s._st); yk=sorted(s._yk,key=lambda a:a[0]); o=[yk[0]]
        for a in yk[1:]:
            if a[0]>o[-1][0]+.02: o.append(a)
        s.k('yaw',o)
        for t0,t1,cl_,tl,dur in s._wk:
            cL,per=CICLO[cl_]; f=.18; p=unhead(take(cl_,max(0,cL-f),cL+per,body=s.b)); k=int(f*FPS); n=p['n']; w=ss(np.linspace(0,1,k)); 
            G={j:np.concatenate([p['G'][j][k:n-k],slerp(p['G'][j][n-k:],p['G'][j][:k],w)]) for j in J}; r=p['root']; r=r-(np.arange(n)/(n-k))[:,None]*(r[n-k]-r[0]); r=np.concatenate([r[k:n-k],r[n-k:]*(1-w)[:,None]+r[:k]*w[:,None]]); M=len(r)
            ph=((s.t-tl)/(2*dur))%1*M; i=ph.astype(int)%M; i2=(i+1)%M; u=ph-np.floor(ph); W=ss((s.t-t0+.12)/.42)*ss((t1+.12-s.t)/.42)
            for j in J: s.G[j]=slerp(s.G[j],slerp(G[j][i],G[j][i2],u),W)
            s.rootb=s.rootb*(1-W)[:,None]+(r[i]*(1-u)[:,None]+r[i2]*u[:,None])*W[:,None]
        if s._sent:   # sentarse y pararse: el tronco se inclina, la cadera baja y sube con peso
            wv=np.zeros(s.n); tgt=np.zeros(s.n); pit=np.zeros(s.n); bx=np.zeros(s.n); bz=np.zeros(s.n); prev=0
            for t0,t1,h,y in s._sent:
                u=np.clip((s.t-t0)/(t1-t0),0,1); e=ss(u); nue=0 if h is None else 1; a=s.t>=t0; wv[a]=(prev+(nue-prev)*e)[a]
                if h is not None: tgt[a]=h+.098
                pit+=np.sin(np.pi*np.clip(u,0,1))**1.4*34; prev=nue; bx[a]=-np.sin(np.radians(y)); bz[a]=-np.cos(np.radians(y))
            s.rootb=s.rootb*[1,0,1]*(1-.7*wv)[:,None]+np.stack([0*wv,s.rootb[:,1]*(1-wv)+tgt*wv,0*wv],1); s._sx=wv
            for n_,v in(('x',bx*wv*s.atras),('z',bz*wv*s.atras),('hpitch',pit*.45),('cpitch',pit*.55)): s._extra[n_]=v
        return s
    def V(s,ch_,d=0.): v=super().V(ch_,d); return v+s._extra[ch_] if ch_ in s._extra else v
    def ya(s): s.listo(); s._G0={j:s.G[j].copy() for j in J}; s.solve(); return s
    def solve(s):   # se puede resolver varias veces (dos cuerpos que se agarran): siempre parte de la captura limpia
        if hasattr(s,'_G0'): s.G={j:s._G0[j].copy() for j in J}
        X0,G1=getattr(s,'X',None),getattr(s,'_GL',None); s.events=[]; super().solve(); s._GL=s.G; return s
    def seguir(s,pos,yaw,t0,t1,dt=.42,first='l'):   # pasitos que persiguen una posición y un rumbo cambiantes (forcejeo)
        t=t0; q=first; w=s._w*1.15
        while t<t1:
            x,z=pos(t+dt); y=yaw(t+dt); c,n=np.cos(np.radians(y)),np.sin(np.radians(y)); g=1 if q=='l' else -1; k=.07 if q==first else -.07; s._st.append((q,t,t+dt*.86,x+g*c*w+n*k,z-g*n*w+c*k,y+(9 if g>0 else -11),.035,'b')); s._yk.append((t+dt*.5,y)); s._ruta.append((t+dt,x,z)); t+=dt; q='r' if q=='l' else 'l'
        s._p=pos(t); s._yaw=s._yk[-1][1]; return s
class Escena:
    def __init__(s,nombre,set_,T,look,**k): s.n=nombre; s.set=set_; s.T=T; s.look=dict(look); s.A=[]; s.O=[]; s.Oz=[]; s.pl=[]; s.subs=[]; s.extra=k; s.son=[]; s.N=int(round((T+.5)*FPS))+1; s.t=np.arange(s.N)/FPS; s.boca={}
    def persona(s,*a,**k): return Persona(s,*a,**k)
    def decir(s,a,txt,t0,t1,fin=None):
        s.subs.append([t0-.05,fin or max(t1+.45,t0+1.3),txt]); s.boca.setdefault(a.name,[]); s.boca[a.name]+=habla(txt,t0,t1); a.k('boca',sorted(s.boca[a.name])); return s
    def obj(s,nombre,dib,*seg,t=None,**k):
        """seg=[(t_desde, fuente)]; fuente(t)->(pos,R). Cambios suaves de .10 s"""
        s.Oz.append((nombre,dib,seg if isinstance(seg[0],tuple) else ((-9,seg[0]),),t,k)); return s
    def _obj(s,nombre,dib,seg,t,k):   # se resuelve al final, cuando todos los cuerpos ya están
        P=R=None
        for t0,f in seg:
            p,r=f(s.t); r=np.array(np.broadcast_to(r,(s.N,3,3)))
            if P is None: P,R=np.array(p),r
            else: w=ss((s.t-t0)/.12); P=P*(1-w)[:,None]+p*w[:,None]; R=slerp(R,r,w)
        k.setdefault('dz',dict(cuaderno=.17,cuaderno_a=.17,tarjeta=.15,servilleta=.16,dibujo=.16,celular=.10,arepa=.08,media_arepa=.08,bandeja=.05,maleta=.09,maleta_d=.09,maleta_n=.09,termo=.05,pocillo=.05,envuelta=.12,bolso=.08).get(dib,0)); s.O.append((dict(nombre=nombre,dib=dib,**({'t':t} if t else {}),**k),np.concatenate([P,fixq(Rt.from_matrix(R).as_quat())],1)))
    def plano(s,t0,t1,L,pos,mira,foco=None,mano=1.,**k):
        f=lambda v:v if callable(v) else [(0,tuple(v))] if not isinstance(v[0],(tuple,list)) else [(a,tuple(b)) for a,b in v]; s.pl.append(C.plano(s.N,t0,t1,L,f(pos),f(mira),f(foco or mira),mano,len(s.pl)+hash_(s.n)%50,**k))
    def sonido(s,*ev): s.son+=ev
    def exportar(s):
        [s._obj(*o) for o in s.Oz]
        for a in s.A: a.ch.setdefault('punoL',[(0,.38)]); a.ch.setdefault('punoR',[(0,.38)])
        export(s.A,B+'/'+s.n,dict(fps=48,dur=s.T,planos=s.pl,subs=s.subs,look=s.look,set=s.set,**s.extra)); J_=json.load(open(B+f'/{s.n}.json')); off=os.path.getsize(B+f'/{s.n}.bin')//4; obs=[]
        for a,j in zip(s.A,J_['actores']): j['dib']=a.dib or a.name; [j.update({k:getattr(a,k)}) for k in('reflejo','tvis','des') if hasattr(a,k)]; j.update({'t':j.pop('tvis')} if 'tvis' in j else {})
        with open(B+f'/{s.n}.bin','ab') as f:
            for m,d in s.O: d.astype('<f4').tofile(f); obs.append(dict(m,off=off,n=len(d))); off+=d.size
        J_['objetos']=obs; json.dump(J_,open(B+f'/{s.n}.json','w'),ensure_ascii=False); json.dump(dict(dur=s.T,set=s.set,pasos={a.name:a.events for a in s.A},son=s.son),open(B+f'/{s.n}_eventos.json','w')); return s
def suelto(x,y,z,yaw=0,pit=0,rol=0): return lambda t:(np.tile([x,y,z],(len(t),1)).astype(float),(Ry(np.radians(yaw))@Rx(np.radians(pit))@Rz(np.radians(rol)))[None] if False else Ry(np.radians([yaw]))@Rx(np.radians([pit]))@Rz(np.radians([rol])))
def en_mano(a,q,off=(.075,-.03,0),yaw=0,pit=0,rol=0,rot=None):
    g=1 if q=='l' else -1; return lambda t:(a.X[q+'hand']+mv(a.G[q+'hand'],np.array([g*off[0],off[1],off[2]])),(a.G[q+'hand']@Ry(np.radians([yaw]))@Rx(np.radians([pit]))@Rz(np.radians([rol]))) if rot is None else rot(t))
def dos_manos(a,yaw=0,off=(0,0,0)): return lambda t:((a.X['lhand']+a.X['rhand'])/2+mv(a.G['chest'],np.array(off,float)),Ry(np.radians(a.V('yaw')+yaw)))
def espalda(a,off=(0,-.05,-.215)): return lambda t:(a.X['chest']+mv(a.G['chest'],np.array([off[0],off[1],off[2]-a.b.rad*.35])),a.G['chest']@Ry(np.radians([180.])))
def bus_mece(a,s=1):
    a.k('roll',lambda t:s*(1.3*np.sin(2*np.pi*.41*t+.4)+.8*np.sin(2*np.pi*.93*t))); a.k('pitch',lambda t:s*(1.0*np.sin(2*np.pi*.33*t+1.1)+.6*np.sin(2*np.pi*1.21*t)))
