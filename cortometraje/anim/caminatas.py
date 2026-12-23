"""Brayan camina dos veces. Misma persona, misma ropa, mismo sitio: lo único que cambia es quién lo mira."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; import ver
from cuerpos import CUERPO
FR=lambda x,y,z:(lambda t:np.tile([x,y,z],(len(t),1)))
def manos_a_la_vista(a,T,x,z,t0,t1,s0=99,s1=100):
    c=lambda s:(lambda t:a.X['chest']+mv(a.G['chest'],np.stack([s*(x+.004*np.sin(5*t)),-.175+.010*np.sin(8.4*t+s),z+.008*np.sin(8.4*t)],1)))
    for q,s,d in(('l',1,0),('r',-1,.1)): a.hand(q,t0+d,t1+d,s0+d,s1+d,c(s),rot=(lambda q,s:lambda t:a.G['chest']@handrot(q,(-s*.25,-.10,1),(-s*.55,-.83,0)))(q,s),pole=(s*.6,-1,-.5))
def antes(T,x0=-2.9,z0=1.5):
    """Gordo. Pisa ancho, pesado; los ve y se hace pequeño. No acelera: acelerar es de culpables."""
    a=Actor('brayan',CUERPO['brayan'],T); locomotion(a,'17_08',.78,4.23,1.38,(x0,z0),90,3,wide=.022)
    a.k('pitch',[(0,1),(1.3,1),(2.2,3),(T,3)]).k('cpitch',[(0,3),(1.25,3),(1.9,8),(T,9)]).k('npitch',[(0,3),(1.1,3),(1.75,12),(3.2,13),(4.2,10),(T,9)]).k('encoger',[(0,3),(1.2,3),(2.0,12),(T,12)]).k('hombros',[(0,0),(1.2,0),(1.6,7),(3.5,5),(T,5)]).k('abrir',[(0,14)])
    a.aim(.85,1.5,lambda t:FR(-.4,1.6,-1.6)(t),.6,.2); a.aim(3.05,3.42,lambda t:FR(-.4,1.6,-1.6)(t),.35,.16)
    a.k('ojoy',[(0,0),(1.5,0),(1.75,-10),(3.0,-10),(3.15,0),(3.4,0),(3.6,-9),(T,-9)])
    a.k('ceja',[(0,.1),(.95,.1),(1.15,.6),(2.0,.35),(T,.3)]).k('fruncir',[(0,-.1),(1.2,-.3),(T,-.35)]).k('sonrisa',[(0,.12),(1.0,.12),(1.6,-.15),(3.0,-.2),(3.2,.22),(3.6,.18),(4.0,-.25),(T,-.25)]).k('parp',[(0,.12),(1.6,.26),(T,.26)])
    a.k('resp_hz',[(0,.42),(1.5,.5)]).k('resp_amp',[(0,1.5),(1.5,1.0),(T,1.1)]).k('temblor',[(0,0),(1.5,.35),(T,.35)]).k('boca',[(0,.10),(T,.12)])
    manos_a_la_vista(a,T,.165,.315,1.35,2.05); a.k('punoL',[(0,.4),(1.4,.4),(1.9,.10),(T,.14)]).k('punoR',[(0,.4),(1.5,.4),(2.05,.10),(T,.14)]); a.solve(); return a
def despues(T,x0=-4.2,z0=1.5):
    """El mismo pasillo, la misma gente. El cuerpo es ágil; la costumbre sigue siendo la de antes."""
    a=Actor('brayan_h',CUERPO['brayan_h'],T); locomotion(a,'35_01',.68,1.80,1.04,(x0,z0),90,6)
    a.k('pitch',[(0,1)]).k('cpitch',[(0,7),(2.9,7),(4.2,1),(T,0)]).k('npitch',[(0,11),(.75,11),(1.1,3),(2.0,4),(2.2,0),(3.0,0),(3.5,5),(4.4,0),(T,-1)]).k('encoger',[(0,11),(2.9,11),(4.3,2),(T,1)]).k('hombros',[(0,4),(3,4),(4.3,-1),(T,-1)]).k('abrir',[(0,4)])
    a.k('ctwist',[(0,0),(2.05,0),(2.45,-20),(2.90,-18),(3.35,0),(T,0)])
    gr=FR(-.4,1.6,-1.7); a.aim(.80,1.85,gr,.7,.22); a.aim(1.98,2.98,lambda t:a.path+np.array([-1.7,1.50,2.0]),.95,.30); a.aim(3.05,3.75,gr,.65,.25)   # ¿a quién miran? detrás no hay nadie
    a.k('ceja',[(0,.1),(.9,.1),(1.05,.55),(1.9,.4),(2.3,.8),(2.9,.5),(3.3,.75),(4.2,.2),(T,.15)]).k('fruncir',[(0,-.3),(2.2,-.1),(2.6,.25),(3.2,-.35),(T,-.2)]).k('sonrisa',[(0,-.15),(3.3,-.1),(3.8,.18),(T,.12)]).k('parp',[(0,.22),(.9,.06),(T,.10)]).k('boca',[(0,0),(2.2,0),(2.5,.18),(3.4,.12),(3.9,0),(T,0)])
    a.k('resp_hz',[(0,.35)]).k('temblor',[(0,.25),(3,.25),(4,0),(T,0)])
    manos_a_la_vista(a,T,.150,.270,.25,.85,2.95,3.85); a.k('punoL',[(0,.4),(.3,.4),(.8,.10),(2.9,.12),(3.8,.38),(T,.38)]).k('punoR',[(0,.4),(.4,.4),(.9,.10),(3.0,.12),(3.9,.38),(T,.38)]); a.solve(); return a
def grupo(T,b,dp=False):
    """Martín, Samuel y Tomás contra el murete. No hacen nada malo. Sólo miran."""
    hb=lambda t:b.X['head']+[0,.08,0]; R=[]
    def uno(n,x,z,yaw,clip,c0,feetd):
        a=Actor(n,CUERPO[n],T); base_at(a,[(0,clip,c0,c0+6)]); s,c=np.sin(np.radians(yaw)),np.cos(np.radians(yaw)); w=.115; a.feet((x+c*w,z-s*w,yaw+feetd[0]),(x-c*w,z+s*w,yaw-feetd[1]),[]); a.k('yaw',[(0,yaw)]); return a
    m=uno('martin',-.75,-1.75,20,'77_02',.5,(10,22)); s=uno('samuel',.25,-1.70,-38,'82_08',4,(12,16)); t=uno('tomas',-1.75,-1.95,42,'77_02',2.5,(6,14))
    hm=lambda q:(lambda t:q.X['head']+[0,.08,0])
    m._pre=1; m.aim(-1,.55,lambda t:FR(.25,1.5,-1.7)(t),.7); m.aim(.8,T+1,hb,.75,.35); m.k('cpitch',[(0,-2)]).k('npitch',[(0,-3),(1.5,-6),(T,-5)]).k('ceja',[(0,.1),(1.3,.25),(3,.05)]).k('sonrisa',[(0,.35),(.9,.3),(1.6,.05),(T,0)]).k('parp',[(0,.2),(1.4,.3)]).k('boca',habla('¿Y ese quién es?',1.25,2.05) if dp else habla('Ahí va el becado',0.1,.75)); 
    if dp: m.k('npitch',[(0,-3),(.8,-3),(1.1,0),(2.9,0),(3.05,7),(3.3,-3),(T,-1)]).k('ceja',[(0,.1),(.8,.1),(1.0,.7),(2.0,.45),(2.9,.35),(3.1,.7),(T,.3)]).k('sonrisa',[(0,.2),(1.0,0),(2.9,.05),(3.2,.4),(T,.3)]).k('parp',[(0,.1)])   # lo saluda con la cabeza: a éste sí
    m.k('punoL',[(0,.4)]).k('punoR',[(0,.4)])
    m.hand('l',-2,-1,T+1,T+2,lambda t:m.X['chest']+mv(m.G['chest'],np.array([-.09,-.05,.150])),rot=lambda t:m.G['chest']@handrot('l',(-1,.05,.05),(0,0,-1)),pole=(1,-.7,.3)); m.hand('r',-2,-1,T+1,T+2,lambda t:m.X['chest']+mv(m.G['chest'],np.array([.09,-.08,.195])),rot=lambda t:m.G['chest']@handrot('r',(1,.05,.05),(0,0,-1)),pole=(-1,-.7,.3)); m.solve()
    s.aim(-1,1.0,hm(m),.75); s.aim(1.25,2.3,hb,.8,.3); s.aim(2.4,2.95,hm(m),.7,.25); s.aim(3.1,T+1,hb,.8,.3); s.k('sonrisa',[(0,.35),(.5,.6),(1.3,.3),(2.5,.6),(3.2,.4)]).k('ceja',[(0,.3)]).k('boca',[(0,0),(.7,0),(.85,.3),(1.3,0),(2.4,0),(2.6,.28),(3.0,0),(T,0)]).k('cpitch',[(0,3)]).k('peso',[(0,.3),(1.5,.3),(2.4,-.3),(T,-.3)]); s.solve()
    t.aim(-1,1.7,lambda u:t.X['chest']+mv(t.G['chest'],np.array([0,0,.36])) if hasattr(t,'X') and 'chest' in t.X else FR(-1.5,1.1,-1.5)(u),.6); t.aim(2.0,T+1,hb,.75,.35); t.k('npitch',[(0,8),(1.8,8),(2.4,0),(T,0)]).k('ceja',[(0,.1),(2.2,.35)]).k('punoR',[(0,.55)])
    ph=lambda u:t.X['chest']+mv(t.G['chest'],np.stack([-.06+0*u,np.interp(u,[0,2.2,3.0,T],[-.02,-.02,.13,.15]),.31+0*u],1)); t.hand('r',-2,-1,T+1,T+2,ph,rot=lambda u:t.G['chest']@handrot('r',(.30,.85,.4),(.75,0,.45)),pole=(-1,-1,0)); t.solve(); return [m,s,t]
def pasos(a):
    """eventos de pisada desde el contacto real del pie"""
    for q in 'lr':
        c=np.asarray(a.contact[q])>.5; i=np.where(c[1:]&~c[:-1])[0]+1; a.events+=[(round(k/FPS,3),'paso',q,float(a.X[q+'foot'][k,0]),float(a.X[q+'foot'][k,2]),.6) for k in i]
if __name__=='__main__':
    A=antes(5.4); B=despues(5.4); print('vel',A.speed,B.speed); print(ver.desliz(A)); print(ver.desliz(B))
