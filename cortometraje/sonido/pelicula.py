"""Sonido de los 6:00. Todo sale del movimiento: pasos de los apoyos, tela de la velocidad de las manos, aire de la fase de respiración, objetos de cuándo se posan.
python3 pelicula.py escena...  -> build/son_<escena>.npy     python3 pelicula.py mezcla -> build/pelicula.wav"""
import sys,os,json; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,H+'/../anim']
from foley import *; from scipy.io import wavfile; from scipy.signal import find_peaks
B=H+'/../build/'; ORDEN='c1 c2 c3 c4 c5 c6 c7 c8 c9a c9b c10 c11 c12 pelea10 c13b c14 c15a c15b'.split()
PESO=dict(brayan=1.7,brayan_n=1.7,brayan_h=1.,brayan_h2=1.,brayan_p=1.,martin=1.1,samuel=.85,tomas=.8,luciana=.6,sofi=.35,marleny=.7,celadora=.8,wilmer=1.1)
PISO=dict(casa='baldosa',cuarto='baldosa',salon='baldosa',oficina='baldosa',cafeteria='baldosa',entrada='cemento',cancha='cemento',anden='cemento',parqueadero='asfalto',bus='bus')
def tono(f,d,s=0): t=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*f*t+s)
def cl(x,a,b): return np.clip(x,a,b)
def pisada(piso,p,s,desc=False):
    if piso=='asfalto': return paso(p,s)
    n=int(.26*SR); t=np.arange(n)/SR; r=rng(s); f=1/p**.5; d=int((.07+.02*r.random())*SR)
    if desc: return (lp(ruido(n,s),260*f)*env(n,.004,.030)*3.2+bp(ruido(n,s+1),500,1600)*env(n,.006,.022)*.35)*(.8+.3*r.random())
    tal=lp(ruido(n,s),(700 if piso!='bus' else 380)*f)*env(n,.0015,.014)*2.4+np.sin(2*np.pi*(130 if piso!='bus' else 74)*f*t)*env(n,.002,.026 if piso!='bus' else .05)*(.3 if piso!='bus' else .6)*p
    pl=np.zeros(n); pl[d:]=bp(ruido(n-d,s+1),500,3200)*env(n-d,.004,.022)*.8; return (tal+pl+(bp(ruido(n,s+2),2500,7000)*env(n,.01,.04)*.25 if piso=='cemento' else 0))*(.85+.3*r.random())
def zumba(d,f=120,g=.006): return sum(tono(f*k,d,k)*a for k,a in((1,1),(2,.5),(3,.25),(5,.12)))*g
def motor(d,s=0):
    n=int(d*SR); t=np.arange(n)/SR; rpm=31+4*np.sin(2*np.pi*.07*t+1)+2*np.sin(2*np.pi*.19*t); ph=2*np.pi*np.cumsum(rpm)/SR; y=sum(np.sin(ph*k+k)*a for k,a in((1,.8),(2,1),(3,.55),(4,.35),(6,.15)))*.030
    c=ruido(n,s); y=y+lp(c,210)*.12+bp(ruido(n,s+1),300,1300)*.010; r=np.zeros(n); g=rng(s)
    for k in range(int(d*2.2)): i=int(g.random()*(n-SR//4)); m=int(.12*SR); r[i:i+m]+=bp(ruido(m,k+s),900,3600)*env(m,.002,.018)*(.05+.10*g.random())
    return y+r
def lluvia(d,s=0):
    n=int(d*SR); m=1+.18*np.sin(2*np.pi*.11*np.arange(n)/SR); y=(bp(ruido(n,s),700,6500)*.020+lp(ruido(n,s+1),420)*.030)*m; g=rng(s+2)
    for k in range(int(d*16)): i=int(g.random()*(n-SR//10)); q=int(.05*SR); f=900+2600*g.random(); y[i:i+q]+=np.sin(2*np.pi*f*np.arange(q)/SR)*env(q,.0008,.006)*(.010+.035*g.random()**3)
    return y
def murmullo(d,s=0,g=1):   # gente lejos: sílabas sin palabras, muchas bocas a la vez
    n=int(d*SR); y=np.zeros(n); r=rng(s)
    for k in range(9):
        f0=105+130*r.random(); m=np.clip(lp(ruido(n,s+k*3),4.2),0,None); m/=m.max()+1e-9; j=1+.05*lp(ruido(n,s+k*3+1),3)/.02*.02; x=np.sign(np.sin(2*np.pi*np.cumsum(f0*j)/SR+k)); a=380+350*r.random(); y+=(bp(x,a,a*1.5)+.5*bp(x,a*2.6,a*3.4))*m**1.4
    return lp(y,1900)*.016*g
def vidrio(s=0,f=2100): n=int(.35*SR); t=np.arange(n)/SR; r=rng(s); return sum(np.sin(2*np.pi*f*(1+k*.62+.03*r.random())*t)*np.exp(-t/(.05/(k+1)**.6)) for k in range(4))*.12
def metal(s=0,f=420,d=.5): n=int(d*SR); t=np.arange(n)/SR; r=rng(s); return (sum(np.sin(2*np.pi*f*q*t+r.random()*6)*np.exp(-t/(d*.35/q**.7))/q**.6 for q in(1,2.31,3.9,5.7,8.1))*.25+lp(ruido(n,s),900)*env(n,.001,.012)*1.2)
def madera(s=0,f=170): n=int(.25*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t)*env(n,.001,.03)*.7+bp(ruido(n,s),250,1800)*env(n,.0008,.012)*1.6
def cierre(d=.6,s=0): n=int(d*SR); t=np.arange(n)/SR; f=np.cumsum(70+90*np.sin(np.pi*t/d))/SR; return bp(ruido(n,s),1500,7000)*np.clip(np.sin(2*np.pi*f),0,1)**3*np.sin(np.pi*t/d)**.6*.5
def papel(d=.35,s=0): n=int(d*SR); return bp(ruido(n,s),1800,8500)*(np.abs(lp(ruido(n,s+1),45))>.055)*np.sin(np.pi*np.arange(n)/n)*.22
def agua(d,s=0): n=int(d*SR); t=np.arange(n)/SR; f=np.linspace(420,900,n)*(1+.06*lp(ruido(n,s),12)*8); return (bp(ruido(n,s+1),700,3400)*.10+np.sin(2*np.pi*np.cumsum(f)/SR)*np.abs(lp(ruido(n,s+2),22))*.25)*cl(t/.2,0,1)*cl((d-t)/.25,0,1)
def risa(d,f=4.6,s=0):   # aire por la nariz a golpecitos, sin voz
    n=int(d*SR); t=np.arange(n)/SR; r=rng(s); f0=150+110*r.random(); x=np.sign(np.sin(2*np.pi*np.cumsum(f0*(1-.18*t/d))/SR)); e=np.clip(np.sin(2*np.pi*f*t),0,1)**2*np.exp(-t/(d*.55)); return (bp(ruido(n,s),600,2600)*.35+bp(x,480,1500)*.13)*e
def vibra(d=.9): n=int(d*SR); t=np.arange(n)/SR; return (lp(np.sign(np.sin(2*np.pi*158*t)),700)*.22+bp(ruido(n,3),900,2600)*np.clip(np.sin(2*np.pi*158*t),0,1)*.10)*cl(t/.01,0,1)*cl((d-t)/.02,0,1)
def tonada(s=0):   # timbre de celular corriente, dentro de un carro cerrado
    y=np.zeros(int(1.5*SR))
    for i,f in enumerate((1318,1568,1318,1046,1318,1568)): n=int(.20*SR); t=np.arange(n)/SR; q=int(i*.20*SR); y[q:q+n]+=(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.2*np.sin(6*np.pi*f*t))*cl(t/.004,0,1)*np.exp(-t/.13)
    return lp(y,1700)*.32
def cuerda(f,d,v=1,s=0):   # cuatro arcos apenas desafinados
    n=int(d*SR); t=np.arange(n)/SR; y=np.zeros(n)
    for k in range(4): vb=1+.0022*np.sin(2*np.pi*(4.7+.3*k)*t+k); ph=np.cumsum(f*(1+(k-1.5)*.0016)*vb)/SR; y+=2*(ph%1)-1
    return lp(hp(y,f*.7),min(1500,f*4.2))*.05*v*cl(t/(d*.35),0,1)**1.3*cl((d-t)/(d*.35),0,1)**1.2
AMB=dict(casa_noche=('ciudad.12','zumba'),casa_dia=('ciudad.35','aves','zumba'),bus_noche=('motor',),bus_dia=('motor','ciudad.4'),bus_tarde=('motor','ciudad.35'),cuarto_noche=('lluvia','ciudad.12'),cuarto_dia=('ciudad.35','aves'),salon=('zumba','murmullo.10','ciudad.2'),oficina=('zumba','murmullo.13','reloj'),entrada_vieja=('ciudad.9','murmullo.42','aves'),entrada_nueva=('ciudad.7','murmullo.42','aves'),cafeteria=('murmullo1.','loza','zumba'),cancha=('ciudad.8','murmullo.45','balon','aves'),parqueadero=('ciudad1.','aves1'),anden=('ciudad.9','aves','carros'))
def ambiente(p,st,d,s):
    for q in AMB[st]:
        n=''.join(c for c in q if c.isalpha()); g=float(q[len(n):] or 1); L=d+1.5
        if n=='ciudad': c=ciudad(L,s)[:len(p.b)]*g; p.b[:len(c)]+=c
        elif n=='zumba': p.pon(zumba(L,120,.004),0)
        elif n=='motor': p.pon(motor(L,s),0,.75,-.25); p.pon(motor(L,s),0,.75,.25)
        elif n=='lluvia': p.pon(lluvia(L,s),0,1.1,-.6); p.pon(lluvia(L,s+50),0,1.1,.6)
        elif n=='murmullo': p.pon(murmullo(L,s,g),0,1,-.7); p.pon(murmullo(L,s+70,g),0,1,.7)
        elif n=='aves': [p.pon(ave(s+k),t,.035,(-1)**k*.6) for k,t in enumerate(np.arange(1.1,d,4.7 if g==1 else 9))]
        elif n=='reloj': [p.pon(vidrio(k%2,3100)*.35,t,.10,.5) for k,t in enumerate(np.arange(.4,d,1.))]
        elif n=='loza': r=rng(s); [p.pon(vidrio(k,1500+1500*r.random()),d*r.random(),.05+.06*r.random(),r.random()*1.6-.8) for k in range(int(d*.9))]
        elif n=='balon': [p.pon(sordo(k,120,.05,.5)+0,t,.07,-.7) for k,t in enumerate(np.concatenate([a+np.cumsum(.52*.86**np.arange(6)) for a in(1.,8.2,15.4)])) if t<d]
        elif n=='carros': [p.pon(lp(ruido(int(4*SR),k),500)*np.sin(np.pi*np.arange(int(4*SR))/(4*SR))**3,t,.16,.5-k) for k,t in enumerate((.5,6.8)) if t<d]
def escena(e):
    import escena as Q, importlib; from motor import FPS
    J=json.load(open(B+e+'.json')); d=J['dur']; ev=json.load(open(B+e+'_eventos.json')); st=J.get('set') or 'parqueadero'; p=Pista(d); s=ORDEN.index(e)*13+5
    if e=='pelea10': import etapa1; q=etapa1.pelea(10.); p.b[:]=q.b[:len(p.b)]; return guarda(e,p,d)
    G=[]; viejo=Q.Escena.exportar; Q.Escena.exportar=lambda E:G.append(E) or E; import hacer; hacer.R[e](); E=G[-1]; Q.Escena.exportar=viejo
    ambiente(p,st,d,s); piso=PISO[st.split('_')[0]]; f=Pista(d)
    # cámara de cada instante: distancia y paneo de lo que suena
    pl=J['planos']
    def oye(t,x):
        q=[q for q in pl if q['t0']<=t+1e-6][-1]; c=q['cam'][min(len(q['cam'])-1,max(0,int(t*FPS)))]; v=np.asarray(x)-c[:3]; D=max(.8,np.linalg.norm(v)); der=np.array([-np.cos(c[3]),0,np.sin(c[3])]); return min(1.15,(2.6/D)**.8),cl(v@der/D*1.3,-.8,.8)
    for a in E.A:
        w=PESO.get(a.name,.8); tv=getattr(a,'tvis',[-9,999]); desc=e=='c7' and a.name.startswith('brayan') or a.name=='brayan_n'
        for k,x in enumerate(a.events):
            t=x[0]
            if 0<=t<d and tv[0]<=t<=tv[1]: g,pn=oye(t,[x[3],0,x[4]]); f.pon(pisada(piso,w,s+k*7,desc),t-.01,.30*g*(.35+.65*x[5])*w**.5,pn)
        for q in'lr':   # tela: cada vez que la mano acelera respecto al pecho
            v=np.linalg.norm(np.gradient(a.X[q+'hand']-a.X['chest'],axis=0),axis=1)*FPS; v=np.convolve(v,np.ones(5)/5,'same'); pk,_=find_peaks(v,height=.75,distance=int(.28*FPS))
            for i in pk:
                t=i/FPS
                if t<d and tv[0]<=t<=tv[1]: g,pn=oye(t,a.X[q+'hand'][i]); f.pon(tela(.24+.10*min(v[i],2),s+int(i),.9),t-.14,.075*g*min(v[i],3.5),pn)
        am=a.v('resp_amp',1.); hz=a.v('resp_hz',.28); ph=np.cumsum(hz)/FPS*2*np.pi+a.v('resp_fase',0)[0]; c=np.sin(ph); z=np.flatnonzero(np.diff(np.sign(np.diff(c)))); ult=0   # valles y crestas: aire que entra y que sale
        for i,j in zip(z[:-1],z[1:]):
            t,dd=i/FPS,(j-i)/FPS; A_=am[(i+j)//2]
            if A_<1.35 or t>d or not tv[0]<=t<=tv[1] or dd<.15: continue
            g,pn=oye(t,a.X['head'][i]); sale=c[j]<c[i]; ro=.05*(A_>2.6) if sale else 0; f.pon(aire(min(dd*.9,1.5),bool(sale),s+int(i),ro),t,.085*(A_-1.)*g**1.3,pn*.7)
    FX(f,e,ev['son'],d,s); m=dict(baldosa=(.32,.16),bus=(.12,.10),cemento=(.22,.08),asfalto=(.16,.07))[piso]; m=(.5,.20) if st in('cafeteria','salon') else m; f.cuarto(*m); p.b+=f.b; musica(p,e,d); guarda(e,p,d)
def FX(p,e,son,d,s):
    S=dict(golpe=lambda g:(sordo(s,104,.045,1.1),g),carro=lambda g:(lamina(s),g*.9),caida=lambda g:(sordo(s+3,72,.08,1.2)+0,g),golpe_madera=lambda g:(madera(s,150)*1.3,g),quejido=lambda g:(aire(.35,True,s,.5),g*.6),sarten=lambda g:(metal(s,520,.7),g*.6),maleta=lambda g:(sordo(s,85,.05,1.2)*.8,g*.8),tela=lambda g:(tela(.4,s),g),timbre=lambda g:(tonada(),g*.62))
    for t,n,g in son: y,g=S[n](g); p.pon(y,t-.008,g,.35 if n=='timbre' else 0); n=='timbre' and p.pon(vibra(.9)*.25,t+.1,g,.35); n=='golpe' and p.pon(aire(.2,True,s+int(t*9),.5),t+.04,.24,.1)
    def x(t,y,g=.2,pan=0): p.pon(y,t,g,pan)
    if e=='c1': x(0,agua(3.6,1),.24,.15); x(8.6,agua(5.4,2),.34,.05); x(14.45,metal(4,900,.25),.10,.2); x(15.15,papel(.5,3),.20,.3); x(16.35,cierre(.4,4),.20,.35); x(16.8,tela(.5,9),.3,.3); [x(t,tela(.3,20+i),.18,-.05) for i,t in enumerate((1.2,3.1,5.6,6.4,7.2))]
    if e in('c2','c9a','c15b'):
        t0=dict(c2=5.75,c9a=3.75,c15b=3.0)[e]; x(t0,tela(.7,5),.28,.2); x(t0+.78,sordo(6,95,.04,.8),.13,.2)
        if e=='c2': [x(t,metal(8+i,260,.3),.05,0) for i,t in enumerate((7.45,9.2))]
    if e=='c3': x(11.5,cierre(.75,1),.30); x(13.,tela(.4,3),.2); [x(t,metal(k,310,.5),.035,.5) for k,t in enumerate((1.4,17.2))]
    if e=='c4': x(.6,papel(.3,1),.10,.5); x(1.9,tela(.4,2),.18,-.1); x(6.9,metal(3,240,.22),.05,.4); x(8.8,madera(5,230),.05,.2); x(10.5,metal(6,250,.2),.04,-.5)
    if e=='c5': x(.5,cierre(.6,1),.26,-.3); x(2.15,madera(2,210),.16,-.2); x(4.7,madera(3,420),.07); x(8.7,papel(.35,4),.17,.1); x(10.75,papel(.4,5),.15,.2); x(7.75,tela(.4,6),.2,-.2); x(10.0,tela(.4,7),.2,-.2)
    if e=='c6': [x(t,vibra(.35),.055,0) for t in(1.0,3.2,4.1,6.3,7.4,8.2)]; x(10.75,madera(1,600),.05); x(17.03,madera(4,900),.16,.2)
    if e=='c7': x(4.45,metal(2,130,.6),.09,-.2); x(9.6,metal(5,115,.7),.12,-.1); x(5.55,vidrio(1,2600),.03); x(7.9,vidrio(2,2400),.03)
    if e=='c9b': x(.4,cierre(.7,1),.26,.1); [x(t,tela(.35,10+i),.20,.1) for i,t in enumerate((1.6,2.7,3.6,8.5,9.6))]; x(7.35,cierre(.5,2),.22,-.2); x(9.4,vidrio(4,3000),.03,.1)
    if e=='c10':
        for i in range(5): x(4.35+.10*i,risa(2.6,4.2+.35*i,40+i),.33,-.5+.22*i); x(10.65+.10*i,risa(2.7,4.0+.37*i,50+i),.38,-.6+.22*i)
        x(18.0,metal(3,200,.3),.05); x(19.72,madera(6,190)+metal(7,640,.2)[:int(.25*SR)]*.3 if len(metal(7,640,.2))>=int(.25*SR) else madera(6,190),.26,-.15); x(20.45,madera(8,120),.12,-.2); x(20.75,vidrio(9,1900),.07,.1)
    if e=='c11': n=int(.5*SR); t=np.arange(n)/SR; x(.2,bp(ruido(int(1.1*SR),4),1200,6000)*env(int(1.1*SR),.02,.25),.08,.5); x(12.2,(np.sin(2*np.pi*(2300*t))*np.clip(np.sin(2*np.pi*34*t),-.2,1))*cl(t/.02,0,1)*cl((.5-t)/.04,0,1),.020,-.7)
    if e=='c13b': [x(t,raspe(.18+.08*rng(i).random(),30+i),.11+.08*rng(i).random(),-.05) for i,t in enumerate((.72,2.3,2.62,3.06,3.3,5.1,5.55,6.0,6.5,6.9,7.35,7.8,8.3,8.75,9.3,9.8,10.2,10.7,15.9,16.2,16.75,17.05,17.3,18.6,19.4))]; [x(t,tela(.35,60+i,1.2),.30,0) for i,t in enumerate((.5,3.0,4.9,5.1,6.2,7.3,8.05,8.85,10.0,11.4,16.2,16.68,17.2,19.3))]; x(3.05,aire(.4,True,71,.7),.30,.2); x(17.4,aire(.35,True,72,.7),.26,-.2)
    if e=='c14': x(33.4,tela(.35,3),.2,-.1); x(24.8,raspe(.3,5),.14,.2); x(25.6,tela(.5,6),.22,.2)
    if e=='c15a': x(.3,papel(.4,1),.10); x(2.62,papel(.3,2),.13,-.1); x(3.0,papel(.25,3),.08,-.1); [x(t,papel(.09,20+i),.05,.15) for i,t in enumerate((6.95,7.3,7.65,8.0))]; x(8.6,risa(1.9,4.4,91),.26,.2); x(8.9,risa(1.3,4.0,92),.16,-.2)
def musica(p,e,d):   # muy poca. Ni en el despertar ni en la pelea.
    N=lambda n:440*2**((n-69)/12)
    def pi(L): [p.pon(piano(N(n),3.6,.55,int(t*10)+n),t,v,.12*np.sin(t*2)) for t,n,v in L]
    def cu(L): [(p.pon(cuerda(N(n),dd,1,n),t,v,-.25),p.pon(cuerda(N(n)*1.001,dd,1,n+1),t,v,.25)) for t,dd,n,v in L]
    if e=='c2': pi([(8.4,57,.20),(9.9,64,.17),(11.5,60,.18),(13.1,67,.13),(14.9,57,.16)]); cu([(9.0,8.6,45,.35),(10.,7.6,52,.26)])
    if e=='c6': pi([(10.6,57,.16),(12.3,64,.13),(13.9,63,.13),(15.7,57,.14)]); cu([(9.0,8.8,45,.33),(11.2,6.6,51,.20)])
    if e=='c8': pi([(14.4,60,.17),(15.7,64,.15),(17.0,67,.15),(18.5,65,.14),(20.3,64,.13)]); cu([(13.8,8.4,48,.34),(14.8,7.4,55,.26)])
    if e=='c10': pi([(18.5,57,.15),(19.8,64,.14),(21.2,65,.14),(22.7,64,.15),(24.3,60,.14)]); cu([(18.8,7.4,53,.28)])
    if e=='c14': cu([(28.6,7.6,45,.30),(30.6,5.6,52,.22)])
    if e=='c15a': pi([(5.8,60,.16),(7.2,64,.14),(8.9,67,.16),(10.4,69,.15),(11.8,67,.15)]); cu([(6.4,7.4,48,.30),(8.2,5.6,55,.24)])
    if e=='c15b': pi([(1.0,65,.13),(2.8,64,.13),(4.8,60,.13),(6.6,57,.13),(9.35,60,.19),(10.5,64,.17),(11.6,67,.18),(12.8,72,.19)]); cu([(.2,5.4,53,.28),(5.2,5.0,45,.30),(9.1,5.6,48,.42),(9.6,5.1,55,.34),(10.4,4.3,64,.24)])
def guarda(e,p,d): np.save(B+f'son_{e}.npy',p.b.astype('f4')); x=p.b[:p.n]; print(e,d,'s rms',round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1),'dB pico',round(float(np.abs(x).max()),2),flush=True)
def mezcla():
    T=0; D={e:json.load(open(B+e+'.json'))['dur'] for e in ORDEN}; tot=sum(D.values()); y=np.zeros((int(tot*SR)+4*SR,2))
    for e in ORDEN:   # el ambiente de una escena se asoma a la otra: corte de cine, no de radio
        x=np.load(B+f'son_{e}.npy').astype(float); n=int(D[e]*SR); r=20*np.log10(np.sqrt((x[:n]**2).mean())+1e-9); x*=10**(cl(({'c6':-32,'c7':-34,'c5':-33,'c1':-32}.get(e,-30.5)-r)*.85,-4,10)/20) if e not in('pelea10','c13b') else 1.; x=np.tanh(x*1.2)/1.2; c=int(.10*SR); co=int((.9 if e!='c15b' else .5)*SR); x=x[:n+co].copy(); x[:c]*=np.linspace(0,1,c)[:,None]; q=len(x)-n
        if e=='c15b': i=int(14.2*SR); x[i:]*=np.exp(-np.arange(len(x)-i)/SR/.22)[:,None]
        elif e in('c12','pelea10','c13b'): x=x[:n+c]; x[n:]*=np.linspace(1,0,c)[:,None]
        else: x[n:]*=(np.linspace(1,0,q)**2)[:,None]
        i=int(T*SR); y[i:i+len(x)]+=x; T+=D[e]
    y=y[:int(tot*SR)]; y=np.stack([hp(y[:,c],38) for c in(0,1)],1); y=np.tanh(y*1.7); y=y/np.abs(y).max()*.86; f=int(.3*SR); y[:f]*=np.linspace(0,1,f)[:,None]; wavfile.write(B+'pelicula.wav',SR,(y*32767).astype(np.int16)); print('total',len(y)/SR,'s')
    T=0
    for e in ORDEN: a=y[int(T*SR):int((T+D[e])*SR)]; T+=D[e]; print(e,'rms',round(20*np.log10(np.sqrt((a**2).mean())+1e-9),1),'pico',round(20*np.log10(np.abs(a).max()+1e-9),1))
if __name__=='__main__':
    for e in sys.argv[1:]: mezcla() if e=='mezcla' else escena(e)
