"""Reparto de pie contra la pared de medidas. Cada uno espera a su manera."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; from cuerpos import CUERPO
cam=lambda t:np.tile([0,1.45,6.],(len(t),1)); cam_=lambda x,y,z:(lambda t:np.tile([x,y,z],(len(t),1)))
F1=['wilmer','marleny','brayan','sofi','luciana']; F2=['samuel','martin','tomas','helena','senora']
def uno(n,x,T,yaw,clip,c0,ab=.115,fd=(8,14)):
    a=Actor(n,CUERPO[n],T); base_at(a,[(0,clip,c0,c0+6)]); s,c=np.sin(np.radians(yaw)),np.cos(np.radians(yaw)); w=ab*a.b.H/1.72; a.feet((x+c*w,-s*w,yaw+fd[0]),(x-c*w,s*w,yaw-fd[1]),[]); a.k('yaw',[(0,yaw)]).k('punoL',[(0,.35)]).k('punoR',[(0,.35)]); return a
def fila(k,T=4.4):
    if k in(2,3):   # las dos versiones de Brayan
        o=[]
        for n,x in(('brayan',-.62 if k==2 else -.27),('brayan_h',.62 if k==2 else .27)):
            c=uno(n,x,T,0,'82_08',4,.135 if x<0 else .115); c.aim(-1,T+1,cam if k==2 else cam_(0,1.58,2.2),.7 if x<0 else .95); (c.k('ceja',[(0,.30)]).k('fruncir',[(0,-.30)]).k('sonrisa',[(0,.0),(2.5,.15)]) if x<0 else c.k('ceja',[(0,.0),(1.8,.0),(2.2,.2)]).k('fruncir',[(0,.22),(1.8,.22),(2.3,-.1)]).k('sonrisa',[(0,.02),(2.0,.02),(2.7,.28)]).k('parp',[(0,.14)]).k('nroll',[(0,-3)]).k('npitch',[(0,3)])).k('cpitch',[(0,4)]).k('encoger',[(0,6 if x<0 else 2)]).k('abrir',[(0,13 if x<0 else 3)]); c.solve(); o.append(c)
        return o
    X=[-1.72,-.86,0,.86,1.72]; A={}
    P=dict(wilmer=(8,'82_08',1),marleny=(6,'77_02',.5),brayan=(0,'82_08',4),sofi=(-10,'77_02',3),luciana=(-12,'82_08',2),samuel=(16,'82_08',3),martin=(4,'77_02',1.5),tomas=(0,'82_08',.4),helena=(-6,'77_02',4),senora=(-14,'82_08',5))
    for n,x in zip([F1,F2][k],X): A[n]=uno(n,x,T,*P[n])
    ch=lambda a,x,y,z:(lambda t:a.X['chest']+mv(a.G['chest'],np.array([x,y,z]))); hp=lambda a,x,y,z:(lambda t:a.X['hips']+mv(a.G['hips'],np.array([x,y,z]))); hd=lambda n:cam_(X[[F1,F2][k].index(n)],CUERPO[n].H-.12,0)
    al=lambda a,fn:a.aim(-1,T+1,fn,.7)
    if k==0:
        a=A['wilmer']; al(a,cam); a.k('npitch',[(0,2)]).k('ceja',[(0,.25)]).k('fruncir',[(0,-.25)]).k('sonrisa',[(0,.05),(2,.2)]).k('parp',[(0,.2)]); a.hand('l',-2,-1,9,10,hp(a,.035,.02,.205),rot=lambda t:a.G['hips']@handrot('l',(-1,-.25,.1),(0,0,-1)),pole=(1,-.3,-.4)); a.hand('r',-2,-1,9,10,hp(a,-.035,.035,.235),rot=lambda t:a.G['hips']@handrot('r',(1,-.25,.1),(0,0,-1)),pole=(-1,-.3,-.4))
        b=A['marleny']; b.aim(-1,1.2,cam,.7); b.aim(1.4,3.0,hd('sofi'),.45,.35); b.aim(3.2,9,cam,.7); b.k('sonrisa',[(0,.05),(1.7,.35),(T,.2)]).k('ceja',[(0,.1),(1.7,.3)]).k('parp',[(0,.28)]).k('cpitch',[(0,3)]); b.hand('r',-2,-1,9,10,hp(b,-.19,.055,.02),rot=lambda t:b.G['hips']@handrot('r',(.45,-.2,.85),(1,0,-.2)),pole=(-1,.1,-.5))
        c=A['brayan']; al(c,cam); c.k('ceja',[(0,.2)]).k('fruncir',[(0,-.2)]).k('sonrisa',[(0,.05),(2.5,.18)]).k('cpitch',[(0,3)]).k('encoger',[(0,4)]).k('abrir',[(0,13)])
        d=A['sofi']; d.aim(-1,1.5,hd('brayan'),.6); d.aim(1.8,9,cam,.7,.25); d.k('sonrisa',[(0,.3),(2,.6)]).k('ceja',[(0,.4)]).k('peso',[(0,.4),(1.2,.4),(2.0,-.5),(3.2,.4)]).k('boca',[(0,0),(1.8,0),(2.1,.22),(T,.18)])
        e=A['luciana']; al(e,cam); e.k('sonrisa',[(0,.2),(2.4,.2),(3,.0)]).k('ceja',[(0,.15)]).k('ojox',[(0,0),(2.6,0),(2.75,-14),(3.5,-14),(3.65,0)]); e.hand('l',-2,-1,9,10,ch(e,-.105,-.115,.135),rot=lambda t:e.G['chest']@handrot('l',(-1,-.3,.1),(0,0,-1)),pole=(1,-.8,-.1)); e.k('punoL',[(0,.5)])
    else:
        a=A['samuel']; a.aim(-1,1.4,cam,.7); a.aim(1.6,2.7,hd('martin'),.7,.25); a.aim(2.9,9,cam,.7); a.k('sonrisa',[(0,.3),(2,.55),(3,.35)]).k('ceja',[(0,.3)])
        b=A['martin']; al(b,cam); b.k('npitch',[(0,-4)]).k('cpitch',[(0,-3)]).k('sonrisa',[(0,.22)]).k('parp',[(0,.22)]).k('ceja',[(0,.05),(2,.25),(3,.05)]); b.hand('l',-2,-1,9,10,ch(b,-.09,-.05,.150),rot=lambda t:b.G['chest']@handrot('l',(-1,.05,.05),(0,0,-1)),pole=(1,-.7,.3)); b.hand('r',-2,-1,9,10,ch(b,.09,-.08,.195),rot=lambda t:b.G['chest']@handrot('r',(1,.05,.05),(0,0,-1)),pole=(-1,-.7,.3))
        c=A['tomas']; c.aim(-1,2.2,lambda t:c.X['chest']+mv(c.G['chest'],np.array([-.05,0,.34])) if hasattr(c,'X') and 'chest' in c.X else cam(t),.6); c.aim(2.5,3.4,cam,.7,.25); c.k('npitch',[(0,8),(2.3,8),(2.8,0),(3.4,0),(4,8)]).k('ceja',[(0,.1),(2.6,.4)]).k('punoR',[(0,.55)]); c.hand('r',-2,-1,9,10,ch(c,-.06,-.02,.30),rot=lambda t:c.G['chest']@handrot('r',(.30,.75,.6),(.4,.3,-.85)),pole=(-1,-1,0))
        d=A['helena']; al(d,cam); d.k('sonrisa',[(0,.3)]).k('ceja',[(0,.15)]).k('nroll',[(0,3)]); d.hand('l',-2,-1,9,10,ch(d,.02,-.20,.165),rot=lambda t:d.G['chest']@handrot('l',(-1,.1,.2),(0,-.6,-.8)),pole=(1,-.8,-.2)); d.hand('r',-2,-1,9,10,ch(d,-.02,-.215,.20),rot=lambda t:d.G['chest']@handrot('r',(1,.1,.2),(0,-.6,-.8)),pole=(-1,-.8,-.2))
        e=A['senora']; e.aim(-1,1.6,cam,.7); e.aim(1.8,2.8,cam_(-1,1.4,1.5),.6,.25); e.aim(3.0,9,cam,.7); e.k('sonrisa',[(0,-.2)]).k('ceja',[(0,.1),(2,.4)]).k('punoR',[(0,.9)]).k('cpitch',[(0,4)])
    o=list(A.values()); [a.solve() for a in o]; return o
