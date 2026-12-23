#!/usr/bin/env python3
"""Banda sonora completa: python3 tools/banda.py salida.wav   (antes: node tools/render.mjs sonidos)
Cada sonido nace de un gesto del montaje; la música está escrita escena por escena con un mismo tema (el de la casa),
que se esconde en migración, se burla en las compras y vuelve entero en el abrazo."""
import json,sys,os
import numpy as np
from scipy.signal import fftconvolve,resample_poly
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import sonido as S
from sonido import SR,TAU,RAIZ,filt,env,modos,Mezcla,sala,pisada,una,ladrido,voz,cuerda,MIDI
rng=np.random.default_rng(77);S.rng=rng
F=json.load(open(f'{RAIZ}/out/film.json'));t=0;C={}
for c in F:c['t']=t;c['d']=c['fin']-c['ini'];t+=c['d'];C[c['id']]=c
T=t;N=int(T*SR)
A=lambda i,q=None:C[i]['t']+((q-C[i]['ini']) if q is not None else 0)   # tiempo de la película en que pasa el instante q del plano i
Z=lambda i:C[i]['t']+C[i]['d']
no=lambda n:rng.standard_normal(int(n));sg=lambda s:int(s*SR)
IRS={'calle':sala(.35,.2,.01,1,.7),'hall':sala(2.7,.95,.028,7),'pasillo':sala(1.3,.6,.016,8,1.8),'cabina':sala(.22,.12,.004,9,.4),'yul':sala(2.1,1.1,.022,10,2.8),'nieve':sala(.18,.08,.01,11,.4)}
SALA={'hayuelos':'calle','calle26':'calle','eldorado':'hall','salidas':'hall','migracion':'pasillo','tiendas':'pasillo','pista':'calle','cabina':'cabina','montreal':'nieve','yul':'yul','llegadas':'yul','nieve':'nieve'}
M={k:Mezcla(T) for k in IRS};AM=np.zeros((2,N+SR));MU=np.zeros((2,N+4*SR))
def fx(i,q,x,g,pan=0,e=.3):M[SALA[C[i]['esc']]].pon(x,A(i,q),g,pan,e)
def amb(a,b,x,g,fi=.12,fo=.12,ste=.5):
    """cama de ambiente entre a y b con entrada y salida suaves; x mono o estéreo"""
    n=sg(b-a);x=np.atleast_2d(x)[:,:n]
    if x.shape[0]==1:x=np.vstack([x,np.roll(x,sg(.013))])
    n=x.shape[1];e=np.ones(n);p=min(n//2,sg(fi)+1);q=min(n//2,sg(fo)+1);e[:p]=np.sin(np.linspace(0,np.pi/2,p));e[-q:]*=np.cos(np.linspace(0,np.pi/2,q));i=sg(a);n=min(n,AM.shape[1]-i);AM[:,i:i+n]+=x[:,:n]*e[:n]*g
def curva(n,pts):return np.interp(np.arange(n)/SR,[p[0] for p in pts],[p[1] for p in pts])
# ---------- efectos ----------
def roce(d,lo=600,hi=5000,forma=.6):
    n=sg(d);u=np.arange(n)/n;return filt(no(n),[lo,hi],'band')*np.sin(np.pi*u**forma)**1.6*(.7+.3*np.interp(np.arange(n),np.linspace(0,n,12),rng.random(12)))
def golpe(f=70,d=.10,duro=.3,n=.6):
    m=sg(n);return modos(m,[(f,d,1),(f*1.63,d*.6,.5),(f*2.7,d*.35,.28),(f*4.9,d*.16,.16*duro*3)])*env(m,.0015,d*2.2)+filt(no(m),[150,900+4000*duro],'band')*env(m,.0006,.012)*.7
def papelito(d,dens=60,hi=9000):
    n=sg(d);y=np.zeros(n);k=int(dens*d)
    for _ in range(k):
        i=rng.integers(0,max(1,n-900));m=rng.integers(80,700);y[i:i+m]+=filt(no(m),[rng.uniform(900,2600),hi],'band')*np.exp(-np.arange(m)/(m*.22))*rng.uniform(.15,1)**2
    return y*np.sin(np.pi*np.linspace(0,1,n)**.6)**.7
def empaque(d,dens=170):
    """plástico metalizado: chasquidos cortísimos con resonancia de lámina"""
    n=sg(d);y=np.zeros(n)
    for _ in range(int(dens*d)):
        i=rng.integers(0,max(1,n-1200));f=rng.uniform(2400,7800);m=rng.integers(120,900);q=np.arange(m)/SR;y[i:i+m]+=(np.sin(TAU*f*q+rng.uniform(0,6))*.5+filt(no(m),[1800,11000],'band'))*np.exp(-q/rng.uniform(.0006,.004))*rng.uniform(.1,1)**2.2
    return y*(.35+.65*np.interp(np.arange(n),np.linspace(0,n,9),rng.random(9)))
def crujido():
    """mordida: ráfaga de fracturas que se amortigua dentro de la boca"""
    n=sg(.20);y=np.zeros(n)
    for k in range(26):
        i=int(abs(rng.normal(0,.045))*SR)%(n-800);m=500;y[i:i+m]+=filt(no(m),[700,6000],'band')*np.exp(-np.arange(m)/rng.uniform(30,150))*np.exp(-i/SR/.05)*rng.uniform(.3,1)
    return y+.5*modos(n,[(210,.02,1),(480,.012,.6)])
def moneda():
    y=np.zeros(sg(1.5))
    for q,g in((0,1),(.19,.55),(.31,.36),(.385,.24),(.435,.18),(.47,.14),(.496,.11),(.515,.09)):
        n=sg(.6);x=modos(n,[(5230,.16,.5),(7480,.11,.45),(11200,.06,.3),(3120,.08,.22)]);i=sg(q);y[i:i+n]+=(x*g)[:max(0,len(y)-i)]
    return y
def campana(f,d=.9,g2=.35):n=sg(d*2.6);return modos(n,[(f,d,1),(f*2.756,d*.45,g2),(f*5.404,d*.2,g2*.5)])*env(n,.002,d*2)
def motor(d,rpm,carga=.5,dentro=0):
    n=sg(d);r=np.interp(np.arange(n)/SR,*zip(*rpm))*(1+.006*filt(no(n),6,'low',1)*9);ph=np.cumsum(r/60*2)/SR;y=np.zeros(n)
    for k,a in((.5,.35),(1,1),(1.5,.28),(2,.62),(3,.30),(4,.22),(5,.10),(6,.09),(8,.05)):y+=a*np.sin(TAU*k*ph+k*k)
    y=np.tanh(y*(.8+carga))+filt(no(n),[90,700],'band')*.35*(1+.6*np.sin(TAU*ph));return filt(y,420 if dentro else 1500,'low')
def viento(d,pts,seed=3,silbo=.5):
    n=sg(d);q=curva(n,pts);g=.55+.45*filt(no(n),.9,'low',1)*160;g=np.clip(g,.15,1.7);b=filt(no(n),[70,420],'band')+.5*filt(no(n),[400,1500],'band')*q;f=520+260*q+90*np.cumsum(filt(no(n),1.2,'low',1))/SR*20
    s=np.zeros(n);x=no(n);  # silbido: ruido que resuena en una frecuencia que sube con la fuerza
    ph=np.cumsum(f)/SR;s=np.sin(TAU*ph)*filt(x,24,'low',1)*14*silbo;return(b*1.2+s*.16*q)*q*g
def turbina(d,emp,giro):
    """motor de avión: rugido que se abre con el empuje, zumbido del ventilador y silbido"""
    n=sg(d);e=curva(n,emp);v=curva(n,giro);r=no(n);y=filt(r,[35,190],'band')*1.6*e**1.4+filt(r,[180,900],'band')*.95*e**1.7+filt(r,[900,3600],'band')*.42*e**2.2;ph=np.cumsum(v)/SR
    z=np.zeros(n)
    for k,a in((1,.5),(1.005,.35),(2,.22),(3.01,.10)):z+=a*np.sin(TAU*k*ph+k)
    return y+z*.10*e**.7+np.sin(TAU*ph*.12)*filt(np.abs(no(n)),30,'low')*.2*e**2
def puertas(d):
    n=sg(d);u=np.arange(n)/n;return filt(no(n),[160,1300],'band')*np.sin(np.pi*u)**.8*.5+np.sin(TAU*np.cumsum(130+90*np.sin(np.pi*u))/SR)*.12*np.sin(np.pi*u)
def cremallera(d,sube=1):
    n=sg(d);v=np.linspace(60,190,n)if sube else np.linspace(190,70,n);p=np.mod(np.cumsum(v)/SR,1);return filt(no(n)*np.exp(-p*9),[1500+0,8500],'band')*np.sin(np.pi*np.linspace(0,1,n)**.8)**.5
def soplo(d,lo=500,hi=1700,forma=.5):n=sg(d);u=np.arange(n)/n;r=no(n);return(filt(r,[lo,hi],'band')+.35*filt(r,[hi*1.6,min(15000,hi*3)],'band'))*np.sin(np.pi*u**forma)**1.5
def latido(g=1):n=sg(.5);q=modos(n,[(46,.060,1),(71,.035,.5)])*env(n,.008,.12);y=np.zeros(sg(.8));y[:n]+=q;i=sg(.235);y[i:i+n]+=.62*q[:len(y)-i];return y*g
def gimoteo():
    """quejido de perro chiquito: sube, se quiebra y cae"""
    n=sg(.62);u=np.arange(n)/n;f=np.interp(u,[0,.18,.42,.6,1],[760,1180,1090,1240,690])*(1+.012*np.sin(TAU*7*u*.62));ph=np.cumsum(f)/SR;y=sum(a*np.sin(TAU*k*ph+k) for k,a in((1,1),(2,.34),(3,.13),(4,.06)));return(y+filt(no(n),[1500,5200],'band')*.09)*np.interp(u,[0,.1,.4,.56,.62,1],[0,.7,1,.35,.8,0])
def nieve_paso(g=1):
    n=sg(.34);y=np.zeros(n)
    for k in range(70):
        u=rng.beta(1.6,2.4);i=int(u*(n-1300));m=rng.integers(150,900);y[i:i+m]+=filt(no(m),[rng.uniform(500,1500),rng.uniform(3500,9000)],'band')*np.exp(-np.arange(m)/(m*.25))*rng.uniform(.2,1)*np.sin(np.pi*min(1,u*1.1+.05))
    return(y+.5*filt(no(n),[90,320],'band')*env(n,.03,.07))*g
def ave(seed):
    r=np.random.default_rng(seed);y=np.zeros(sg(1.0));q=0  # copetón: silbo, silbo y trino
    for f0,f1,d in((4300,4550,.13),(4900,4050,.11),(4300,4300,.05),(4500,4300,.05),(4300,4100,.05),(4450,4000,.05)):
        n=sg(d);u=np.arange(n)/n;s=np.sin(TAU*np.cumsum(f0+(f1-f0)*u+140*np.sin(np.pi*u))/SR)*np.sin(np.pi*u)**.7;i=sg(q);y[i:i+n]+=s;q+=d+r.uniform(.02,.05)
    return y
# ---------- instrumentos ----------
def mus(y,t0,g,pan=0):
    i=sg(t0)
    if i<0 or i>=MU.shape[1]:return
    n=min(len(y),MU.shape[1]-i);a=(pan+1)*np.pi/4;MU[0,i:i+n]+=y[:n]*g*np.cos(a);MU[1,i:i+n]+=y[:n]*g*np.sin(a)
hz=lambda m:440*2**((m-69)/12);jit=lambda s=.005:rng.normal(0,s)
def gui(m,t0,g=.6,d=2.6,pan=-.1,br=.5,un=.8):mus(cuerda(hz(m),d,min(1,.35+g),br,.15,un),t0+jit(.004),g*.9,pan)
def tiple(ns,t0,g=.3,pan=.35):
    for j,m in enumerate(ns):
        for dt in(0,.004):mus(cuerda(hz(m),.9,.6,.8,.10,.4),t0+j*.011+dt+jit(.003),g*.5,pan)
def pizz(m,t0,g=.6,pan=0):
    n=sg(.6);f=hz(m);y=cuerda(f,.6,.55,.22,.28,0)*np.exp(-np.arange(n)/SR/(.16 if m<55 else .09))+modos(n,[(f,.07,.10),(190,.02,.05)]);mus(y,t0+jit(.004),g*1.25,pan)
def arco(m,t0,d,g=.4,pan=0,vel=.14,suelta=.35,vib=.0055,voces=3,m1=None,brillo=1.):
    """cuerda frotada: varios músicos, vibrato que llega tarde, ruido de crin y caja de madera"""
    n=sg(d+suelta);q=np.arange(n)/SR;e=np.clip(q/vel,0,1)**1.4*np.clip((d+suelta-q)/suelta,0,1)**1.3*(1+.10*np.sin(np.pi*np.clip(q/d,0,1)));y=np.zeros((2,n))
    for v in range(voces):
        f=hz(m)*2**(rng.normal(0,.045)/12);gl=np.ones(n) if m1 is None else 2**(np.interp(q,[0,d*.45,d*.75,d],[0,0,m1-m,m1-m])/12);fr=rng.uniform(4.9,5.9);w=f*gl*(1+vib*np.clip((q-.18)/.5,0,1)*np.sin(TAU*fr*q+rng.uniform(0,6))+.0016*np.interp(q,np.linspace(0,d+suelta,30),rng.standard_normal(30)));ph=np.cumsum(w)/SR;x=np.zeros(n)
        for k in range(1,min(22,int(9500/f))+1):
            h=f*k;H=.35+1.0/(1+((h-280)/120)**2)+.9/(1+((h-520)/190)**2)+.75/(1+((h-1150)/420)**2)+.5*brillo/(1+((h-2700)/900)**2);x+=np.sin(TAU*k*ph+rng.uniform(0,6))*H/k**(1.08+.25*(1-brillo))
        x+=filt(no(n),[1400,6000],'band')*.05*brillo;a=(np.clip(pan+rng.uniform(-.22,.22),-1,1)+1)*np.pi/4;s=sg(abs(rng.normal(0,.012)));x=np.concatenate([np.zeros(s),x])[:n];y[0]+=x*np.cos(a);y[1]+=x*np.sin(a)
    y*=e*g*.22/np.sqrt(voces);i=sg(t0)
    if i<0 or i>=MU.shape[1]:return
    n=min(n,MU.shape[1]-i);MU[:,i:i+n]+=y[:,:n]
def clar(m,t0,d,g=.4,pan=.15,m1=None):
    n=sg(d+.09);q=np.arange(n)/SR;f=hz(m)*(1 if m1 is None else 2**(np.interp(q,[0,d*.6,d],[0,0,m1-m])/12))*(1+.003*np.clip((q-.25)/.4,0,1)*np.sin(TAU*5.2*q));ph=np.cumsum(np.ones(n)*f)/SR;y=np.zeros(n);f0=hz(m)
    for k in range(1,16):
        if f0*k<10000:y+=np.sin(TAU*k*ph)*(1 if k%2 else .06+.02*k)/k**1.25*np.exp(-(f0*k/4200)**2)
    y+=filt(no(n),[900,4000],'band')*.012;mus(y*np.clip(q/.035,0,1)*np.clip((d+.09-q)/.08,0,1),t0+jit(.004),g*.42,pan)
def marim(m,t0,g=.5,pan=.2):f=hz(m);n=sg(.8);mus(modos(n,[(f,.17,1),(f*3.93,.045,.28),(f*9.4,.014,.10)])*env(n,.0012,.4)+filt(no(n),[300,1800],'band')*env(n,.0005,.004)*.12,t0+jit(.004),g*.42,pan)
def vibr(m,t0,g=.4,pan=-.2,d=2.6):f=hz(m);n=sg(d);q=np.arange(n)/SR;mus(modos(n,[(f,1.1,1),(f*4,.35,.14),(f*10.2,.05,.04)])*(1+.22*np.sin(TAU*4.6*q))*env(n,.002,9),t0+jit(.004),g*.36,pan)
def celes(m,t0,g=.3,pan=.3):f=hz(m);n=sg(2.);mus(modos(n,[(f,.55,1),(f*2.0,.30,.30),(f*4.07,.12,.14),(f*6.8,.04,.08)])*env(n,.0015,6),t0+jit(.005),g*.36,pan)
def piano(m,t0,g=.5,d=3.2,pan=-.05):
    """piano con fieltro: parciales estirados, martillo blando"""
    f=hz(m);n=sg(d);q=np.arange(n)/SR;y=np.zeros(n);B=.00035
    for k in range(1,15):
        h=f*k*np.sqrt(1+B*k*k)
        if h<9000:
            for de in(-.0004,.0004):y+=np.sin(TAU*h*(1+de)*q+rng.uniform(0,6))*np.exp(-q*(.55+.32*k)*(f/260)**.4)*np.exp(-k*.42)/2
    mus((y+filt(no(n),[60,500],'band')*env(n,.001,.018)*.25)*np.clip(q/.004,0,1)*np.clip((d-q)/.3,0,1),t0+jit(.006),g*.5,pan)
# ---------- pasos y ruedas, tomados de la actuación ----------
CAM={'01a':(2,6.2),'01b':(3.3,1.9),'01c':(2.9,3.7),'03a':None,'04a':(12.6,-13),'05a':(.3,6.4),'05b':(.6,9.2),'05c':(.4,5.6),'05d':(-1.7,-12.4),'06a':(-.5,-1.9),'06b':(1.7,1.8),'06h':(-.5,-1.4),'07a':(-1.1,-6),'07b':(-1.6,-4.6),'07c':(4.5,-2.4),'07e':(-2,5),'08a':(3,8.2),'09a':(-.4,1.8),'09c':(-.6,1.7),'11b':(-9.7,-7.7),'11c':None,'12a':(-.6,4.3),'12d':(-.6,4.3),'12e':(-1.3,2.1),'12f':(.1,3.75),'13a':(-1.6,3.1),'13b':(-1.1,-32.4),'13c':(.2,-34),'14a':(-1.1,6.2),'14c':(.7,1.8)}
ATRAS={'04a','06a','06h','07a','07b','07c','11b'}  # cámara que mira al revés: izquierda y derecha se cruzan
for c in F:
    if c['id'] not in CAM:continue
    D=json.load(open(f"{RAIZ}/out/s_{c['esc']}_{c['pl']}.json"));mz=M[SALA[c['esc']]];nv=c['esc']=='nieve'
    for k,a in D.items():
        if a.get('sentado'):continue
        cuero=(sum(map(ord,k))%5<2) and k!='yo';prota=k in('yo','papa','her','nov','tarde')
        tr=np.array(a['tray'])
        for tt,x,z,v,j in a['pasos']:
            if not c['ini']-.03<tt<c['fin']-.02 or v<.08:continue
            cm=CAM[c['id']] or (np.interp(tt-.3,tr[:,0],tr[:,1])+.6,6. if c['id']=='03a' else 4.)
            d=np.hypot(x-cm[0],z-cm[1]);p=np.clip((x-cm[0])/max(2.4,d*.7),-1,1)*(-1 if c['id'] in ATRAS or c['id']=='14c' and 0 else 1);g=(4.2/max(1.6,d))**1.1;t0=A(c['id'],tt)
            if a.get('perro'):
                for q in(0,rng.uniform(.012,.03)):mz.pon(una(v),t0+q,g*.05,p,.3)
                continue
            if nv:y=nieve_paso(.5*(.7+.4*min(1.5,v)));mz.pon(y if z>-.1 else pisada(v,'goma',.8)*.7,t0,g*.75*(1 if prota else .5),p,.2);continue
            y=pisada(v,'cuero' if cuero else 'goma',1 if a['alto']>.7 else .45);y=filt(y,min(16000,60000/max(4,d)),'low',1);mz.pon(y,t0,g*(.30 if prota else .15)*(1.5 if k=='tarde' else 1),p,.25+.04*min(8,d))
def rueda(i,quien,g,pan=-.1,e=.3):
    c=C[i];D=json.load(open(f"{RAIZ}/out/s_{c['esc']}_{c['pl']}.json"));tr=np.array(D[quien]['tray']);y,ev=S.ruedas(tr,c['ini'],c['d'],.6);y=np.asarray(y)[:sg(c['d'])];k=min(len(y),sg(.03));y[-k:]*=np.linspace(1,0,k);fx(i,c['ini'],y,g,pan,e)
    for tt,q in ev:fx(i,c['ini']+tt,S.golpe_rueda(),g*1.6*q,pan,e)
ladr=lambda i,q,f,d,g,p=0:fx(i,q,ladrido(f,d),g,p,.4)
# 1 · Hayuelos
a,b=0,Z('01c');n=sg(b-a);amb(a,b,filt(no(n),[50,330],'band')*(1+.4*np.sin(TAU*.13*np.arange(n)/SR))+.12*filt(no(n),[900,2600],'band'),.050,1.2,.05)
for q,s,p in((.9,1,-.6),(2.5,2,.5),(3.4,3,-.7),(5.6,4,.7),(7.9,5,-.4)):M['calle'].pon(ave(s),q,.020,p,.5)
rueda('01a','yo',.20)
fx('01a',1.62,golpe(150,.03,.5),.14,.1);fx('01a',2.0,roce(.5,300,2600),.10);fx('01a',2.25,soplo(.45,350,1200,.6),.07);fx('01a',3.58,golpe(62,.10,.25),.34,-.1);fx('01a',3.66,modos(sg(.4),[(410,.05,.4),(960,.03,.3)]),.10);ladr('01a',3.95,820,.095,.26,.25);ladr('01a',4.22,760,.08,.18,.25)
fx('01b',.7,una(1),.05);fx('01b',1.25,golpe(70,.07,.3),.22,-.4);fx('01b',1.5,roce(.5,250,1800),.09,-.3)
n=sg(.35);fx('01c',.74,filt(no(n),[150,900],'band')*np.linspace(0,1,n)**2,.12);fx('01c',1.05,golpe(58,.13,.5),.44);fx('01c',1.056,modos(sg(.3),[(1240,.012,.6),(2310,.008,.5),(640,.03,.5)]),.30);fx('01c',2.1,roce(.42,900,5200),.08)
# 2 · Calle 26
a,b=A('02a'),Z('02a');fx('02a',C['02a']['ini'],motor(3.4,[(0,2050),(1.2,2500),(1.25,2150),(3.4,2600)],.6),.19,.05,.1);n=sg(3.4);amb(a,b,filt(no(n),[250,1600],'band')*.6+filt(no(n),[50,250],'band'),.085,.03,.03)
q=np.arange(sg(2.4))/SR;dop=1/(1+((q-1.05)/.32)**2);fx('02a',1.1,filt(no(len(q)),[60,900],'band')*dop+np.sin(TAU*np.cumsum(74-14*np.clip((q-1.05)/.25+.5,0,1))/SR)*dop*.6,.20,-.4,.2)
a,b=A('02b'),Z('02b');amb(a,b,motor(3.7,[(0,2600),(2.6,2520),(2.75,2050),(3.7,2350)],.3,1),.060,.03,.03);n=sg(3.7);amb(a,b,filt(no(n),[45,380],'band'),.085,.03,.03)
for q in(.55,2.35):fx('02b',q,golpe(48,.05,.1),.10)
for q in(.15,1.75,3.25):fx('02b',q,soplo(.55,500,1900,.7)*(1+.7*np.sin(TAU*27*np.arange(sg(.55))/SR)),.045,-.2,.05)   # el ronquidito
for q in(2.85,3.1,3.27,3.45):fx('02b',q,roce(.16,1200,5200),.035,-.1,.05)
# 3–5 · El Dorado
def murmullo(a,b,n,g,sem,ir):
    T1=b-a;m=sg(T1);y=np.zeros((2,m))
    for i in range(n):
        f0=rng.choice([rng.uniform(98,138),rng.uniform(178,232),rng.uniform(265,320)],p=[.45,.45,.10]);z=rng.uniform(5,26);v=filt(voz(T1,f0,sem+i,rng.uniform(.8,1.8)),max(900,15000/z),'low')*(5/z)**.75;w=(rng.uniform(-1,1)*.8+1)*np.pi/4;k=min(m,len(v));y[0,:k]+=v[:k]*np.cos(w);y[1,:k]+=v[:k]*np.sin(w)
    w=np.stack([fftconvolve(y[k],IRS[ir][k])[:m] for k in(0,1)]);y=y/np.sqrt((y**2).mean())*.55+w/np.sqrt((w**2).mean());y=np.stack([filt(q,190,'high') for q in y]);amb(a,b,y/np.sqrt((y**2).mean()),g,.15,.15)
    amb(a,b,np.stack([filt(no(m),[45,240],'band')+.1*filt(no(m),[240,1400],'band') for _ in(0,1)]),g*.8,.1,.1)
murmullo(A('03a'),Z('04a')+.1,26,.0125,900,'hall');murmullo(A('05a'),Z('05d')+.1,22,.0105,940,'hall')
rueda('03a','yo',.26,-.15)
for q,f,d,g in((2.88,760,.105,.30),(3.12,800,.10,.32),(3.40,690,.085,.17)):ladr('03a',q,f,d,g,.1)
fx('03a',2.62,soplo(.55,240,1700,.9),.30,.1);fx('03a',2.86,soplo(.20,900,2300,1.7),.20);fx('03a',4.02,soplo(.72,500,1500,.55),.085)
for q in(4.26,4.46):fx('03a',q,golpe(115,.02,.15,.15),.09)
fx('04a',.3,roce(.3,300,2200),.07);fx('04a',.45,soplo(.35,350,1300,.7),.06);fx('04a',1.0,golpe(66,.09,.35),.34);n=sg(2.3);fx('04a',1.32,(np.sin(TAU*np.cumsum(np.interp(np.arange(n)/SR,[0,.4,2.3],[60,96,96]))/SR)*.6+filt(no(n),[180,1100],'band')*.4)*np.clip(np.arange(n)/SR/.25,0,1),.10,0,.2)
for q in np.arange(1.5,3.3,.125):fx('04a',q,modos(sg(.05),[(rng.uniform(620,760),.007,.6),(1900,.004,.3)]),.035,0,.2)
fx('04a',.35,papelito(.35,40),.05,.5);fx('04a',3.3,golpe(80,.06,.3),.22,.2)
fx('05a',.45,roce(.35,500,3200),.05,-.3);fx('05a',.85,papelito(.55,95),.10,-.1);fx('05a',1.3,papelito(.3,70),.06,.1);fx('05a',2.55,roce(.55,250,2400),.15)
for q in(3.2,3.62):fx('05a',q,golpe(105,.025,.12,.2),.16)
fx('05a',4.0,roce(.4,400,3000),.08)
for q in(4.52,4.82):fx('05a',q,golpe(125,.02,.12,.15),.09)
for q in(.75,1.0):fx('05b',q,campana(1320 if q<.9 else 1760,.10,.1),.022,.1,.5)
fx('05b',1.05,puertas(.4),.07,.1);fx('05c',1.88,gimoteo(),.075,0,.45);fx('05c',2.62,soplo(.22,900,2600,.5),.05)
fx('05d',.58,golpe(120,.035,.3),.22,.1);fx('05d',.35,roce(.3,400,3200),.07);n=sg(1.6);fx('05d',1.5,filt(no(n),[90,600],'band')*.5+np.sin(TAU*52*np.arange(n)/SR)*.3,.06)
for q in np.cumsum(np.linspace(.13,.055,17))+1.55:
    if q<2.75:fx('05d',q,modos(sg(.06),[(rng.uniform(880,1100),.008,.7),(2600,.004,.4)]),.055,-.2)
# 6 · Migración: el lugar se va quedando callado
murmullo(A('06a'),Z('06a'),12,.0075,980,'pasillo');n=sg(Z('06f')-A('06b'));amb(A('06b'),Z('06f'),np.sin(TAU*100*np.arange(n)/SR)*.05+np.sin(TAU*200*np.arange(n)/SR)*.02+filt(no(n),[60,260],'band')*.3,.030,.2,.05)
for q in(.7,1.9):fx('06a',q,golpe(135,.03,.7),.12,.7,.5)
fx('06b',1.3,papelito(.9,55),.11,.1);fx('06b',2.1,papelito(.3,90),.10);n=sg(1.0);fx('06c',.02,filt(no(n),[1800,6500],'band')*(.3+.7*np.abs(np.sin(TAU*1*np.arange(n)/SR)))*.4,.055)
g0=A('06b');k=0;t1=g0+.2;paso=.92
while t1<A('06f',.95):
    M['pasillo'].pon(latido(),t1,.20+.30*min(1,(t1-g0)/7),0,.05);t1+=paso;paso=max(.52,paso*.945)
fx('06e',.72,modos(sg(.2),[(420,.02,1)]),.10);n=sg(.10);fx('06e',.78,np.sin(TAU*np.cumsum(np.linspace(300,150,n))/SR)*np.hanning(n),.16,0,.1)   # tragar saliva
fx('06f',.5,soplo(.40,300,1400,1.2),.08)
fx('06g',0,golpe(54,.16,.6,1.2),.72,0,.9);fx('06g',0,golpe(210,.03,.9),.55,0,.8);fx('06g',.33,modos(sg(.2),[(760,.012,.5),(1500,.006,.4)])+0,.10)
fx('06h',.95,soplo(1.05,380,1500,.42),.17);fx('06h',1.6,papelito(.5,50),.08);murmullo(Z('06f'),Z('06h'),9,.0065,1000,'pasillo')
# 7 · Tiendas
murmullo(A('07a'),Z('07e'),14,.0070,1040,'pasillo')
for q in(.12,1.18,1.32):fx('07b',q,empaque(.30,260),.20,rng.uniform(-.3,.3),.15);fx('07b',q-.02,soplo(.12,500,3000,1.1),.09)
fx('07b',1.5,empaque(.3,160),.10)
for j in range(8):fx('07c',.24+j*.036,golpe(rng.uniform(120,320),.02,.5,.2),.12,rng.uniform(-.4,.4));fx('07c',.24+j*.036,empaque(.12,300),.12,rng.uniform(-.4,.4))
for q in(.72,.95,1.16):fx('07c',q,campana(1975,.045,.05),.030,.3,.2)
fx('07c',1.35,papelito(.35,80),.08);fx('07c',1.55,golpe(170,.04,.6),.12,.3);fx('07c',1.60,campana(2093,.35)+.6*np.roll(campana(2637,.3),900)[:len(campana(2093,.35))] if 0 else campana(2093,.35),.055,.3,.4)
for q in(.18,.46,.70,.90,1.06):fx('07d',q,papelito(.26,130),.13,rng.uniform(-.5,.5));fx('07d',q+.03,soplo(.22,700,4200,.8),.10,rng.uniform(-.5,.5))
fx('07d',1.40,roce(.2,300,1800),.10)
for q in(1.68,1.86,2.04):fx('07d',q,golpe(190,.02,.2,.12),.10)
fx('07d',2.22,moneda(),.15,.1,.5)
fx('07e',.05,cremallera(.30),.0);fx('07e',.35,empaque(.35,120),.09,.2);fx('07e',1.19,golpe(95,.04,.15,.3),.24,.2);fx('07e',1.10,empaque(.25,200),.10,.2)
for q in(1.55,1.80):fx('07e',q,golpe(140,.02,.15,.15),.13,.2)
# 8 · Vuelo
a=A('08a');amb(a,Z('08a'),turbina(2.1,[(0,.30),(2.1,.36)],[(0,620),(2.1,700)]),.075,.1,.04);d=C['08b']['d'];n=sg(d)
fx('08b',.9,turbina(d,[(0,.35),(.75,.8),(1.15,1.12),(1.6,.95),(d,.55)],[(0,1250),(.8,1250),(1.25,980),(d,860)]),.62,.15,.35)
d=C['08c']['d'];n=sg(d);q=np.arange(n)/SR;v=1-np.clip((q-1.1)/.9,0,1);amb(A('08c'),Z('08c'),filt(no(n),[40,300],'band')*(1.1+.7*v)+filt(no(n),[300,1500],'band')*.20,.115,.03,.03)
for t1 in np.arange(.25,1.75,.115):fx('08c',t1+rng.uniform(-.02,.02),golpe(rng.uniform(45,80),.03,.5,.2)+modos(sg(.2),[(rng.uniform(700,1700),.012,.25)]),.085,rng.uniform(-.7,.7),.3)
fx('08c',1.62,golpe(52,.10,.2),.26);fx('08c',2.0,soplo(.5,700,2100,1.5),.05)
d=C['08d']['d'];fx('08d',0,turbina(d,[(0,.62),(d,.40)],[(0,760),(d,700)]),.42,0,.1)
# 9 · Cabina
def cab(i,g=.105,lp=None):
    n=sg(C[i]['d']+.02);y=np.stack([filt(no(n),[38,260],'band')+.18*filt(no(n),[260,1700],'band')+.035*filt(no(n),[2000,7000],'band') for _ in(0,1)])
    return y,g
y,g=cab('09a');amb(A('09a'),Z('09a'),y,g,.05,.05)
fx('09a',.12,campana(587,.5,.10),.045,0,.6);fx('09a',.52,campana(494,.6,.10),.045,0,.6);fx('09a',1.35,golpe(120,.04,.5),.13,.6);fx('09a',2.35,roce(.8,500,2600),.045,-.2);fx('09a',2.25,soplo(.22,900,3000,1.6),.06,-.2)
y,g=cab('09b');n=y.shape[1];w=np.clip((np.arange(n)/SR-.62)/.10,0,1);yl=np.stack([filt(q,170,'low') for q in y]);amb(A('09b'),Z('09b'),y*(1-w)+yl*w*.55,g,.05,.05);fx('09b',.58,modos(sg(.05),[(420,.006,.6),(1300,.003,.4)]),.13,0,0);fx('09b',.66,campana(740,.11,.05),.05,0,.0);fx('09b',.77,campana(988,.14,.05),.05,0,.0)
y,g=cab('09c');amb(A('09c'),Z('09c'),y,g,.05,.10)
for q,gg in((.02,.6),(.57,1),(.86,.8),(1.12,.5)):fx('09c',q,crujido(),.20*gg,-.15,.1)
fx('09c',.25,empaque(.3,130),.09,-.15);fx('09c',2.0,crujido()*np.exp(-np.arange(sg(.20))/SR/.03),.10,-.15,.1);fx('09c',3.35,empaque(.25,90),.05,.1)
# 10 · Montreal
d=C['10a']['d'];n=sg(d);amb(A('10a'),Z('10a'),viento(d+.05,[(0,.45),(d,.6)],5,.35),.085,.05,.05);fx('10a',.6,turbina(d,[(0,.16),(1.2,.36),(1.9,.42),(2.5,1.0),(3.0,.8),(d,.45)],[(0,900),(1.5,900),(2.2,760),(d,640)]),.30,.1,.2)
for q in(1.75,1.83):
    n=sg(.24);u=np.arange(n)/n;fx('10a',q,(filt(no(n),[900,3200],'band')*.7+np.sin(TAU*np.cumsum(1500-500*u+70*np.sin(TAU*70*u))/SR)*.25)*np.exp(-u*3.4)*np.clip(u*30,0,1),.30,-.1,.3)
fx('10a',1.78,golpe(44,.12,.2),.30)
# 11–12 · YUL: ventilación, neón y nadie
a,b=A('11a'),Z('12f');n=sg(b-a);tt=np.arange(n)/SR;hum=filt(no(n),[48,210],'band')*.8+.10*filt(no(n),[300,1500],'band')+(np.sin(TAU*120*tt)*.05+np.sin(TAU*240.3*tt)*.025);cal=np.ones(n)
i0,i1=sg(A('12e',.4)-a),sg(A('12e',4.0)-a);cal[i0:i1]*=.25;amb(a,b,hum*filt(cal,3,'low',1),.034,.1,.1)
for q,i,f in((.18,'11a',880),(.62,'11a',988),(1.05,'11a',1175)):fx(i,q,golpe(330,.008,.4,.06),.10,.1);fx(i,q+.012,campana(f,.10,.05),.035,.1,.4)
fx('11b',1.99,modos(sg(.12),[(2700,.004,.8),(1300,.006,.6),(420,.01,.5)]),.17);fx('11b',2.06,modos(sg(.1),[(2300,.004,.6),(900,.006,.5)]),.12);n=sg(.36);fx('11b',2.33,filt(no(n),[700,4200],'band')*(np.sin(TAU*46*np.arange(n)/SR)>0),.06,.1);fx('11b',2.75,papelito(.12,180),.13)
for q,g in((.9,1),(1.55,.8)):fx('11c',q,soplo(.3,500,1500,.6),.035*g)
fx('12a',.15,roce(.25,500,2600),.03,.4);t1=A('12b')+.05;paso=.62
while t1<A('12d',1.95):M['yul'].pon(latido(),t1,.42,0,.02);t1+=paso;paso*=.93
fx('12d',2.42,cremallera(.26),.10,-.1);fx('12d',2.62,empaque(.45,150),.12,-.1);fx('12d',3.6,empaque(.2,90),.05,-.1)
fx('12e',2.36,empaque(.22,120),.06,-.1,.6);n=sg(1.9);u=np.arange(n)/n;fx('12e',2.40,filt(no(n),[200,900],'band')*u**2,.05,-.1,.6)
fx('12e',4.13,modos(sg(2.2),[(174,.34,1),(262,.26,.6),(431,.20,.5),(688,.13,.32),(1120,.07,.2)])+golpe(80,.06,.3,2.2),.17,-.2,1.4)
fx('12f',.42,papelito(.2,110),.06,.1);fx('12f',.80,papelito(.2,110),.05,-.1);fx('12f',1.5,soplo(.6,450,1500,.45),.09,-.1)
# 13 · Equipaje y llegadas
a,b=A('13a'),Z('13a');n=sg(b-a);tt=np.arange(n)/SR;amb(a,b,np.sin(TAU*58*tt)*.25+np.sin(TAU*116.4*tt)*.12+filt(no(n),[70,420],'band')*.6+filt(no(n),[420,2200],'band')*.10,.075,.08,.08)
for t1 in np.arange(.5,3.3,.41):fx('13a',t1,modos(sg(.09),[(rng.uniform(480,620),.014,.6),(1500,.006,.3)]),.045,rng.uniform(-.6,.2))
fx('13a',.40,golpe(95,.05,.4),.13,-.7);fx('13a',2.45,roce(.3,400,2400),.08,.1);fx('13a',2.95,golpe(85,.07,.4),.26)
murmullo(A('13b'),Z('13c')+.1,9,.0060,1100,'yul');fx('13b',.12,puertas(.8),.13,-.05,.5);fx('13b',1.42,soplo(.22,900,2700,1.7),.07,.35);rueda('13b','yo',.14,-.1,.4)
fx('13c',.60,roce(.5,220,2200),.24);fx('13c',.62,golpe(72,.05,.08,.4),.20);fx('13c',1.1,soplo(1.1,380,1300,.45),.07,-.1);fx('13c',1.2,puertas(.8),.05,0,.5);fx('13c',.32,S.golpe_rueda(),.12,-.4)
for k in range(3):fx('13c',2.09+k*.37*.59,golpe(108,.022,.1,.2),.13,.1)
for q in(2.5,2.68,2.95):fx('13c',q,golpe(120,.018,.1,.15),.07,.3)
# 14 · Invierno
fx('14a',.05,puertas(.75),.15,0,.2);a,b=A('14a'),T;d=b-a;p=C['14a']['d'];p2=p+C['14b']['d'];amb(a,b,np.stack([viento(d,[(0,.05),(.5,.25),(1.33,.35),(1.72,1.5),(2.6,1.25),(p,.95),(p+1.2,1.15),(p2-.1,.9),(p2+.6,.42),(d,.28)],k,.7) for k in(5,6)]),.082,.1,1.5);fx('14a',1.55,soplo(.16,900,3200,1.9),.20)
def dientes(i,q,d,g):
    t1=q
    while t1<q+d:fx(i,t1,modos(sg(.03),[(rng.uniform(1900,2400),.003,.8),(3900,.002,.4)]),g*rng.uniform(.6,1),0,.05);t1+=rng.uniform(.060,.082)
dientes('14a',2.05,.6,.085);dientes('14b',.05,.33,.11);dientes('14b',.98,.38,.11);dientes('14b',2.98 if 0 else 2.1,.0,.1)
for i,q,g in(('14b',.42,.26),('14b',1.28,.12),('14b',2.62,.26),('14a',2.45,.09),('14c',.3,.04),('14c',2.0,.03)):fx(i,q,soplo(.75,420,2100,.45),g*.6)
for q in(1.90,2.06,2.20):fx('14b',q,filt(no(sg(.13)),[1400,5000],'band')*np.hanning(sg(.13)),.10)
rueda('14c','nov',.045,.3,.1)
# ---------- música ----------
R,Rm=62,None
TEMA=[(38,[57,62,66],[(0,74),(2,73),(4,71)]),(47,[54,59,62],[(0,69),(4,71)]),(43,[55,59,62],[(0,74),(3,76)]),(45,[57,61,64],[(0,73),(2,71),(4,69)]),(38,[57,62,66],[(0,66),(2,69),(4,74)]),(43,[55,59,62],[(0,76),(2,74),(4,71)]),(45,[55,61,64],[(0,73),(4,76)]),(38,[57,62,66],[(0,74)])]
# casa: bambuco pequeño para guitarra; en la avenida entran tiple y clarinete; el susto lo corta
susto=A('03a',2.88);B=1.29;nb=round((susto-.5)/B);B=(susto-.5)/nb;c8=B/6;ini=.5-0
for k in range(nb):
    ba,ac,me=TEMA[k%8];t0=ini+k*B;ll=t0>A('02a')-.2;inten=.75 if not ll else .95
    gui(ba,t0,.55*inten,2.4,-.05,.34,0);gui(ba+12 if k%2 else ba+7,t0+3*c8,.34*inten,1.5,-.05,.34,0)
    if k>1:
        for o,v in((1,.20),(2,.25),(4,.20),(5,.26)):
            if ll:tiple([m+12 for m in ac],t0+o*c8,v*1.05)
            else:
                for j,m in enumerate(ac):gui(m,t0+o*c8+j*.012,v*.55,1.0,.2,.45)
    for o,m in me:
        gui(m,t0+o*c8,.50*inten,2.2,-.25,.55,1)
        if ll and k%8 in(2,3,5,6):clar(m-12 if m>74 else m,t0+o*c8,c8*1.8,.26,.35)
i=sg(susto);k=sg(.05);MU[:,i:i+k]*=np.linspace(1,0,k)**1.6;MU[:,i+k:]=0
for q,m in enumerate([50,55,57,61]):gui(m,susto+q*.006,.24,.10,0,.3)
vibr(81,susto+.52,.30,.1)
r=A('03a',4.24)
for q,m in enumerate([43,50,59,62,66]):gui(m,r+q*.034,.42-.03*q,3.4,-.12+.07*q,.44)
for o,m in((.75,69),(1.0,71),(1.25,74)):gui(m,r+o,.46,2.4,-.2,.52,1)
# mostrador: la maleta se va; el tema se queda preguntando
t0=A('04a');b=C['04a']['d']/8
for j,(m,ba) in enumerate([(74,38),(73,None),(71,47),(69,None),(71,43),(74,None),(76,45),(None,None)]):
    if ba:gui(ba,t0+j*b,.42,2.6,-.05,.34)
    if m:pizz(m,t0+j*b,.30,.25);gui(m-12,t0+j*b+.5*b,.20,1.4,-.2)
clar(73,t0+6*b,.75,.22,.3)
# despedida: guitarra sola, y el chelo entra con el abrazo
t0=A('05a');ab=A('05a',2.7);e=(ab-t0)/6
for j,m in enumerate([50,57,62,66,64,62]):gui(m,t0+j*e,.36,2.8,-.12,.42)
for ch,q in(([47,54,59,62,66],0),([43,50,59,62,69],1.25),([45,52,57,61,64],2.5),([38,50,57,62,66],3.9)):
    for j,m in enumerate(ch):gui(m,ab+q+j*.055,.36-.02*j,3.6,-.15+.07*j,.42)
arco(59,ab,1.3,.42,.12,.35,.3);arco(62,ab+1.2,1.25,.42,.12,.2,.3);arco(61,ab+2.45,1.4,.38,.12,.2,.35);arco(50,ab+3.85,2.3,.40,.12,.3,.9);arco(66,ab+3.9,2.1,.24,-.25,.5,.9)
for q,m in((5.35,74),(5.75,73),(6.15,71)):gui(m,ab+q,.30,2.6,-.2,.5,1)
t0=A('05c')
for q,m in((.05,62),(.35,65)):pizz(m,t0+q,.42,-.1)
arco(65,t0+.62,.75,.34,.05,.06,.25,.008,1,64);pizz(50,t0+1.42,.55);arco(57,t0+1.95,.6,.22,.05,.08,.25,.008,1,55.5)
t0=A('05d')
for j in range(11):pizz([50,57,53,57][j%4]-(0 if j<8 else 1),t0+j*.245,.30+.02*j,.1*(-1)**j)
# migración: un pedal que no se resuelve
t0=A('06a');fin=A('06f',.95);d=fin-t0
arco(38,t0,d-.1,.60,-.1,1.2,.06,.003,3,None,.5);arco(45,t0+3.2,d-3.3,.30,.15,1.5,.06,.003,2,None,.5)
j=0;t1=t0+.3;pa=.46
while t1<fin-.1:
    f=(t1-t0)/d;pizz([50,53,52,53,50,56,55,53][j%8],t1,.26+.34*f,.25*(-1)**j);t1+=pa;pa=max(.16,pa*.972);j+=1
for q,m in((3.4,62),(5.0,63),(6.3,65),(7.4,66),(8.6,68)):
    if t0+q<fin-.5:arco(m,t0+q,min(1.7,fin-.05-t0-q),.13+.02*q,.3,.5,.04,.010,3,None,1.2)
n=sg(.9);i=sg(fin-.9)
for m in(68,69,74,75):
    y=np.zeros(n);q=np.arange(n)/SR
    for k in range(1,12):y+=np.sin(TAU*k*hz(m)*q+rng.uniform(0,6))/k
    y*=(.6+.4*np.sign(np.sin(TAU*14*q)))*(q/.9)**2.2;MU[:,i:i+n]+=filt(y,[300,6500],'band')*.060
t0=A('06h',1.0)
for q,m in enumerate([43,50,59,62,67]):gui(m,t0+q*.04,.36,2.8,-.1+.06*q,.42)
for q,m in((.55,71),(.80,74)):gui(m,t0+q,.34,2.2,-.2,.5,1)
# compras: pizzicatos, marimba y un clarinete goloso; el tema patas arriba
t0=A('07a');fin=A('07d',1.36);nb=round((fin-t0)/.47);p=(fin-t0)/nb
BA=[48,55,52,55,53,57,50,55];ME=[[(0,72),(.5,76)],[(0,79),(.5,76)],[(0,74),(.5,72)],[(0,76)],[(0,77),(.5,81)],[(0,79),(.5,77)],[(0,76),(.25,77),(.5,76),(.75,74)],[(0,79)]]
for j in range(nb):
    x=t0+j*p;pizz(BA[j%8],x,.52,-.2);pizz(BA[j%8]+12,x+p/2,.24,.2);marim([64,67,64,67,65,69,65,67][j%8],x+p/2,.30,.35);marim([60,64,60,64,60,65,62,65][j%8]+12,x+p*.75,.17,.4)
    if j>1:
        for o,m in ME[j%8]:clar(m,x+o*p,p*(.42 if j%3 else .30),.36,.1)
for j,m in enumerate([72,71,69,68,67,66,65,64]):  # la plata se acaba bajando la escalera
    clar(m-j%2*0,A('07d',.1)+j*.155,.11,.0);marim(m,A('07d',.18)+j*.15,.28,-.1)
clar(55,A('07d',1.70),.22,.36,0);clar(48,A('07d',2.02),.30,.34,0,45)
# sándwich: demasiado tierno, y luego una nota que sabe algo
t0=A('07e')
for q,m in((.05,72),(.25,76),(.45,79),(.70,84)):celes(m,t0+q,.40)
for m in(64,67,72):arco(m,t0+.05,1.0,.20,.0,.25,.12)
arco(41,A('07e',1.95),1.85,.62,-.05,.55,.10,.003,2,None,.6);arco(47,A('07e',2.35),1.45,.36,.1,.6,.10,.004,2,None,.6);clar(53,A('07e',2.7),1.0,.34,.05,52)
# despegue
t0=A('08a');sube=Z('08c')
for j in range(int((sube-t0)/.172)):
    f=j*.172/(sube-t0);arco([50,57,62,57][j%4]+(12 if f>.55 and j%2 else 0),t0+j*.172,.12,.22+.30*f,.3*(-1)**j,.02,.06,0,2)
for q,m,l in((0,38,2.4),(2.0,43,2.3),(4.3,45,2.6)):arco(m,t0+q,l,.42+.03*q,-.1,.4,.3)
arco(69,t0+3.0,1.4,.26,.2,.6,.2);arco(73,t0+4.3,2.6,.34,.2,.6,.15,.007,3,74)
t0=A('08d')
for m,g in((38,.55),(50,.42),(57,.32),(62,.30),(66,.28),(74,.30)):arco(m,t0,2.7,g,.0+.05*(m-55)/10,.10,1.0)
for q,m in((.1,78),(.55,81),(1.0,86),(1.6,85),(2.1,81)):vibr(m,t0+q,.42,.3-.2*q)
# cabina: puntillas, fiesta callada; luego la música que solo oye él
t0=A('09a')
for j,m in enumerate([62,None,61,None,59,None,57]):
    if m:pizz(m,t0+.25+j*.17,.34,-.1)
for q,m in((1.6,69),(1.98,74)):vibr(m,A('09a',q),.34)
for j,m in enumerate([74,78,81,86,81,86,90]):celes(m,A('09a',2.30)+j*.135,.34,.1*(j-3));marim(m-12,A('09a',2.30)+j*.135,.16,-.1*(j-3))
pizz(50,A('09a',3.40),.5)
t0=A('09b',.95);b=.62;stop=A('09c',1.45);j=0  # guitarra perezosa con contratiempos, bajo redondo
GR=[(43,[59,62,66]),(42,[57,61,64]),(40,[55,59,62]),(45,[55,61,64])]
while t0+j*b/2<stop:
    ba,ac=GR[(j//4)%4];x=t0+j*b/2+(.04 if j%2 else 0)
    if j%4==0:pizz(ba,x,.72,0);gui(ba,x,.32,1.2,0,.2)
    if j%4==3:pizz(ba+7,x,.40,0)
    if j%2==1:
        for q,m in enumerate(ac):gui(m+12*0,x+q*.008,.24,.5,.35,.6,.6)
    mel=[74,None,71,73,None,69,None,71,67,None,69,71,None,74,None,73][j%16]
    if mel and j>1:vibr(mel,x,.36,-.3)
    n=sg(.05);mus(filt(no(n),[4500,11000],'band')*env(n,.001,.012),x,.05 if j%2 else .022,.2);j+=1
i=sg(stop);k=sg(.03);MU[:,i:i+k]*=np.linspace(1,0,k);MU[:,i+k:]=0
clar(65,A('09c',1.85),.16,.30);clar(64,A('09c',2.05),.42,.30,.1,63);pizz(52,A('09c',2.75),.42)
for q,m in((3.15,60),(3.40,64),(3.65,67),(3.9,72)):pizz(m,A('09c',q),.30,.1)
# Montreal: vidrio y nieve
t0=A('10a')
for m,g in((50,.36),(57,.26),(64,.22),(69,.20),(73,.16)):arco(m,t0-.2,3.6,g,.2*(-1)**m,.9,.8,.004)
for q,m in((.1,85),(.45,81),(.8,78),(1.25,76),(1.75,81),(2.2,85),(2.7,88),(3.2,86)):celes(m,t0+q,.32,.4*np.sin(q*3))
# kiosco y caminata tiesa: cada nota cae con un paso
t0=A('11a')
for j in range(7):vibr([62,65,69,65][j%4]+12*(j%2),t0+j*.44,.22,.2*(-1)**j)
D=json.load(open(f'{RAIZ}/out/s_yul_n.json'))['yo']['pasos'];j=0
for p in D:
    if 0<=p[0]<3 and p[3]>.08:pizz([50,56,53,55,49,56,52,53][j%8],A('11c',p[0]),.48,.15*(-1)**j);j+=1
arco(38,A('11c'),4.0,.40,0,1.0,.3,.003,2,None,.5)
# careo: cuerdas que se aprietan y se cortan
t0=A('12b');d=Z('12c')-t0
for m,m1 in((57,63),(58,64),(63,69)):arco(m,t0,d-.05,.30,.2*(-1)**m,1.4,.03,.012,3,m1,1.3)
arco(33,t0,d-.05,.55,0,1.0,.03,.003,2,None,.6)
celes(84,A('12d',2.62),.36);celes(83,A('12d',2.95),.30);pizz(45,A('12d',3.35),.44);pizz(44,A('12d',3.75),.44)
# funeral del sándwich: violín solo, chelo y piano; en serio, demasiado en serio
t0=A('12e');L=C['12e']['d'];q0=L/6
for j,(ba,ac) in enumerate([(38,[57,62,65]),(46,[58,62,65]),(43,[58,62,67]),(45,[57,61,64]),(38,[57,62,65]),(38,[57,62,65])]):
    x=t0+j*q0;piano(ba,x,.55,2.6,-.1);piano(ba+12,x,.30,2.4,-.1)
    for i_,m in enumerate(ac):piano(m,x+q0*(.25+.25*i_)if j<5 else x+.03*i_,.24,2.2,.1)
    arco(ba+12 if ba<43 else ba,x,q0*1.02,.36,-.3,.12,.25)
vi=[(0,.5,69,None),(.5,.5,74,None),(1,.75,77,None),(1.75,.25,76,None),(2,.9,74,79),(2.9,.6,79,77),(3.5,.5,76,None),(4,1.7,74,None)]
for o,l,m,m1 in vi:arco(m,t0+o*q0,l*q0*1.02,.62,.18,.07,.16 if o<4 else 1.2,.011,1,m1,1.25)
for q,m in((.55,62),(.8,66),(1.05,69),(1.45,74),(1.75,78)):gui(m,A('12f',q),.34,2.0,-.15,.5,.8)
clar(74,A('12f',1.45),.7,.22,.3)
# la maleta amarilla y la casa que vuelve: mismo tema, ahora con todos
t0=A('13a');ab=A('13c',.62);nb=5;B=(ab-t0)/nb;c8=B/6
for k in range(nb):
    ba,ac,me=TEMA[[0,1,2,5,6][k]];x=t0+k*B;gui(ba,x,.46+.03*k,2.6,-.05,.34);gui(ba+7,x+3*c8,.30,1.5,-.05,.34)
    for o in(1,2,4,5):
        for j,m in enumerate(ac):gui(m,x+o*c8+j*.012,.12+.02*k,1.0,.22,.45)
    if k>0:
        for o,m in me:gui(m,x+o*c8,.44,2.2,-.22,.55,1)
    if k>1:arco(ac[1],x,B,.12+.06*k,.2,.4,.3)
arco(76,ab-B*.5,B*.5,.24,.2,.3,.1,.007,3)
SL=[(38,[57,62,66],74,1.25),(47,[54,62,66],73,.62),(47,[54,59,62],71,.62),(43,[55,59,67],69,.62)]
x=ab
for ba,ac,me,l in SL:
    if x>Z('13c')+.05:break
    arco(ba,x,l,.50,-.25,.12,.4);arco(ba+12,x,l,.34,-.2,.12,.4)
    for m in ac:arco(m,x,l,.27,.25*(-1)**m,.16,.4)
    arco(me,x,l,.50,.12,.10,.35,.008,5);arco(me+12,x,l,.18,.2,.16,.4,.007,4);piano(ba,x,.34,3,-.1)
    for j,m in enumerate([ba+12]+ac):gui(m,x+j*l/4.2,.26,2.2,-.2+.1*j,.5)
    x+=l
# afuera: la calidez aguanta tres pasos, el viento se la lleva
t0=A('14a')
for q,m in((.05,71),(.35,74),(.65,76),(.95,78),(1.25,81)):gui(m,t0+q,.40,2.2,-.2,.55,1)
for m in(43,55,59,62):arco(m,t0-.1,1.6,.24,.2*(-1)**m,.2,.12)
i=sg(A('14a',1.60));k=sg(.07);MU[:,i:i+k]*=np.linspace(1,0,k)**1.5;MU[:,i+k:]=0
for j in range(9):pizz([74,75][j%2],A('14a',1.95)+j*.075,.24*(1-j*.06),.3*(-1)**j)
arco(86,A('14a',1.75),1.5,.16,.3,.05,.3,.02,2,None,1.3)
for q,m in((.42,57),(.95,56),(1.92,64),(2.06,65),(2.20,64)):pizz(m,A('14b',q),.40)
clar(62,A('14b',2.45),.30,.30,.1);clar(61,A('14b',2.80),.45,.30,.1,57)
t0=A('14c')+.12;B=1.42;c8=B/6
for k,(ba,ac,me) in enumerate([TEMA[4],TEMA[5],(45,[55,61,64],[(0,73),(3,76)]),(38,[57,62,66],[(0,74)])]):
    x=t0+k*B*(1+.02*k);gui(ba,x,.46,3.2,-.05,.34)
    for o in((1,2,4,5) if k<3 else (1,2,3)):
        for j,m in enumerate(ac):gui((m+(12 if k==3 and o>2 else 0)),x+o*c8*(1 if k<3 else 1.25)+j*.014,.14,1.4,.2,.45)
    for o,m in me:gui(m,x+o*c8,.44,2.8,-.22,.55,1);celes(m+12,x+o*c8,.22,.35)
    arco(ac[1],x,B*1.05,.24,.2,.5,.7);arco(ba+12,x,B*1.05,.26,-.2,.4,.8)
# ---------- mezcla ----------
seco=np.zeros((2,N))
GB={'calle':1.3,'hall':1.35,'pasillo':1.5,'cabina':2.0,'yul':1.35,'nieve':1.35}
for k,m in M.items():seco+=GB[k]*(m.d[:,:N]+np.stack([fftconvolve(m.w[c],IRS[k][c])[:N] for c in(0,1)])*(.8 if k!='cabina' else .5))
cu=sala(1.5,.8,.018,3,2.);mu=MU[:,:N]+np.stack([fftconvolve(MU[c],cu[c])[:N] for c in(0,1)])*.26;mu=np.stack([filt(q,45,'high') for q in mu]);am=AM[:,:N]*2.5
rm=lambda y:np.sqrt((y**2).mean());db=lambda x:20*np.log10(max(x,1e-9))
gm=float(os.environ.get('GM','.085'))/rm(mu)
# la música se aparta un poco cuando hay un golpe importante
en=np.abs(seco).max(axis=0);en=filt(en,6,'low',1);baja=1/(1+np.clip(en-.10,0,None)*2.0);y=seco*1.0+am*1.0+mu*gm*baja
f=sg(.05);y[:,-sg(.6):]*=np.linspace(1,0,sg(.6))**1.2;y=np.stack([filt(q,28,'high') for q in y])
def limita(y,techo=.86):
    p=np.abs(y).max(axis=0);w=sg(.004);from scipy.ndimage import maximum_filter1d,uniform_filter1d
    g=np.minimum(1,techo/np.maximum(maximum_filter1d(p,2*w+1),1e-9));return y*uniform_filter1d(g,w)
y*=.105/rm(y);y=limita(y)
print('capas (dB rms): efectos',round(db(rm(seco)),1),'ambiente',round(db(rm(am)),1),'música',round(db(rm(mu*gm)),1),'| mezcla pico',round(db(np.abs(y).max()),1),'rms',round(db(rm(y)),1),'dur',round(N/SR,3))
for c in F:
    a,b=sg(c['t']),sg(c['t']+c['d']);print(c['id'],c['esc'][:9].ljust(9),c['pl'],f"{c['t']:6.2f}  efe {db(rm(seco[:,a:b])):6.1f}  amb {db(rm(am[:,a:b])):6.1f}  mús {db(rm((mu*gm)[:,a:b])):6.1f}  total {db(rm(y[:,a:b])):6.1f}  pico {db(np.abs(y[:,a:b]).max()):5.1f}")
import wave;w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y.T,-1,1)*32767).astype('<i2').tobytes());w.close()
