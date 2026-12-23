"""Control de movimiento de todos los actores: resbalón de pies, quietud, tirones, codos y rodillas, y lo que se hunde en el piso."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import numpy as np, escena, hacer
from motor import FPS
for e in sys.argv[1:] or hacer.R:
    G=[]; escena.Escena.exportar=lambda E:G.append(E) or E; hacer.R[e](); E=G[-1]
    for a in E.A:
        n=int(E.T*FPS); tv=getattr(a,'tvis',[0,E.T]); s=slice(max(0,int(tv[0]*FPS)),min(n,int(tv[1]*FPS))); al=[]
        for q in'lr':
            p=a.X[q+'foot'][s]; ap=a.contact[q][s]>.5; v=np.r_[0,np.linalg.norm(np.diff(p[:,[0,2]],axis=0),axis=1)*FPS]; ap&=np.r_[0,np.abs(np.diff(p[:,1]))*FPS]<.03
            if ap.any() and np.percentile(v[ap],97)>.06 and a.plan is not None: al.append(f'pie {q} resbala {np.percentile(v[ap],97):.2f} m/s en {(s.start+np.flatnonzero(ap)[v[ap].argmax()])/FPS:.1f}s')
        for j,l in(('lhand',9),('rhand',9),('head',4.5),('chest',4)):
            x=a.X[j][s]; v=np.linalg.norm(np.diff(x,axis=0),axis=1)*FPS; ac=np.linalg.norm(np.diff(x,2,axis=0),axis=1)*FPS**2; i=ac.argmax()
            if v.max()>l: al.append(f'{j} {v.max():.1f} m/s en {(s.start+v.argmax())/FPS:.1f}s')
            if ac[i]>{'head':75,'chest':60}.get(j,230): al.append(f'{j} tirón {ac[i]:.0f} m/s² en {(s.start+i)/FPS:.2f}s')
        w=np.linalg.norm(np.diff(a.X['head'][s],axis=0),axis=1)*FPS; m=np.convolve(w,np.ones(FPS)/FPS,'valid'); 
        if m.min()<.0035: al.append(f'casi congelado {m.min()*1000:.1f} mm/s en {(s.start+m.argmin())/FPS:.1f}s')
        y=min(a.X[j][s][:,1].min() for j in('lhand','rhand','hips')); 
        if y<-.03: al.append(f'bajo el piso {y:.2f}')
        for q in'lr':
            L=np.linalg.norm(a.X[q+'hand']-a.X[q+'arm'],axis=1)[s]; T=(np.linalg.norm(a.X[q+'fore']-a.X[q+'arm'],axis=1)+np.linalg.norm(a.X[q+'hand']-a.X[q+'fore'],axis=1))[s]; r=(L/T>.985).mean()
            if r>.10: al.append(f'brazo {q} estirado {r*100:.0f}% del tiempo')
        print(e,a.name,'OK' if not al else ' | '.join(al))
