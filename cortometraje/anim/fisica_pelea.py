"""Comprueba el tramo 10-40 s de la pelea: contacto de golpes, tiempos, pies que se deslizan, cuerpos que se atraviesan."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import numpy as np, escena, acto3
from motor import FPS
_E=[]; escena.Escena.exportar=lambda E:_E.append(E); acto3.c13b(); E=_E[0]; m,b,s,t=[E.GO[k] for k in 'mbst']; ix=lambda t:int(round(t*FPS))
def loc(a,j,p,i): return a.G[j][i].T@(p-a.X[j][i])
def pega(n,a,q,v,j,t):   # puño contra superficie: posición de los nudillos respecto al hueso
    r=[(i,loc(v,j,a.X[q+'hand'][i]+a.G[q+'hand'][i]@np.array([(.07 if q=='l' else -.07),-.01,0]),i)) for i in range(ix(t)-5,ix(t)+6)]; d=[np.hypot(x[0],x[2]) for _,x in r]; k=int(np.argmin(d)); V=np.linalg.norm(np.diff(a.X[q+'hand'],axis=0),axis=1)*FPS; print(f"{n}: mínimo {d[k]:.3f} m del eje en {r[k][0]/FPS:.2f}s (alto {r[k][1][1]:+.2f}), vel. máx {V[ix(t)-12:ix(t)+2].max():.1f} m/s, al final {V[ix(t)+4:ix(t)+8].mean():.1f}")
pega('estómago',b,'r',m,'chest',.66); pega('costilla 1',b,'r',m,'chest',7.42); pega('brazo',m,'r',b,'chest',8.16); pega('costilla 2',b,'r',m,'chest',8.92); pega('ÚNICO golpe',m,'r',b,'head',16.72); pega('puño que falla',b,'r',m,'head',16.35)
h=b.X['hips'][:,1]; i0=ix(16.80); i1=next(i for i in range(i0,ix(18.5)) if h[i]<h[ix(18.5)]+.03); print('caída de Martín',round((i1-i0)/FPS,2),'s; vel máx',round(-np.diff(h[i0:i1+4]).min()*FPS,1),'m/s; cadera',h[ix(18.5)].round(2))
h=s.X['hips'][:,1]; print('Samuel resbala: cadera',h[ix(3.3)].round(2),'->',h[ix(4.6)].round(2))
for a in(m,b,s,t):
    peor=0; 
    for q in'lr':
        p=a.X[q+'foot']; pis=p[:,1]<np.percentile(p[:,1],20)+.006; v=np.r_[0,np.linalg.norm(np.diff(p[:,[0,2]],axis=0),axis=1)*FPS]; st=pis&(np.r_[0,np.abs(np.diff(p[:,1]))*FPS]<.03); peor=max(peor,np.percentile(v[st],98)); 
    print(a.name,'pie apoyado, desliz p98',round(float(peor),3),'m/s; punto más bajo',round(float(min(a.X[j][:,1].min() for j in('lhand','rhand','hips','head','lfoot','rfoot','lleg','rleg'))),3))
for n,a,c in(('Brayan-Martín',m,b),('Brayan-Samuel',m,s)):
    d=np.linalg.norm((a.X['chest']-c.X['chest'])[:,[0,2]],axis=1); print(n,'distancia mínima de pechos',d.min().round(2),'en',round(d.argmin()/FPS,2))
