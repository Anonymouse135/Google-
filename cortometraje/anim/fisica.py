"""Verificador de física: equilibrio, penetraciones, contacto de golpes e impulso."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; import pelea
M=[('hips','chest',.35),('chest','neck',.17),('neck','head',.09),('larm','lfore',.027),('rarm','rfore',.027),('lfore','lhand',.022),('rfore','rhand',.022),('lup','lleg',.10),('rup','rleg',.10),('lleg','lfoot',.0465),('rleg','rfoot',.0465)]
def com(a): return sum(m*(a.X[p]+a.X[q])/2 for p,q,m in M)/sum(m for *_,m in M)
def seg(a,b,c,d):  # distancia mínima entre segmentos muestreados
    k=np.linspace(0,1,7)[:,None,None]; P=a+(b-a)*k; Q=c+(d-c)*k; return np.linalg.norm(P[:,None]-Q[None],axis=-1).min((0,1))
def equilibrio(a):
    """distancia del punto capturado (COM + v/w0) al borde del apoyo: <0,15 m = una persona se sostiene o da un paso"""
    c=com(a); v=np.gradient(c,axis=0)*FPS; xi=(c+v/np.sqrt(9.81/c[:,1:2]))[:,[0,2]]; d=np.full(a.n,9.)
    pts=[]; 
    for q in 'lr':
        t=a.X[q+'toe'][:,[0,2]]; h=(a.X[q+'foot']-mv(a.G[q+'foot'],np.array([0,0,.035*a.b.H])))[:,[0,2]]; t=t+nrm(t-h)*.05; pts.append((h,t,a.contact[q]>.5))
    (h1,t1,c1),(h2,t2,c2)=pts; k=np.linspace(0,1,6)
    for A,B,m in((h1,t1,c1),(h2,t2,c2),(h1,h2,c1&c2),(t1,t2,c1&c2),(h1,t2,c1&c2),(t1,h2,c1&c2)):
        dd=np.min([np.linalg.norm(xi-(A+(B-A)*u),axis=1) for u in k],0); d=np.where(m,np.minimum(d,dd),d)
    return d
def tramos(m,mn=.12):
    i=np.where(m)[0]; g=np.split(i,np.where(np.diff(i)>1)[0]+1) if len(i) else []; return [(round(x[0]/FPS,2),round(x[-1]/FPS,2)) for x in g if len(x)/FPS>=mn]
if __name__=='__main__':
    A=pelea.todo(); m,b,k,i=A[:4]
    for a in A[:4]: d=equilibrio(a); print(a.name,'fuera de equilibrio (>15 cm):',[(x,y,round(float(d[int(x*48):int(y*48)+1].max()),2)) for x,y in tramos(d>.15)])
    for p,q in((m,b),(m,k),(b,k)):
        t=seg(p.X['hips'],p.X['neck'],q.X['hips'],q.X['neck'])-(p.b.rad+q.b.rad)*.9; print('tronco',p.name,q.name,'mín',round(float(t.min()),3),'en',round(float(t.argmin()/FPS),2),tramos(t<0,.02))
        for x in'lr':
            for y in'lr': t=seg(p.X[x+'leg'],p.X[x+'foot'],q.X[y+'leg'],q.X[y+'foot'])-.10; r=tramos(t<0,.02); r and print('  piernas cruzadas',p.name,x,q.name,y,r)
    car=pelea.CARRO_X; 
    for a in(m,k):
        for j,r in(('hips',a.b.rad*.95),('chest',a.b.rad),('lfoot',.05),('rfoot',.05),('lleg',.06),('rleg',.06),('lfore',.045),('rfore',.045)):
            z=a.X[j][:,2]; y=a.X[j][:,1]; pen=np.where((z<.9)&(z>-3)&(y<.95),a.X[j][:,0]+r-car,-1); t=tramos(pen>.02,.02); t and print('  atraviesa carro',a.name,j,t,round(float(pen.max()),3))
    h=int(round(pelea.HIT*FPS)); f=b.X['rhand'][h]+b.G['rhand'][h]@[-.07,0,0]; c=m.X['head'][h]+m.G['head'][h]@[.075,.05,.075]; print('golpe: puño-mejilla',np.round(f-c,3),'vel puño m/s',round(float(np.linalg.norm(b.X['rhand'][h-1]-b.X['rhand'][h-3])*FPS/2),1))
    print('alcance brazo',round(float(np.linalg.norm(m.X['head'][h]+m.G['head'][h]@[.072,.05,.078]-b.X['rarm'][h])),3),'largo',round(b.b.ua+b.b.fa,3),'hombro',b.X['rarm'][h].round(2),'cara',m.X['head'][h].round(2),'caderas',b.X['hips'][h].round(2)); e=int(pelea.EMP*FPS); [print('empujón palma-pecho',q,np.round(b.X[q+'hand'][e]-m.X['chest'][e],3)) for q in'lr']; cv=lambda a,t:(np.gradient(com(a),axis=0)*FPS)[int(t*FPS)].round(2); print('impulso Brayan antes/después empujón',cv(m,.75),cv(m,1.0),'golpe',cv(m,4.55),cv(m,4.8),'choque',cv(m,5.25),cv(m,5.42))
