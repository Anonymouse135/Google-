#!/usr/bin/env python3
"""Sonido del cortometraje, sintetizado y sincronizado con la actuación.
uso: python3 tools/sonido.py eldorado <t0> <t1> salida.wav   (lee out/sonido_eldorado.json)
Nada de muestras ni timbres de sintetizador: impactos modales, cuerdas por modelo físico, voces por formantes."""
import json,sys,os
import numpy as np
from scipy.signal import lfilter,butter,sosfilt,fftconvolve,resample_poly
SR=48000;RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
rng=np.random.default_rng(1205);TAU=2*np.pi
def filt(x,f,tipo,o=2):return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.98),tipo,output='sos'),x)
def env(n,a,d):t=np.arange(n)/SR;return np.minimum(1,t/max(a,1e-5))*np.exp(-t/d)
def modos(n,ms):
    t=np.arange(n)/SR;y=np.zeros(n)
    for f,d,a in ms:y+=a*np.sin(TAU*f*t+rng.uniform(0,6.28))*np.exp(-t/d)
    return y
class Mezcla:
    """bus seco estéreo y envío a la sala"""
    def __init__(s,T):s.n=int(T*SR);s.d=np.zeros((2,s.n+SR));s.w=np.zeros((2,s.n+SR))
    def pon(s,x,t,g=1,pan=0,env=.25):
        i=int(t*SR);
        if i<0:x=x[-i:];i=0
        m=min(len(x),s.d.shape[1]-i)
        if m<=0:return
        a=(np.clip(pan,-1,1)*.8+1)*np.pi/4;L=np.array([np.cos(a),np.sin(a)])[:,None]*x[:m]*g;s.d[:,i:i+m]+=L;s.w[:,i:i+m]+=L*env
def sala(rt_lo,rt_hi,pre,seed,n=3.2):
    """respuesta de un salón grande: reflexiones tempranas dispersas y cola que pierde agudos más rápido"""
    r=np.random.default_rng(seed);N=int(n*SR);t=np.arange(N)/SR;y=np.zeros((2,N))
    for c in range(2):
        for lo,hi,rt in[(60,350,rt_lo),(350,1400,rt_lo*.86),(1400,4200,(rt_lo+rt_hi)/2),(4200,11000,rt_hi)]:
            y[c]+=filt(r.standard_normal(N),[lo,hi],'band')*10**(-3*t/rt)*{60:.9,350:1,1400:.62,4200:.26}[lo]
        y[c]*=np.clip((t-pre)/.05,0,1)
        for k in range(14):y[c,int((pre*.6+r.uniform(0,.075))*SR)]+=r.choice([-1,1])*r.uniform(4,11)*np.exp(-k*.08)
    return y/np.sqrt((y**2).sum(axis=1,keepdims=True))
def pisada(v,suela,peso):
    """talón, golpe sordo del cuerpo, respuesta de la baldosa y punta que llega después"""
    n=int(.22*SR);duro={'cuero':1,'goma':.34,'tacon':1.35}[suela];k=np.clip(v/1.2,.35,1.9)
    tac=filt(rng.standard_normal(n),[180,1500+4200*duro],'band')*env(n,.0006,.004+.005*(1-min(duro,1)))
    cuerpo=modos(n,[(rng.uniform(62,92),.030,.8*peso),(rng.uniform(128,170),.018,.42*peso)])*env(n,.003,.05)
    f=rng.uniform(.94,1.06);piso=modos(n,[(510*f,.013,.20),(1130*f,.008,.17),(2350*f,.005,.12*duro),(3900*f,.003,.08*duro)])
    y=tac*(.55+.3*duro)+cuerpo+piso*duro
    d=int(SR*np.clip(.085/k,.03,.12)*rng.uniform(.85,1.15));m=n-d;pt=filt(rng.standard_normal(m),[250,2600+1500*duro],'band')*env(m,.004,.012)*.26;y[d:]+=pt
    if suela=='goma' and rng.random()<.10:
        q=int(.06*SR);tq=np.arange(q)/SR;y[d:d+q]+=(np.sin(TAU*np.cumsum(1750+500*tq/.06+60*np.sin(TAU*88*tq))/SR)*np.hanning(q)*.035)[:max(0,n-d)]
    return y*(.5+.5*k)
def una(v):
    n=int(.05*SR);f=rng.uniform(.9,1.12);return(modos(n,[(3300*f,.0035,.5),(5400*f,.0024,.4),(1900*f,.004,.25)])+filt(rng.standard_normal(n),3000,'high')*env(n,.0003,.002)*.5)*rng.uniform(.6,1)
def ladrido(f0,dur,g=1):
    """yorkshire: grito corto con quiebre de voz, resonancias de hocico chico y aire"""
    n=int((dur+.05)*SR);t=np.arange(n)/SR;u=np.clip(t/dur,0,1);f=f0*(.72+.62*np.sin(np.pi*u**.62)**1.2)*(1+.012*np.interp(t,np.linspace(0,dur+.05,40),rng.standard_normal(40)));ph=np.cumsum(f)/SR;a=np.clip(t/.006,0,1)*np.exp(-np.clip(u-.42,0,1)*5.2)*(u<1);y=np.zeros(n);F=1450-380*u
    for k in range(1,17):
        fk=f*k;H=1/(1+((fk-F)/330)**2)+.55/(1+((fk-2900)/520)**2)+.2/(1+((fk-5200)/900)**2)+.05;y+=np.where(fk<18000,np.sin(TAU*ph*k+k*k*.7)*H/k**.35,0)
    y*=1+.55*np.sin(TAU*ph*.5)*(u>.45);y=np.tanh(1.5*y)+filt(rng.standard_normal(n),[1200,7000],'band')*.22;return y*a*g
def voz(T,f0,seed,vivo=1):
    """alguien conversando lejos: frases, sílabas y vocales que cambian; nunca se forman palabras"""
    r=np.random.default_rng(seed);sr=16000;n=int(T*sr);cr=200;m=int(T*cr)+2;amp=np.zeros(m);F=np.zeros((3,m));pit=np.ones(m)*f0
    V=np.array([[730,1200,2500],[530,1840,2480],[300,2250,3000],[560,900,2450],[330,820,2300],[610,1400,2450]])*(1.16 if f0>165 else 1);t=-r.uniform(0,2.5);cur=V[r.integers(6)]
    while t<T:
        fin=t+r.uniform(.7,2.6);p0=r.uniform(1.02,1.2)
        while t<fin:
            d=r.uniform(.11,.23);i0,i1=int(max(0,t)*cr),int(max(0,t+d)*cr);nxt=V[r.integers(6)];q=np.linspace(0,1,max(1,i1-i0),endpoint=False)
            if i1>i0 and i0<m:
                e=min(i1,m)-i0;amp[i0:i0+e]=(np.sin(np.pi*q**.7)**.8*r.uniform(.5,1))[:e];w=np.clip(q*2.4,0,1)[:e]
                for j in range(3):F[j,i0:i0+e]=cur[j]+(nxt[j]-cur[j])*w
                pit[i0:i0+e]=f0*(p0-.20*(1-(fin-t)/2.6))*(1+.05*np.sin(np.pi*q[:e])*r.uniform(-1,1.6))
            cur=nxt;t+=d
        t+=r.uniform(.25,2.6)/vivo
    for j in range(3):F[j][F[j]==0]=500*(j+1)
    x=np.arange(n)/sr*cr;ix=np.arange(m);A=np.interp(x,ix,amp);f=np.interp(x,ix,pit)*(1+.006*np.sin(TAU*5.1*np.arange(n)/sr+seed));ph=np.cumsum(f)/sr;y=np.zeros(n)
    for k in range(1,int(3600/f0)):
        fk=pit*k;H=sum(g/(1+((fk-F[j])/b)**2) for j,(g,b) in enumerate([(1,75),(.5,100),(.22,150)]))+.012;y+=np.sin(TAU*k*ph+k*1.3)*np.interp(x,ix,H)/k**.45
    y=y*A+sosfilt(butter(2,[.3,.8],'band',output='sos'),r.standard_normal(n))*(1-A)*(A>.02)*.12;return resample_poly(y,3,1)[:int(T*SR)]
def cuerda(f,dur,vel=.7,brillo=.5,pua=.13,uñas=0):
    """cuerda pulsada: línea de retardo con pérdidas, punto de ataque y caja de resonancia"""
    n=int(dur*SR);P=SR/f;s=.34-.26*brillo;N=int(P-s-.12);fr=P-s-N;ap=(1-fr)/(1+fr);g=10**(-3*P/SR/(6.5 if f<150 else 4.6 if f<350 else 3.4))
    ex=np.zeros(n);L=int(P);e=rng.standard_normal(L);e=lfilter([1-.75*(1-vel)],[1,-.75*(1-vel)],e);b=max(1,int(L*pua));e=e-np.roll(e,b);ex[:L]=e*np.hanning(L)**.15
    # lazo: retardo N, filtro de un cero y pasatodo para afinar
    lp=np.array([1-s,s])*g;num=np.array([1,ap]);den=np.zeros(N+3);den[0]=1;den[1]+=ap;q=np.convolve(lp,[ap,1]);den[N:N+3]-=q
    y=lfilter(num,den,ex);y*=np.minimum(1,(n-np.arange(n))/(.05*SR));t=np.arange(int(.12*SR))/SR
    caja=np.zeros(len(t));caja[0]=.62
    for fc,d,a in[(98,.045,.030),(202,.030,.034),(286,.018,.016),(415,.014,.014),(620,.009,.010),(940,.006,.008)]:caja+=a*np.sin(TAU*fc*t)*np.exp(-t/d)
    y=fftconvolve(y,caja)[:n];u=int(.012*SR);y[:u]+=filt(rng.standard_normal(u),[900,5200],'band')*np.hanning(u)*.05*uñas;return y/np.max(np.abs(y)+1e-9)*vel
MIDI=lambda m:440*2**((m-69)/12)
def ruedas(tr,t0,T,paso=.6):
    """maleta: rodadura que sigue la velocidad real y golpe doble en cada junta del piso"""
    n=int(T*SR);t=np.arange(n)/SR+t0;v=np.interp(t,tr[:,0],tr[:,4]);x=np.interp(t,tr[:,0],tr[:,1])-.75;ro=np.cumsum(v)/SR
    r=rng.standard_normal(n);y=filt(r,[170,520],'band')*1.0+filt(r,[620,1500],'band')*.42+filt(r,[2100,5200],'band')*.10;gr=1+.34*np.sin(TAU*ro/.157)+.16*np.sin(TAU*ro/.157*2+1)+.25*np.interp(ro,np.linspace(0,max(ro[-1],.01),int(max(ro[-1],.01)*22)+2),rng.standard_normal(int(max(ro[-1],.01)*22)+2));y*=np.clip(v/1.1,0,1.4)**1.25*np.clip(gr,.2,2)
    ev=[]
    for off,g in((0,1),(.055,.72)):
        k=np.floor((x+off)/paso);j=np.nonzero(np.diff(k)!=0)[0]
        for i in j:ev.append((i/SR,g*np.clip(v[i],0,1.4)))
    return y,ev
def golpe_rueda():
    n=int(.13*SR);f=rng.uniform(.95,1.05);return modos(n,[(168*f,.022,.6),(312*f,.016,.5),(545*f,.010,.32),(1240*f,.004,.22)])+filt(rng.standard_normal(n),[700,4800],'band')*env(n,.0004,.0028)*.7
def eldorado(D,t0,t1):
    T=t1-t0;M=Mezcla(T);yo=np.array(D['yo']['tray']);cam=lambda t:(np.interp(t-.3,yo[:,0],yo[:,1])+.5,6.0)
    def lugar(t,x,z):
        cx,cz=cam(t);d=np.hypot(x-cx,z-cz);return 1/max(1.2,d)**1.15*7.2,(x-cx)/max(2.6,cz-z)*1.15,d
    cuero={'papa','tarde','llamada','abuela','viejo','fam_papa','trip2','f_ejec'};tacon={'trip1','fila1'}
    for k,a in D.items():
        if a.get('sentado') or a.get('perro'):continue
        s='cuero' if k in cuero else 'tacon' if k in tacon else 'goma'
        for tt,x,z,v,j in a['pasos']:
            if not t0-.1<tt<t1 or v<.08:continue
            g,p,d=lugar(tt,x,z);y=pisada(v,s,1 if a['alto']>.7 else .45);y=filt(y,min(16000,60000/d),'low',1);M.pon(y,tt-t0,g*(.30 if k in('yo','papa','tarde') else .15)*(1.5 if k=='tarde' else 1),p,.30+.05*d)
    for tt,x,z,v,j in D['perro']['pasos']:
        if t0<tt<t1:
            g,p,d=lugar(tt,x,z)
            for q in(0,rng.uniform(.012,.03)):M.pon(una(v),tt-t0+q,g*.045,p,.35)
    y,ev=ruedas(yo,t0,T);gx=lugar(t0+T/2,yo[len(yo)//2,1],0)[0];M.pon(y,0,gx*.10,-.18,.35)
    for tt,g in ev:M.pon(golpe_rueda(),tt,gx*.17*g,-.2,.42)
    for tt,f,d,g in((2.88,760,.105,.52),(3.12,800,.10,.56),(3.40,690,.085,.30)):
        gg,p,_=lugar(tt,.45,-.2);M.pon(ladrido(f,d),tt-t0,gg*g*.5,p,.55)
    # el que corre: roce de la chaqueta y aire que mueve al pasar
    n=int(T*SR);t=np.arange(n)/SR+t0;ta=np.array(D['tarde']['tray']);xx=np.interp(t,ta[:,0],ta[:,1]);zz=np.interp(t,ta[:,0],ta[:,2]);cx=np.array([cam(q)[0] for q in t[::480]]);cx=np.interp(t,t[::480],cx);d=np.hypot(xx-cx,zz-6)
    ai=filt(rng.standard_normal(n),[240,1500],'band')*(4.6/d)**5*.20;tela=filt(rng.standard_normal(n),[2200,8000],'band')*np.clip(np.sin(TAU*2.62*t+.4),0,1)**3*(4.6/d)**2*.05;pan=np.clip((xx-cx)/4,-1,1)
    for c,w in((0,np.cos((pan*.8+1)*np.pi/4)),(1,np.sin((pan*.8+1)*np.pi/4))):M.d[c,:n]+=(ai+tela)*w;M.w[c,:n]+=(ai+tela)*w*.2
    # YO toma aire del susto y lo suelta cuando siente la mano
    def aire(dur,lo,hi,sube):
        m=int(dur*SR);u=np.arange(m)/m;e=np.sin(np.pi*u**(1.7 if sube else .55))**1.4;r=rng.standard_normal(m);return(filt(r,[lo,hi],'band')+.5*filt(r,[hi*1.5,hi*2.4],'band'))*e
    M.pon(aire(.20,900,2300,1),2.86-t0,.20,.0,.15);M.pon(aire(.72,500,1500,0),4.02-t0,.10,.0,.15)
    for q in(4.26,4.46):
        m=int(.09*SR);M.pon(filt(rng.standard_normal(m),[120,900],'band')*env(m,.002,.014)*1.2+modos(m,[(115,.018,.6)]),q-t0,.16,.08,.12)
    # murmullo: 34 conversaciones repartidas por el salón, unas cerca y otras perdidas en el eco
    bul=np.zeros((2,n))
    for i in range(34):
        f0=rng.choice([rng.uniform(98,138),rng.uniform(178,232),rng.uniform(265,320)],p=[.45,.45,.10]);z=rng.uniform(5,26);v=voz(T,f0,900+i,rng.uniform(.8,1.8));v=filt(v,max(900,15000/z),'low',2)*(5/z)**.75;a=(rng.uniform(-1,1)*.8+1)*np.pi/4;bul[:,:len(v)]+=np.array([np.cos(a),np.sin(a)])[:,None]*v
    # aire del edificio
    fondo=np.stack([filt(rng.standard_normal(n),[45,240],'band')+.10*filt(rng.standard_normal(n),[240,1400],'band') for _ in range(2)])*.055
    IR=sala(2.7,.95,.028,7);bw=np.stack([fftconvolve(bul[k],IR[k])[:n] for k in(0,1)]);bul=bul/np.sqrt((bul**2).mean())*.55+bw/np.sqrt((bw**2).mean());bul=np.stack([filt(q,190,'high') for q in bul])
    # música: guitarra y tiple en 6/8. Camina con ellos, se queda sin aire en el susto y vuelve con la palmada
    MU=np.zeros((2,M.d.shape[1]));c=60/138;g0=-t0*0
    def nota(m,b,v,dur=2.4,pan=0,br=.5,pu=.14,un=1):
        i=int(b*SR)
        if i<0 or i>=MU.shape[1]:return
        y=cuerda(MIDI(m),dur,v,br,pu,un);q=min(len(y),MU.shape[1]-i);a=(pan+1)*np.pi/4;MU[0,i:i+q]+=y[:q]*np.cos(a);MU[1,i:i+q]+=y[:q]*np.sin(a)
    h=lambda s:rng.normal(0,s)
    comp=[(38,[57,62,66],[74,73,71]),(47,[54,59,62],[69,None,71]),(43,[55,59,62],[74,None,None])];b=.12
    e=c/1.0
    for ci,(ba,ac,me) in enumerate(comp):
        t_=b+ci*6*e/2*1.0*1.0
        if t_>2.86-t0-.15:break
        nota(ba,t_+h(.004),.80,2.8,-.05,.34,.18,0);nota(ba+12 if ci%2 else ba+7,t_+3*e/2*1.0+h(.005),.50,1.6,-.05,.34,.18,0)
        for j,(o,v) in enumerate([(1,.34),(2,.42),(4,.34),(5,.44)]):
            for q,m in enumerate(ac):
                for dt in(0,.0035):nota(m+12+dt*8,t_+o*e/2+q*.011+dt+h(.003),v*.36,.9,.34,.78,.10,.4)
        for j,m in enumerate(me):
            if m:nota(m,t_+j*2*e/2+h(.006),.66,2.2,-.22,.52,.15,1)
    s=2.88-t0  # susto: cuerdas apagadas con la palma y un armónico solo que queda flotando
    i=int(s*SR);k=int(.055*SR);MU[:,i:i+k]*=np.linspace(1,0,k)**1.6;MU[:,i+k:]=0  # la palma calla las cuerdas de golpe
    for q,m in enumerate([50,55,57,61]):nota(m,s+q*.006,.5,.10,0,.30,.3,1)
    nota(81,s+.52,.24,3.0,.12,.92,.5,0)
    r=4.22-t0
    for q,m in enumerate([43,50,59,62,66]):nota(m,r+q*.034+h(.003),.50-.03*q,3.6,-.12+.07*q,.44,.17,.7)
    for o,m,v in((1.02,69,.50),(1.36,71,.54),(1.70,74,.66),(2.38,73,.42)):nota(m,r+o*.72+h(.006),v,2.6,-.20,.52,.15,1)
    for q,m in enumerate([45,52,57,61,64]):nota(m,r+1.30+q*.022,.40,2.2,.04*q,.44,.17,.6)
    for q,m in enumerate([38,57,62,66,74]):nota(m,r+2.02+q*.040,.46,2.6,-.1+.06*q,.42,.17,.6)
    cuarto=sala(1.0,.55,.012,3,1.4)
    wet=np.stack([fftconvolve(M.w[k],IR[k])[:n] for k in(0,1)]);mw=np.stack([fftconvolve(MU[k],cuarto[k])[:n] for k in(0,1)])
    efec=M.d[:,:n]+wet*.8;musi=MU[:,:n]+mw*.24;musi=np.stack([filt(q,70,'high') for q in musi])
    P={'efectos':(efec,-7.5,1),'musica':(musi,-27.5,0),'murmullo':(bul,-37,0),'aire':(fondo,-47,0)};out=np.zeros((2,n))
    for k,(y,db,pico) in P.items():
        ref=np.max(np.abs(y)) if pico else np.sqrt((y**2).mean());out+=y*10**(db/20)/ref
        if os.environ.get('PISTAS'):np.save(f'{RAIZ}/out/pista_{k}.npy',(y*10**(db/20)/ref).astype('f4'))
    return out
if __name__=='__main__':
    esc,t0,t1,sal=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4];D=json.load(open(f'{RAIZ}/out/sonido_{esc}.json'));y=globals()[esc](D,t0,t1)
    y=np.stack([filt(q,28,'high') for q in y]);p=np.max(np.abs(y));rms=np.sqrt((y**2).mean());y*=min(.89/p,.13/rms);y=np.where(np.abs(y)>.7,np.sign(y)*(.7+.25*np.tanh((np.abs(y)-.7)/.25)),y);n=y.shape[1];f=int(.18*SR);y[:,:f]*=np.linspace(0,1,f)**.6;y[:,-f*2:]*=np.linspace(1,0,f*2)**.7
    import wave;w=wave.open(sal,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y.T,-1,1)*32767).astype('<i2').tobytes());w.close();print('pico',round(20*np.log10(np.abs(y).max()),1),'dB  rms',round(20*np.log10(np.sqrt((y**2).mean())),1),'dB',round(n/SR,2),'s')
