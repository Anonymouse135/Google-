import sys; sys.path.insert(0,'anim'); from engine import *
z=np.load('out/sim.npz'); X=z['X'];T=z['T']; H=240; k0=int(.25*H)
for f,n in enumerate('BV'):
    P=X[f]; pl=z['p'+n]; Q=z['P'+n]; V=np.gradient(P,axis=0)*H
    for sd,j in ((0,4),(1,8)):
        m=pl[:,sd]==1; m=np.convolve(m,np.ones(5),'same')==5; sp=np.linalg.norm(V[:,j][:,[0,2]],axis=1); w=m&(sp>.05); print(n,'pie','ID'[sd],'plantado %.0f%%'%(m.mean()*100),'desliza max %.3f m/s'%sp[m].max(),'instantes',np.unique(T[w].round(2))[:12])
    e=np.linalg.norm(P-Q,axis=-1)
    print(n,'desvio fisico max por seg',{f'{a:.1f}':round(float(e[int((a-T[0])*H):int((a+.5-T[0])*H)].max()),2) for a in np.arange(6,13,.5)})
    a=lambda i,j,k:np.degrees(np.arccos(np.clip((nrm(P[:,i]-P[:,j])*nrm(P[:,k]-P[:,j])).sum(1),-1,1)))
    print(n,'min codoI %.0f codoD %.0f rodI %.0f rodD %.0f'%(a(16,17,18)[k0:].min(),a(20,21,22)[k0:].min(),a(1,2,3)[k0:].min(),a(5,6,7)[k0:].min()))
    # rodillas al reves: la rodilla debe quedar delante de la linea cadera-tobillo
    fw=z['f'+n]; fp=qrot(aa([0,1,0],np.zeros(len(P))),fw)
    for s,(h,kn,an,to) in (('I',(1,2,3,4)),('D',(5,6,7,8))):
        lat=nrm(P[:,to]-P[:,an]); mid=P[:,h]+(P[:,an]-P[:,h])*((P[:,kn]-P[:,h])*(P[:,an]-P[:,h])).sum(1,keepdims=True)/((P[:,an]-P[:,h])**2).sum(1,keepdims=True); d=((P[:,kn]-mid)*lat).sum(1); bad=T[(d<-.03)&(T>6)]
        print(n,'rodilla',s,'invertida en',np.unique(bad.round(2))[:40])
    A=np.linalg.norm(np.gradient(V,axis=0)*H,axis=-1); print(n,'acel max pelvis %.0f cabeza %.0f'%(A[k0:-9,0].max(),A[k0:-9,14].max()), 'v max mano %.1f pie %.1f'%(np.linalg.norm(V[k0:-9][:,[18,22]],axis=-1).max(),np.linalg.norm(V[k0:-9][:,[4,8]],axis=-1).max()))
    # tirones: saltos de aceleracion fuera de golpes
    J=np.linalg.norm(np.diff(P,3,axis=0),axis=-1).max(1)*H**2; w=np.argsort(-J)[:400]; print(n,'tirones',np.unique(T[w].round(2))[:30])
