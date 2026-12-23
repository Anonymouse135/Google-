import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; import pelea,camara as C
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','build')
GRIS=dict(ex=1.38,sat=.86,con=1.13,ti=(.985,1.0,1.03),so=(-.004,.004,.016))
def fight():
    T=10.4; A=pelea.todo(T); m,b,k,i,s,e=A; n=m.n; cen=lambda t:(m.X['chest']+b.X['chest'])/2; hm=lambda t:m.X['head']+[0,.08,0]
    def mira1(t): c=cen(t).copy(); c[:,0]=.5*c[:,0]+.5*smooth(c[:,0],.4)+.10; c[:,1]=.99; c[:,2]=0; return c
    def mira2(t): c=cen(t).copy(); w=ss((t-4.68)/.75)[:,None]; q=m.X['chest'].copy(); c=c*(1-w*.55)+q*w*.55; c[:,1]=1.0; c[:,2]=0; return c
    pl=[C.plano(n,0,3.9,50,[(0,(.15,1.44,6.05)),(.8,(.18,1.44,6.05)),(1.8,(.52,1.43,5.95)),(3.9,(.58,1.43,5.80))],mira1,lambda t:hm(t),1.0,3),
        C.plano(n,3.9,6.3,35,[(3.9,(.30,1.45,4.35)),(4.6,(.36,1.45,4.30)),(5.3,(.78,1.44,4.20)),(6.3,(.92,1.44,4.05))],mira2,lambda t:hm(t),1.35,9,lag=.11),
        C.plano(n,6.3,10.4,50,[(6.3,(-.72,1.55,1.32)),(8.4,(-.66,1.55,1.36)),(10.4,(-.62,1.54,1.42))],lambda t:np.stack([m.X['chest'][:,0],np.full(n,1.42),smooth(m.X['chest'][:,2],.2)-.02],1),hm,.8,21,N=2.4,fg=['martin'])]
    P=dict(fps=48,dur=10.0,planos=pl,subs=[[2.25,3.75,'Yo no fui.']],look=GRIS,mover=[dict(obj='carA',t0=pelea.CHOQUE,p=[2.785,.32],amp=.013,f=1.7,z=.16)]); export(A,B+'/pelea10',P); J=json.load(open(B+'/pelea10.json')); 
    for a in J['actores']:
        if a['nombre']=='brayan': a['des']=[4.6,5.3,.55]
    json.dump(J,open(B+'/pelea10.json','w')); json.dump({a.name:a.events for a in A},open(B+'/pelea10_eventos.json','w')); return A
if __name__=='__main__': fight()
