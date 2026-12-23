"""Brayan camina dos veces. Misma persona, misma ropa, mismo sitio: lo único que cambia es quién lo mira."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; import ver
from cuerpos import CUERPO
FR=lambda x,y,z:(lambda t:np.tile([x,y,z],(len(t),1)))
def solo(T,x0=-4.3,z0=1.5):
    a=Actor('brayan',CUERPO['brayan'],T); locomotion(a,'35_01',.68,1.80,.97,(x0,z0),90,6)
    # va pensando en otra cosa: mira el árbol, tamborilea con los dedos, se le escapa media sonrisa
    a.k('cpitch',[(0,1)]).k('npitch',[(0,3),(1.0,3),(1.7,-7),(2.8,-6),(3.5,3),(T,4)]).k('nroll',[(0,0),(1.7,-4),(2.8,-4),(3.5,1),(T,0)]).k('encoger',[(0,1)]).k('hombros',[(0,-1)]).k('abrir',[(0,3)])
    a.aim(1.0,2.9,lambda t:a.path+np.array([3.2,2.7,2.6]),.55,.35); a.aim(3.7,4.3,lambda t:a.path+np.array([1.2,.2,.3]),.4,.3)
    a.k('ceja',[(0,.1),(1.5,.45),(2.8,.35),(3.6,.1),(T,.2)]).k('fruncir',[(0,-.15)]).k('sonrisa',[(0,.05),(2.1,.1),(2.7,.42),(3.7,.38),(T,.2)]).k('parp',[(0,.12)]).k('resp_hz',[(0,.3)])
    tam=lambda s,ph:[(0,.35)]+[(q,.35+.28*(i%2)) for i,q in enumerate(np.arange(.6+ph,T,.17))]
    a.k('punoL',tam(1,0)).k('punoR',[(0,.35),(T,.3)]); a.solve(); return a
def mirado(T,x0=-4.0,z0=1.5):
    a=Actor('brayan',CUERPO['brayan'],T); locomotion(a,'07_04',.52,1.98,1.12,(x0,z0),90,6)
    # los ve a los 0,9 s; primero los ojos, después baja la cabeza y cierra los hombros. No acelera: acelerar es de culpables
    a.k('pitch',[(0,1),(1.3,1),(2.2,3),(T,3)]).k('cpitch',[(0,1),(1.25,1),(1.9,7),(T,8)]).k('npitch',[(0,1),(1.1,1),(1.75,11),(3.2,12),(4.2,9),(T,8)]).k('encoger',[(0,1),(1.2,1),(2.0,12),(T,12)]).k('hombros',[(0,-1),(1.2,0),(1.6,7),(3.5,5),(T,5)])
    a.aim(.85,1.5,lambda t:FR(-.4,1.6,-1.6)(t),.6,.2); a.aim(3.05,3.42,lambda t:FR(-.4,1.6,-1.6)(t),.35,.16)
    a.k('ojoy',[(0,0),(1.5,0),(1.75,-10),(3.0,-10),(3.15,0),(3.4,0),(3.6,-9),(T,-9)])
    a.k('ceja',[(0,.1),(.95,.1),(1.15,.6),(2.0,.35),(T,.3)]).k('fruncir',[(0,-.1),(1.2,-.3),(T,-.35)]).k('sonrisa',[(0,.12),(1.0,.12),(1.6,-.15),(3.0,-.2),(3.2,.22),(3.6,.18),(4.0,-.25),(T,-.25)]).k('parp',[(0,.12),(1.6,.26),(T,.26)])
    a.k('resp_hz',[(0,.3),(1.5,.45)]).k('resp_amp',[(0,1),(1.5,.6),(T,.7)]).k('temblor',[(0,0),(1.5,.35),(T,.35)])
    # las manos salen a la vista, abiertas: su gesto
    c=lambda s:(lambda t:a.X['chest']+mv(a.G['chest'],np.stack([s*(.155+.004*np.sin(5*t)),-.175+.010*np.sin(8.4*t+s),.255+.008*np.sin(8.4*t)],1)))
    a.hand('l',1.35,2.05,T+1,T+2,c(1),rot=lambda t:a.G['chest']@handrot('l',(-.25,-.10,1),(-.55,-.83,0)),pole=(.6,-1,-.5)); a.hand('r',1.45,2.2,T+1,T+2,c(-1),rot=lambda t:a.G['chest']@handrot('r',(.25,-.10,1),(.55,-.83,0)),pole=(-.6,-1,-.5))
    a.k('punoL',[(0,.4),(1.4,.4),(1.9,.10),(T,.14)]).k('punoR',[(0,.4),(1.5,.4),(2.05,.10),(T,.14)]); a.solve(); return a
def grupo(T,b):
    """Martín, Samuel y Tomás contra el murete. No hacen nada malo. Sólo miran."""
    hb=lambda t:b.X['head']+[0,.08,0]; R=[]
    def uno(n,x,z,yaw,clip,c0,feetd):
        a=Actor(n,CUERPO[n],T); base_at(a,[(0,clip,c0,c0+6)]); s,c=np.sin(np.radians(yaw)),np.cos(np.radians(yaw)); w=.115; a.feet((x+c*w,z-s*w,yaw+feetd[0]),(x-c*w,z+s*w,yaw-feetd[1]),[]); a.k('yaw',[(0,yaw)]); return a
    m=uno('martin',-.75,-1.75,20,'77_02',.5,(10,22)); s=uno('samuel',.25,-1.70,-38,'82_08',4,(12,16)); t=uno('tomas',-1.75,-1.95,42,'77_02',2.5,(6,14))
    hm=lambda q:(lambda t:q.X['head']+[0,.08,0])
    m._pre=1; m.aim(-1,.55,lambda t:FR(.25,1.5,-1.7)(t),.7); m.aim(.8,T+1,hb,.75,.35); m.k('cpitch',[(0,-2)]).k('npitch',[(0,-3),(1.5,-6),(T,-5)]).k('ceja',[(0,.1),(1.3,.25),(3,.05)]).k('sonrisa',[(0,.35),(.9,.3),(1.6,.05),(T,0)]).k('parp',[(0,.2),(1.4,.3)]).k('boca',habla('Ahí va el becado',0.1,.75)); m.k('punoL',[(0,.4)]).k('punoR',[(0,.4)])
    m.hand('l',-2,-1,T+1,T+2,lambda t:m.X['chest']+mv(m.G['chest'],np.array([-.09,-.05,.150])),rot=lambda t:m.G['chest']@handrot('l',(-1,.05,.05),(0,0,-1)),pole=(1,-.7,.3)); m.hand('r',-2,-1,T+1,T+2,lambda t:m.X['chest']+mv(m.G['chest'],np.array([.09,-.08,.195])),rot=lambda t:m.G['chest']@handrot('r',(1,.05,.05),(0,0,-1)),pole=(-1,-.7,.3)); m.solve()
    s.aim(-1,1.0,hm(m),.75); s.aim(1.25,2.3,hb,.8,.3); s.aim(2.4,2.95,hm(m),.7,.25); s.aim(3.1,T+1,hb,.8,.3); s.k('sonrisa',[(0,.35),(.5,.6),(1.3,.3),(2.5,.6),(3.2,.4)]).k('ceja',[(0,.3)]).k('boca',[(0,0),(.7,0),(.85,.3),(1.3,0),(2.4,0),(2.6,.28),(3.0,0),(T,0)]).k('cpitch',[(0,3)]).k('peso',[(0,.3),(1.5,.3),(2.4,-.3),(T,-.3)]); s.solve()
    t.aim(-1,1.7,lambda u:t.X['chest']+mv(t.G['chest'],np.array([0,0,.36])) if hasattr(t,'X') and 'chest' in t.X else FR(-1.5,1.1,-1.5)(u),.6); t.aim(2.0,T+1,hb,.75,.35); t.k('npitch',[(0,8),(1.8,8),(2.4,0),(T,0)]).k('ceja',[(0,.1),(2.2,.35)]).k('punoR',[(0,.55)])
    ph=lambda u:t.X['chest']+mv(t.G['chest'],np.stack([-.06+0*u,np.interp(u,[0,2.2,3.0,T],[-.02,-.02,.13,.15]),.31+0*u],1)); t.hand('r',-2,-1,T+1,T+2,ph,rot=lambda u:t.G['chest']@handrot('r',(.30,.85,.4),(.75,0,.45)),pole=(-1,-1,0)); t.solve(); return [m,s,t]
def pasos(a):
    """eventos de pisada desde el contacto real del pie"""
    for q in 'lr':
        c=np.asarray(a.contact[q])>.5; i=np.where(c[1:]&~c[:-1])[0]+1; a.events+=[(round(k/FPS,3),'paso',q,float(a.X[q+'foot'][k,0]),float(a.X[q+'foot'][k,2]),.6) for k in i]
if __name__=='__main__':
    A=solo(5); B=mirado(5); print('vel',A.speed,B.speed); print(ver.desliz(A)); print(ver.desliz(B))
