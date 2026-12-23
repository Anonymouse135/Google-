"""Mide si el movimiento es humano: picos de velocidad/aceleración/tirón por articulación, extensión de brazos, velocidad angular."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; import pelea
def rev(a,T=10.0,lim=dict(hips=14,chest=22,head=30,lhand=95,rhand=95,lfore=60,rfore=60,lleg=70,rleg=70)):
    out=[]
    for j,L in lim.items():
        p=a.X[j][:int(T*FPS)]; ac=np.linalg.norm(np.diff(p,2,axis=0),axis=1)*FPS**2; i=np.where(ac>L)[0]
        g=np.split(i,np.where(np.diff(i)>4)[0]+1) if len(i) else []
        for q in g: out.append((round(q[0]/FPS,2),j,int(ac[q].max()),L))
    return sorted(out)
if __name__=='__main__':
    for a in pelea.todo()[:4]: print(a.name); print('  ',' '.join(f'{t}:{j}={v}' for t,j,v,L in rev(a)))
