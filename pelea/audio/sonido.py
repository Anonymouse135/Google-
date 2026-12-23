"""Banda sonora completa por sintesis: efectos sincronizados con los sucesos de la animacion + musica original.
uso: python3 audio/sonido.py salida.wav"""
import json,sys,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;DUR=60;N=SR*DUR;rng=np.random.default_rng(20240)
film=json.load(open('data/film.json'));H=film['H'];ACT={n:(a,b) for n,a,b in film['acts']};names=[x[0] for x in film['acts']]
fx=[];pasos=[];tr={}
def f_of_w(n,w):
    a,b=ACT[n]
    if n in film['map']:
        m=np.array(film['map'][n]);return float(a+np.interp(w,m,np.arange(len(m)))/H)
    return float(w)
for n in names:
    m=json.load(open(f'data/{n}.json'));a,b=ACT[n];end=film['map'][n][-1] if n in film['map'] else b
    raw=np.fromfile(f'data/{n}.bin',np.float32);P={p['name']:raw[p['off']:p['off']+int(np.prod(p['shape']))].reshape(p['shape']) for p in m['parts']}
    tr[n]=(m['T0'],m['HZ'],P,end)
    for e in m['fx']:fx.append({**e,'T':f_of_w(n,e.get('t',e.get('tg'))),'n':n})
    pasos+=[{**p,'T':f_of_w(n,p['t'])} for p in m['pasos'] if a<=p['t']<end]
def cam(T):
    n=next((k for k in names if T<ACT[k][1]),names[-1]);t0,hz,P,_=tr[n];w=np.interp(T,ACT[n][0]+np.arange(len(film['map'][n]))/H,film['map'][n]) if n in film['map'] else T
    i=int(np.clip((w-t0)*hz,0,len(P['camPos'])-1));return P['camPos'][i],P['camTgt'][i]
def place(T,p):
    c,g=cam(T);d=np.array(p,float)-c;f=g-c;f=f/np.linalg.norm(f);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r)+1e-9;D=np.linalg.norm(d)
    return float(np.clip(d@r/(abs(d@f)+1e-3)*1.1,-.8,.8)),float(min(1.25,(6.5/max(D,3.5))**.55))
dry=np.zeros((N+SR*6,2));wet=np.zeros((N+SR*6,2));mus=np.zeros((N+SR*6,2));mwet=np.zeros((N+SR*6,2))
def add(sig,T,g=1,pan=0,rev=.25,bus=None):
    i=int(round(T*SR))
    if i<0:sig=sig[-i:];i=0
    k=min(len(sig),len(dry)-i)
    if k<=0:return
    a=(pan+1)*np.pi/4;s=np.stack([sig[:k]*np.cos(a),sig[:k]*np.sin(a)],1)*1.414*g if sig.ndim==1 else sig[:k]*g
    d,w=(dry,wet) if bus is None else bus;d[i:i+k]+=s;w[i:i+k]+=s*rev
def bp(x,a,b,o=2):return sosfilt(butter(o,[max(a,10)/(SR/2),min(b,SR*.48)/(SR/2)],'band',output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a/(SR/2),output='sos'),x)
def hp(x,a,o=2):return sosfilt(butter(o,a/(SR/2),'high',output='sos'),x)
def tt(d):return np.arange(int(d*SR))/SR
def nz(d):return rng.standard_normal(int(d*SR))
def norm(x):return x/(np.abs(x).max()+1e-9)
def sweep(f0,f1,tau,d,dec):t=tt(d);return np.sin(2*np.pi*(f1*t+(f0-f1)*tau*(1-np.exp(-t/tau))))*np.exp(-t/dec)*np.minimum(1,t/.0015)
def env(d,a,r):t=tt(d);return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
# ---------- fuentes
def golpe(s):
    d=.5;t=tt(d);x=sweep(170+rng.uniform(-20,20),52-6*s,.022,d,.075+.05*s)*(.8+.5*s);x+=bp(nz(d),700,2600)*np.exp(-t/.012)*.42;x+=lp(nz(d),420)*np.exp(-t/.04)*1.3
    if s>.7:x+=sweep(75,34,.05,d,.17)*.9*s;x+=bp(nz(d),1800,6000)*np.exp(-t/.006)*.35
    return np.tanh(x*1.3)
def paso(v):
    d=.22;t=tt(d);x=sweep(rng.uniform(105,135),62,.012,d,.030)*.8;q=nz(d);x+=bp(q,900,rng.uniform(3500,5200))*np.exp(-t/rng.uniform(.018,.035))*.22;k=np.zeros(len(t));i=rng.integers(0,int(.09*SR),9);k[i]=rng.uniform(-1,1,9);x+=bp(k,1500,6000)*2.2*.5;return x*(.35+.12*min(v,5))
def derrape(d,v):
    x=bp(nz(d),380,3000)*.6+bp(nz(d),2500,7500)*.22;m=lp(np.abs(nz(d)),35);return x*(m/m.max())*env(d,.03,min(.25,d*.6))*(.35+.10*v)
def soplo(d,f0,f1,q=1.0):
    n=int(d*SR);x=nz(d);o=np.zeros(n);B=8;t=np.linspace(0,1,n);
    for k in range(B):
        f=f0+(f1-f0)*(k+.5)/B;c=np.exp(-((np.sin(np.pi*t)-(k+.5)/B)/.16)**2);o+=bp(x,f*.75,f*1.35)*c
    return o*np.sin(np.pi*t)**1.6*q
def roca(d,dens,f0=160,f1=2200,dec=.35,big=1.):
    n=int(d*SR);o=np.zeros(n+SR);k=int(dens*d)
    for _ in range(k):
        T=min(rng.exponential(dec),d*.98);f=np.exp(rng.uniform(np.log(f0),np.log(f1)));L=int(min(.16,14/f+.012)*SR);tt_=np.arange(L)/SR;g=(sum(np.sin(2*np.pi*f*m*tt_+rng.uniform(0,6))*a for m,a in((1,1),(1.58,.6),(2.41,.45),(3.3,.25)))*.5+rng.standard_normal(L)*.55)*np.exp(-tt_/(L/SR/5))*(300/f)**.35*rng.uniform(.2,1)*np.exp(-T/(d*.55));i=int(T*SR);o[i:i+L]+=g
    o=o[:n];t=tt(d)[:n];return norm(o)*.8+big*lp(rng.standard_normal(n),130)*2.6*np.exp(-t/(d*.32))*np.minimum(1,t/.01)
def boom(s,d=2.6,f0=95,f1=27):
    t=tt(d);x=sweep(f0,f1,.09,d,.55*s**.5)*1.2+lp(nz(d),90)*3*np.exp(-t/.7)*.7+bp(nz(d),200,1500)*np.exp(-t/.10)*.5+hp(nz(d),2500)*np.exp(-t/.02)*.25;return np.tanh(x*1.2)
def trueno(d,cerca):
    t=tt(d);m=lp(np.abs(nz(d)),5);m/=m.max();x=lp(nz(d),160 if not cerca else 260,2)*4*m*np.exp(-t/(d*.3))*np.minimum(1,t/(.004 if cerca else .35))
    if cerca:
        for k in range(14):i=int(rng.exponential(.07)*SR);L=int(.12*SR);q=np.arange(min(L,len(t)-i))/SR;x[i:i+len(q)]+=hp(rng.standard_normal(len(q)),700)*np.exp(-q/.014)*rng.uniform(.3,1)*1.1
        x+=sweep(120,30,.07,d,.6)*1.2
    return np.tanh(x)
def chisp(d,dens,e=None):
    n=int(d*SR);k=np.zeros(n);c=int(dens*d);i=rng.integers(0,n,c);k[i]=rng.uniform(-1,1,c)*rng.uniform(.1,1,c)**2
    return k
def curva(who_en):
    x=np.zeros(N)
    for n in names:
        t0,hz,P,_=tr[n];a,b=ACT[n];T=np.arange(int(a*SR),int(b*SR))/SR;w=np.interp(T,a+np.arange(len(film['map'][n]))/H,film['map'][n]) if n in film['map'] else T;x[int(a*SR):int(b*SR)]=np.interp(w,t0+np.arange(len(P['en']))/hz,P['en'][:,who_en])
    return x
# ---------- efectos
for p in [p for p in pasos if not p.get('slide')]:
    pan,g=place(p['T'],p['p']);add(paso(p['v']),p['T']-.004,.55*g,pan,.12)
for who in(0,1):
    S=sorted([p for p in pasos if p.get('slide') and p['who']==who],key=lambda p:p['T']);i=0
    while i<len(S):
        j=i
        while j+1<len(S) and S[j+1]['T']-S[j]['T']<.14:j+=1
        d=S[j]['T']-S[i]['T']+.22;v=max(q['v'] for q in S[i:j+1]);pan,g=place(S[i]['T'],S[i]['p'])
        if v>.5:add(derrape(d,min(v,5)),S[i]['T']-.02,.55*g,pan,.15)
        i=j+1
# silbido de brazos y piernas: sale de la velocidad real de manos y pies
for n in names:
    t0,hz,P,_=tr[n]
    for wi,B in enumerate('BV'):
        X=P[B]
        X=X.reshape(len(X),-1,3)
        for j in(3,7,18,22):
            sp=np.linalg.norm(np.gradient(X[:,j],axis=0)*hz-np.gradient(X[:,0],axis=0)*hz,axis=1);i=2;last=-9
            for i in range(20,len(sp)-20):
                if sp[i]>5.2 and sp[i]==sp[i-20:i+21].max() and i-last>40:
                    last=i;w=t0+i/hz
                    if not(ACT[n][0]<=w<tr[n][3]):continue
                    T=f_of_w(n,w);pan,g=place(T,X[i,j]);k=min(1,(sp[i]-4)/9);d=.17+.10*(j in(3,7));add(soplo(d,320+300*wi,1100+900*k+500*wi),T-d*.55,.34*g*(.35+k),pan,.10)
STORM=[(33.55,.4),(34.9,.35),(38.95,.42),(41.6,.4),(43.55,.38),(45.5,.42),(47.7,.45)]
for T,k in STORM:add(trueno(4,False),T+.55,.42*k/.4,rng.uniform(-.5,.5),.35)
for e in fx:
    k,T,s=e['k'],e['T'],e.get('s',1) or 1;pan,g=place(T,e['p']) if 'p' in e and isinstance(e['p'],list) else(0,1)
    if k=='piedra':add(roca(.4,40,500,3000,.08,.1),T,.25,pan,.5);add(golpe(.5),T+1.07,.40,pan,.8);add(roca(.9,30,300,2500,.25,.2),T+1.07,.34,pan,.8)
    elif k=='impacto':
        if T>21.5 and T<22.6:continue
        add(golpe(s),T-.002,(.50+.42*min(s,1.2))*g,pan,.22)
        if e.get('c')=='V':add(hp(chisp(.25,900),1800)*np.exp(-tt(.25)/.06)*2,T,.35,pan,.3)
    elif k in('golpe_suelo','erupcion'):add(boom(1.1),T,.85*s*g,pan,.4);add(roca(1.8,70,big=1),T,.6*g,pan,.35)
    elif k=='grieta':add(roca(1.3,85,220,3200,.5,.7),T,.42*g,pan,.35)
    elif k=='pilar':
        add(roca(1.2,75,110,1500,.22,1.3),T-.03,.62*g,pan,.35);add(boom(.6,1.2,80,36),T,.42*g,pan,.3)
        R=e.get('rompe')
        if R:
            R=f_of_w('a4',R);add(roca(2.,110,120,2100,.35,1.2),R,.8,.2,.35);add(golpe(1.2),R,.6,.2,.3)
    elif k=='rampa':add(roca(1.9,95,100,1400,.4,1.5),T-.03,.62*g,pan,.35)
    elif k=='viento':add(soplo(.75,250,1500),T-.18,.80*s*g,pan,.3)
    elif k=='remolino':add(soplo(1.7,260,900),T,.42*s,pan,.35)
    elif k=='cono':add(soplo(2.4,300,2600),T-.35,.8,pan,.35)
    elif k=='hundir':add(boom(1.5,3.6,110,25),T,1.15,pan,.5);add(golpe(1.3),T,.8,pan,.3);add(roca(2.6,120,90,1700,.6,1.4),T+.02,.75,pan,.4)
    elif k=='roca':
        TA,TB,TC,TQ=e['tg'],e['tr'],e['th'],e['tq'];add(roca(.7,60,150,1500,.2,.8),TA,.5*g,pan,.25);t=tt(TQ-TB+.35);x=lp(nz(TQ-TB+.35),650)[:len(t)]*1.6+hp(chisp(TQ-TB+.35,130),900)[:len(t)]*1.2;add(x*env(len(t)/SR,.08,.25)[:len(t)],TB-.05,.40,pan,.25)
    elif k=='golpe_roca':add(golpe(1.1),T,.62*s**.5*g,pan,.3);add(roca(1.7,95,130,2300,.28,1.1),T,.72*s**.5*g,pan,.35);add(boom(.8,1.6,85,34),T,.45*s*g,pan,.35)
    elif k=='columna':
        d=e['tf']-T;add(roca(d+.2,55,140,1600,d*.9,.6),T,.5,pan,.35);t=tt(d);add(lp(nz(d),220)*2.4*(t/d)**2.2,T,.6,pan,.3);add(boom(1.4,3.2,90,26),e['tf'],1.0,0,.5);add(roca(2.6,120,90,1500,.5,1.6),e['tf'],.85,0,.4)
    elif k=='arco':
        add(boom(1.2,2.6),T,.8,pan,.45)
        for q in range(8):add(golpe(1.0),T+.62+q*.085+rng.uniform(-.02,.02),.38,pan+rng.uniform(-.2,.2),.35);add(roca(.9,45,110,1200,.12,.9),T+.62+q*.085,.38,pan,.35)
    elif k=='rayo':add(trueno(5.2,True),T,1.25,pan,.5);add(boom(1.2,3),T+.01,.75,pan,.4)
    elif k=='polvo':add(golpe(.7),T,.5*s**.5*g,pan,.3)
    elif k=='choque':
        TE=51.27;d=TE-T;t=tt(d);add(boom(1.4,2.6,120,32),T,1.0,0,.4);add(golpe(1.4),T,.9,0,.3)
        x=lp(np.sign(np.sin(2*np.pi*(46*t+9*t*t)))*.5+nz(d)[:len(t)]*.6,520)*(.45+.55*(t/d)**1.5);y=bp(np.sign(np.sin(2*np.pi*117*t))*np.abs(lp(nz(d),40)[:len(t)])*6,900,7000)*(.3+.7*(t/d));add(x*env(d,.02,.01)[:len(t)],T,.60,-.35,.3);add(y*env(d,.02,.01)[:len(t)],T,.28,.35,.3)
        ph=2*np.pi*np.cumsum(np.geomspace(220,1500,len(t)))/SR;add(np.sin(ph+1.6*np.sin(ph*1.5))*(t/d)**3*env(d,.02,.008)[:len(t)],T,.10,0,.3)
    elif k=='explosion':
        add(boom(2.4,5.5,120,21),T,1.75,0,.5);add(np.tanh(lp(nz(5),700)*np.exp(-tt(5)/.55)*2.2),T,.85,0,.5);add(golpe(1.5),T,1,0,.4);add(roca(5.2,95,80,1900,1.3,1.2),T+.04,1.1,0,.45);add(trueno(5,True),T+.05,.6,0,.5)
        for q in range(26):TT=T+.9+rng.exponential(.55);add(golpe(rng.uniform(.4,1)),TT,.20*rng.uniform(.4,1),rng.uniform(-.8,.8),.4)
# fuego y electricidad siguen la energia real de cada uno
eB,eV=curva(0),curva(1);T_=np.arange(N)/SR
cr=np.zeros(N);i=rng.integers(0,N,60*170);cr[i]=rng.uniform(-1,1,len(i))*rng.uniform(.05,1,len(i))**3
fire=(lp(rng.standard_normal(N),420)*1.5*(.7+.6*lp(rng.standard_normal(N),6)*25)+hp(cr,1100)*2.6);k=np.clip((eB-.3)/.7,0,1)**1.3;add(fire*k,0,.20,-.25,.2)
z=np.zeros(N);i=rng.integers(0,N,60*420);z[i]=rng.uniform(-1,1,len(i))*rng.uniform(.05,1,len(i))**3;gate=np.clip(lp(rng.standard_normal(N),14)*40,0,1.4)
elec=(hp(z,1900)*3.2+bp(np.sign(np.sin(2*np.pi*100*T_)),1100,6500)*.55)*gate;k=np.clip((eV-.25)/.75,0,1)**1.3;add(elec*k,0,.17,.25,.25)
# viento del canon (crece con la tormenta) en estereo
stm=np.interp(T_,[0,3,6,20,30,35,42,47,51.25,51.27,53,56,60],[1.25,1.35,.7,.55,.7,1.25,1.3,1.1,.8,0,.5,.75,.95])
W=[]
for ch in(0,1):
    a=rng.standard_normal(N);m=np.interp(T_,np.arange(0,61,.8),rng.uniform(.35,1,77));W.append((bp(a,180,520)*1.0*m+bp(a,480,1100)*.55*m**3+lp(a,120)*1.1)*stm)
add(np.stack(W,1),0,.115,0,.1)
# respiracion: solo cuando se oye el cansancio
def resp(T,d,g,f,pan):
    t=tt(d);x=nz(d);y=(bp(x,f,f*1.7)+.7*bp(x,f*2.3,f*3.4)+.25*bp(x,3800,6500))*np.sin(np.pi*np.clip(t/d,0,1)**.7)**1.5;add(y,T,g,pan,.12)
for T0,T1,per,g,f,pan in((42.5,46.9,1.02,.24,430,-.35),(42.95,46.6,.80,.20,620,.4),(54.1,59.3,1.25,.22,430,-.22),(54.5,59.2,.98,.18,620,.25)):
    T=T0
    while T<T1:resp(T,per*.36,g*.7,f*1.35,pan);resp(T+per*.42,per*.5,g,f,pan);T+=per*rng.uniform(.93,1.1)
# ---------- MUSICA: re menor, percusion grave y cuerdas
MB=(mus,mwet);hz=lambda m:440*2**((m-69)/12)
def taiko(s,f=62):
    d=.95;t=tt(d);x=sweep(f*2.1,f,.028,d,.24)+.35*sweep(f*3.1,f*1.6,.02,d,.09)+bp(nz(d),250,1700)*np.exp(-t/.018)*.45;return np.tanh(x*1.25)*s
def aro(s):d=.12;t=tt(d);return(bp(nz(d),1500,5000)*np.exp(-t/.013)+np.sin(2*np.pi*820*t)*np.exp(-t/.016)*.4)*s
def agita(s):d=.09;return hp(nz(d),5500)*np.exp(-tt(d)/.018)*s
def cuerda(m,d,a=.12,r=.25,br=2200,vib=1,voces=6,trem=0,f1=None):
    t=tt(d);o=np.zeros((len(t),2))
    for v in range(voces):
        f=hz(m)*2**(rng.normal(0,5.5)/1200);vb=1+vib*.0035*np.sin(2*np.pi*rng.uniform(4.8,6)*t+rng.uniform(0,6))*np.minimum(1,t/.35);sl=1 if f1 is None else np.geomspace(1,f1,len(t));ph=np.cumsum(f*vb*sl)/SR+rng.uniform();x=2*(ph%1)-1;x=x+bp(rng.standard_normal(len(t)),1500,5000)*.05
        p=rng.uniform(.15,.85);o[:,0]+=x*np.cos(p*np.pi/2);o[:,1]+=x*np.sin(p*np.pi/2)
    o=sosfilt(butter(2,min(br,SR*.45)/(SR/2),output='sos'),o,axis=0);o=sosfilt(butter(1,max(35,hz(m)*.7)/(SR/2),'high',output='sos'),o,axis=0);e=env(d,a,r)
    if trem:e=e*(.45+.55*np.abs(np.sin(np.pi*trem*t)))
    return o*e[:,None]/voces**.5
def corto(m,s,br=2600):return cuerda(m,.21,.008,.13,br,0,4)*s
def metal(m,d,s):   # golpe grave de cuerdas y bronces
    o=cuerda(m,d,.02,d*.6,1100,.6,7);t=tt(d);o=np.tanh(o*2.2)*np.exp(-t/(d*.5))[:,None];return o*s
def golpazo(T,g=1,m=26):
    add(taiko(1.2,46),T,.75*g,0,.45,MB);add(taiko(1,58),T+.006,.5*g,-.3,.45,MB);add(metal(m+12,2.2,1),T,.30*g,0,.4,MB);add(metal(m,2.4,1),T,.38*g,0,.3,MB)
def tramo(T0,T1,n,raices,g,niv,cell=(0,0,12,0,7,0,12,3)):
    b=(T1-T0)/n
    for i in range(n*2):   # corcheas -> semicorcheas con acentos
        for h in range(2):
            T=T0+(i+h/2)*b/2;k=(i*2+h)%16;R=raices[min(len(raices)-1,int((T-T0)/(T1-T0)*len(raices)))];cre=g*(.82+.28*(T-T0)/(T1-T0));ac=[1,.45,.6,.45,.85,.45,.6,.7,1,.45,.6,.45,.9,.5,.75,.6][k]
            add(corto(R+cell[(i*2+h)%len(cell)]+12,ac),T,.26*cre,0,.22,MB)
            if niv>1:add(corto(R+24+cell[(i*2+h+3)%len(cell)],ac,4200),T+.004,.13*cre,0,.3,MB)
            if niv>0 and h==0:add(agita(.5+.5*(i%2)),T,.10*cre,.3,.1,MB)
            pat={0:[1,0,0,0,0,0,.55,0,.8,0,0,.4,0,0,.6,0],1:[1,0,0,.5,0,0,.7,0,.9,0,.45,0,.6,0,.7,.5],2:[1,.3,.5,.5,.8,.3,.7,.3,1,.4,.6,.4,.85,.5,.8,.7]}[niv][k]
            if pat:add(taiko(pat,[58,74,66][k%3]),T,.42*cre,[-.35,.3,0][k%3],.32,MB)
            if niv>1 and k in(4,12):add(aro(1),T,.22*cre,-.15,.4,MB)
        if i%4==0:
            R=raices[min(len(raices)-1,int((T0+i*b/2-T0)/(T1-T0)*len(raices)))];add(cuerda(R,b*2.05,.03,.2,650,.3,5),T0+i*b/2,.26*g,0,.15,MB)
def acorde(ms,T,d,g,**k):
    for m in ms:add(cuerda(m,d,**k),T,g/len(ms)**.5,0,.5,MB)
# 0-6 calma tensa
add(cuerda(26,6.4,2.2,1.2,420,.4,6),0,.34,0,.4,MB);acorde([38,45],0.6,5.2,.20,a=2,r=1,br=900);acorde([74,81],1.8,3.9,.075,a=1.5,r=.8,br=3500,trem=9)
for T,s in((1.0,.5),(2.6,.6),(3.8,.7),(4.6,.8)):add(taiko(s,52),T,.45,0,.7,MB)
T=4.75;d=.26
while T<5.62:add(taiko(.35+.5*(T-4.7),64),T,.42,rng.uniform(-.3,.3),.4,MB);T+=d;d*=.84
golpazo(5.62,.55)
tramo(6.0,13.77,16,[38,38,34,36],.80,0)
acorde([62,65,69],9.88,3.6,.14,a=.6,r=.6,br=2400)
golpazo(13.77,1.0);tramo(13.77,20.0,14,[38,41,34,36],.90,1);acorde([62,69,74],16.4,3.8,.17,a=.8,r=.5,br=3000)
# subida a la patada, camara lenta 1
acorde([50,57,62],20,2.02,.20,a=.8,r=.03,br=2600,f1=1.5);acorde([74,77],20.4,1.62,.12,a=1.2,r=.03,br=5000,trem=14,f1=1.5)
for q in range(14):add(taiko(.3+.05*q,60+q),20.2+1.83*(1-(1-q/14)**1.6),.42,rng.uniform(-.3,.3),.35,MB)
golpazo(22.03,1.25,24);acorde([38,45,53,62],22.05,2.1,.17,a=.9,r=.7,br=1100);acorde([86,89],22.15,1.8,.05,a=.8,r=.6,br=6500,trem=7)
golpazo(24.72,.6);tramo(24.72,33.22,18,[34,36,38,38,41,36],.92,2,(0,7,12,7,3,7,12,15))
acorde([62,65,70],27.0,2.9,.17,a=.5,r=.5,br=3000);acorde([64,67,72],29.9,2.2,.17,a=.3,r=.4,br=3000);acorde([65,69,74],32.0,1.6,.19,a=.3,r=.3,br=3300)
golpazo(33.22,.9);acorde([38,44,50],33.3,2.6,.20,a=1.4,r=.03,br=1500,f1=1.06);acorde([74,75],33.6,2.3,.10,a=1.8,r=.03,br=5200,trem=12)
golpazo(35.95,1.15,25);tramo(36.36,40.85,11,[39,38,39,41],1.0,2,(0,1,12,0,6,0,13,3));acorde([63,69,75],37.6,3.2,.19,a=.7,r=.1,br=3600)
golpazo(40.85,1.2,24)
# pausa: casi nada; luego carga
add(cuerda(50,3.4,1.2,1.4,900,1.2,3),42.3,.14,0,.7,MB);add(cuerda(26,3.2,1,1,300,.3,4),42.2,.16,0,.4,MB)
acorde([38,45],45.2,4.3,.24,a=3.2,r=.03,br=1300,f1=1.122);acorde([62,65,69],46.2,3.3,.20,a=2.6,r=.03,br=3000,f1=1.26);acorde([81,86],47,2.5,.10,a=2,r=.03,br=6000,trem=15,f1=1.26)
T=45.35;d=.55
while T<49.45:add(taiko(.3+.7*(T-45.3)/4.2,rng.uniform(55,70)),T,.50,rng.uniform(-.35,.35),.35,MB);T+=d;d=max(.085,d*.90)
golpazo(49.52,1.2,26);acorde([50,57,62,65],49.55,1.71,.24,a=.5,r=.01,br=2800,f1=1.335);acorde([86,87,93],49.6,1.66,.12,a=1.1,r=.01,br=7000,trem=16,f1=1.335)
# explosion y final calido en re mayor
golpazo(51.776,1.5,26);acorde([38,45,50,57,62,66,69,74],51.79,3.4,.52,a=.03,r=2,br=3600)
for q,s in((52.55,.7),(53.3,.6),(54.1,.45)):add(taiko(s,50),q,.6,0,.6,MB)
acorde([43,50,59,62,67],54.6,2.3,.25,a=.7,r=1.0,br=2000);acorde([45,52,57,61,64],56.3,1.9,.25,a=.6,r=.8,br=2100);acorde([38,45,54,57,62,66,74],57.65,2.6,.42,a=.5,r=.8,br=2700)
for T,m,d in((54.9,74,.9),(55.6,71,.8),(56.3,69,1.0),(57.1,73,.7),(57.68,78,1.0),(58.45,81,1.5)):add(cuerda(m-12,d+.4,.18,.4,2600,1.4,5),T,.16,0,.6,MB)
golpazo(57.68,.35)
# ---------- mezcla
def ir(d,dec,br,pre):
    t=tt(d);o=np.stack([lp(nz(d),br)*np.exp(-t/dec)*np.minimum(1,t/.01) for _ in(0,1)],1);o[:int(pre*SR)]*=.0
    for q,g in((.11,.8),(.19,.5),(.31,.35)):o[int(q*SR),rng.integers(0,2)]+=g*6
    return o/np.sqrt((o**2).sum(0))
I1=ir(3.0,.62,3200,.025);I2=ir(3.2,.75,4200,.02);rev=lambda x,I:np.stack([fftconvolve(x[:,c],I[:,c])[:len(x)] for c in(0,1)],1)
sf=dry+hp(rev(wet,I1).T,150).T*.9;mu=mus+hp(rev(mwet,I2).T,170).T*.8;sf=np.tanh(sf*.62)*1.05
lvl=np.sqrt(np.maximum(lp((sf**2).mean(1),7),0));duck=1/(1+np.clip(lvl-.08,0,.6)*2.6);mu*=duck[:,None]
mu*=np.interp(np.arange(len(mu))/SR,[0,4.5,5.6,42,43,45.2,47,59.7],[.55,.7,1,1,.45,.55,1,.85])[:,None];x=(hp(sf.T,26).T*.72+hp(mu.T,34).T*.62)[:N]
g=np.interp(T_,[0,.35,51.262,51.28,51.772,51.776,59.735,59.75,60],[0,1,1,.0,.0,1,1,0,0]);r=np.sin(2*np.pi*3150*T_)*.010*np.interp(T_,[51.28,51.32,51.74,51.77],[0,1,.5,0],0,0);x=x*g[:,None]+r[:,None]
x*=float(sys.argv[2]) if len(sys.argv)>2 else 1.
# limitador con anticipacion de 4 ms
from scipy.ndimage import maximum_filter1d,uniform_filter1d
pk=np.abs(x).max(1);lim=.79;G=np.minimum(1,lim/np.maximum(maximum_filter1d(pk,int(.009*SR)),1e-9));rel=np.empty(N);a=np.exp(-1/(.12*SR))
from numba import njit
@njit
def suave(G,a):
    o=np.empty(len(G));s=1.
    for i in range(len(G)):
        s=G[i] if G[i]<s else a*s+(1-a)*G[i];o[i]=s
    return o
G=uniform_filter1d(suave(G,a),int(.004*SR));y=np.clip(x*G[:,None],-.88,.88);y[int(59.75*SR):]=0
print('pico',np.abs(y).max(),'reduccion max dB',20*np.log10(G.min()),'media dB',20*np.log10(np.mean(G)))
for q in range(0,60,5):s=slice(q*SR,(q+5)*SR);r_=lambda z:round(20*np.log10(np.sqrt((z[s]**2).mean())+1e-9),1);print(q,'mezcla',r_(y),'efectos',r_(sf[:N]),'musica',r_(mu[:N]*.8))
wavfile.write(sys.argv[1],SR,(y*32767).astype(np.int16))
