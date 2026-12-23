"""Sonido hecho por código. Sin voces. Golpes secos y sordos; nada de efectos de caricatura."""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000
def rng(s): return np.random.default_rng(s)
def ruido(n,s=0): return rng(s).standard_normal(int(n))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def env(n,at,de): t=np.arange(int(n))/SR; return np.clip(t/at,0,1)*np.exp(-np.maximum(t-at,0)/de)
class Pista:
    def __init__(s,dur): s.n=int(dur*SR); s.b=np.zeros((s.n+SR*3,2))
    def pon(s,x,t,g=1,pan=0):
        i=int(t*SR); 
        if i<0: x=x[-i:]; i=0
        m=min(len(x),len(s.b)-i)
        if m>0: a=(pan+1)*np.pi/4; s.b[i:i+m,0]+=x[:m]*g*np.cos(a); s.b[i:i+m,1]+=x[:m]*g*np.sin(a)
    def cuarto(s,tam=.25,mez=.10,brillo=3500):
        n=int(tam*4*SR); 
        for c in(0,1): ir=lp(ruido(n,90+c),brillo)*np.exp(-np.arange(n)/SR/tam*2.2); ir/=np.sqrt((ir**2).sum()); s.b[:,c]+=fftconvolve(s.b[:,c],ir)[:len(s.b)]*mez
        return s
def paso(peso=1,s=0):   # talón, planta y arenilla del asfalto
    r=rng(s); n=int(.26*SR); f=1/peso**.5; t=np.arange(n)/SR
    tal=lp(ruido(n,s),420*f)*env(n,.002,.020)*2.6+np.sin(2*np.pi*(98*f)*t)*env(n,.003,.022)*.28*peso
    d=int((.075+.02*r.random())*SR); pl=np.zeros(n); pl[d:]=bp(ruido(n-d,s+1),300,2300)*env(n-d,.006,.034)*1.1
    ar=bp(ruido(n,s+2),2200,7500)*env(n,.012,.055)*(ruido(n,s+3)>.9)*.9
    return (tal+pl+ar)*(.85+.3*r.random())
def raspe(d=.22,s=0): n=int(d*SR); return bp(ruido(n,s),900,5200)*np.sin(np.pi*np.arange(n)/n)**1.5*(.6+.4*lp(ruido(n,s+1),60)*8)*.5
def tela(d=.35,s=0,f=1): n=int(d*SR); m=np.abs(lp(ruido(n,s+1),14))*30; return bp(ruido(n,s),700*f,4200*f)*np.sin(np.pi*np.arange(n)/n)*np.clip(m,.1,1)*.35
def aire(d,sale=True,s=0,ronco=0):
    n=int(d*SR); x=np.arange(n)/n; e=(np.sin(np.pi*x**(.6 if sale else 1.3)))**1.4; a,b=(380,1500) if sale else (900,3400); y=bp(ruido(n,s),a,b)*e*.5
    if ronco: y+=lp(np.sign(np.sin(2*np.pi*np.cumsum(118-30*x)/SR)),700)*e*ronco*.25
    return y
def sordo(s=0,f=95,d=.055,carne=1):   # cuerpo contra cuerpo: grave corto, casi sin brillo
    n=int(.4*SR); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f*(.55+.6*np.exp(-t/.018)))/SR
    return np.sin(ph)*env(n,.0015,d)*1.1+lp(ruido(n,s),650)*env(n,.001,.016)*2.6*carne+bp(ruido(n,s+1),700,2300)*env(n,.0008,.007)*.55
def lamina(s=0):   # espalda contra la puerta: chapa que cede, vidrio que tiembla
    n=int(1.1*SR); t=np.arange(n)/SR; r=rng(s); y=lp(ruido(n,s),300)*env(n,.002,.05)*3
    for f,a,d in((64,1.,.13),(97,.8,.11),(143,.5,.09),(212,.35,.07),(318,.2,.05),(455,.10,.04)): y+=a*np.sin(2*np.pi*f*t+r.random()*6)*np.exp(-t/d)*np.clip(t/.002,0,1)
    v=bp(ruido(n,s+3),1500,4200)*np.clip(np.sin(2*np.pi*31*t),0,1)**6*np.exp(-t/.14)*.35; return y*.7+v
def ciudad(dur,s=0):
    n=int(dur*SR)+SR; o=[]
    for c in(0,1):
        b=np.cumsum(ruido(n,s+c)); b=hp(b,75); b/=b.std(); m=1+.35*lp(ruido(n,s+5),.25)/lp(ruido(n,s+5),.25).std()*.6
        o.append(lp(b,320)*.018*m+bp(ruido(n,s+9+c),250,1400)*.013*m+hp(ruido(n,s+12+c),4000)*.0012)
    x=np.stack(o,1); return x
def pito(d=.35,f=392,s=0): n=int(d*SR); t=np.arange(n)/SR; return lp(np.sign(np.sin(2*np.pi*f*t))+np.sign(np.sin(2*np.pi*f*1.26*t)),900)*np.clip(t/.02,0,1)*np.clip((d-t)/.05,0,1)*.3
def ave(s=0):
    r=rng(s); o=np.zeros(int(.9*SR)); 
    for k in range(r.integers(2,5)): n=int(.07*SR); t=np.arange(n)/SR; f=3300+900*r.random(); y=np.sin(2*np.pi*(f*t+2500*t*t*(1 if r.random()>.5 else -1)))*np.sin(np.pi*np.arange(n)/n)**2; i=int((k*.17+.03*r.random())*SR); o[i:i+n]+=y
    return o*.2
def piano(f,d=3.2,v=1,s=0):
    n=int(d*SR); t=np.arange(n)/SR; y=np.zeros(n)
    for k in range(1,10):
        fk=f*k*np.sqrt(1+.0004*k*k); y+=(np.sin(2*np.pi*fk*t)+.6*np.sin(2*np.pi*fk*1.0009*t+.4))*np.exp(-t*(.7+.42*k)*(f/262)**.4)*(.62**k)*v**(k*.12)
    y+=lp(ruido(n,s),900)*env(n,.001,.02)*.12; return y*np.clip(t/.004,0,1)*np.clip((d-t)/.3,0,1)*.5*v
