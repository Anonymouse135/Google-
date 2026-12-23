import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; import ver
from cuerpos import CUERPO
def antes(T=6.0,x0=0,z0=0,yaw=0):
    a=Actor('mateo_antes',CUERPO['mateo_antes'],T); locomotion(a,'17_08',.78,4.23,1.38,(x0,z0),yaw,3,wide=.035)
    a.k('pitch',[(0,5)]).k('cpitch',[(0,6)]).k('npitch',[(0,9),(2.3,9),(2.75,-1),(3.2,-1),(3.7,10),(T,10)]).k('encoger',[(0,13)]).k('hombros',[(0,3)]).k('abrir',[(0,13)])
    a.k('ojoy',[(0,-13),(2.25,-13),(2.4,2),(3.15,2),(3.35,-14),(T,-14)]).k('ojox',[(0,0),(2.4,0),(2.6,8),(3.1,8),(3.3,0),(T,0)])
    a.k('ceja',[(0,.15),(2.4,.45),(3.3,.3)]).k('fruncir',[(0,-.35)]).k('sonrisa',[(0,-.18)]).k('resp_amp',[(0,1.5)]).k('resp_hz',[(0,.42)]).k('parp',[(0,.22),(2.2,.22),(2.5,.02),(3.2,.05),(3.5,.25)])
    a.k('punoL',[(0,.45)]).k('punoR',[(0,.5)]); a.solve(); return a
def despues(T=6.0,x0=0,z0=0,yaw=0):
    a=Actor('mateo_despues',CUERPO['mateo_despues'],T); locomotion(a,'35_01',.68,1.80,.97,(x0,z0),yaw,6)
    a.k('pitch',[(0,6),(1.5,5.5),(4,1),(T,0)]).k('cpitch',[(0,7),(1.5,6),(4,1),(T,0)]).k('npitch',[(0,12),(1.4,11),(2.6,3),(4,0),(4.6,6),(T,2)]).k('encoger',[(0,12),(1.5,11),(4,3),(T,2)])
    a.k('ojoy',[(0,-14),(1.3,-14),(1.6,0),(3.9,0),(4.2,-8),(5.2,-6),(T,0)]).k('ojox',[(0,0),(1.6,0),(1.9,14),(2.6,14),(2.9,-10),(3.6,-10),(3.8,0),(T,0)]).k('ntwist',[(0,0),(1.9,0),(2.3,9),(2.8,9),(3.3,-7),(3.8,-6),(4.2,3),(T,0)])
    a.k('ceja',[(0,.2),(1.7,.5),(3,.35),(4.4,.5),(T,.25)]).k('fruncir',[(0,-.3),(4,-.35),(T,-.1)]).k('sonrisa',[(0,-.1),(3.8,-.05),(4.6,.25),(T,.3)]).k('resp_hz',[(0,.3)]).k('punoL',[(0,.35)]).k('punoR',[(0,.4),(3.9,.4),(4.3,.25),(5.4,.3),(T,.4)])
    # se rasca la nuca: gesto de nervios
    def nuca(t): H=a.b.H; r=np.stack([-.028*H+0*t,.030*H+.010*np.sin(2*np.pi*3.1*t),-.074*H+0*t],1); return a.X['head']+mv(a.G['head'],r)
    a.hand('r',3.75,4.35,5.25,5.95,nuca,rot=lambda t:a.G['head']@handrot('r',(.55,.45,-.25),(.35,0,.9)),pole=(-1,.25,.35)); a.solve(); return a
if __name__=='__main__':
    S=sys.argv[1]; A=antes(); D=despues(); print('vel',A.speed,D.speed); print(ver.desliz(A)); print(ver.desliz(D))
    ver.tira(S+'/w1.png',[A],0,3.2,24,8,'z',cx=0,cx1=A.path[int(3.2*48),2]-A.path[0,2],w=240,h=200); ver.tira(S+'/w2.png',[D],0,5.9,24,8,'z',cx=0,cx1=D.path[int(5.9*48),2],w=240,h=200)
