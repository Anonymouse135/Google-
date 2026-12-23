import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from motor import *; import pelea,camara as C
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','build')
GRIS=dict(ex=1.38,sat=.86,con=1.13,ti=(.985,1.0,1.03),so=(-.004,.004,.016))
def fight():
    T=10.4; A=pelea.todo(T); m,b,k,i,s,e=A; n=m.n; cen=lambda t:(m.X['chest']+b.X['chest'])/2; hm=lambda t:m.X['head']+[0,.08,0]
    def mira1(t): c=cen(t).copy(); c[:,0]=.5*c[:,0]+.5*smooth(c[:,0],.4)+.10; c[:,1]=.99; c[:,2]=0; return c
    def mira2(t): c=cen(t).copy(); w=ss((t-4.68)/.75)[:,None]; q=m.X['chest'].copy(); c=c*(1-w*.55)+q*w*.55; c[:,1]=1.0; c[:,2]=0; return c
    pl=[C.plano(n,0,3.9,50,[(0,(.15,1.44,6.05)),(.8,(.18,1.44,6.05)),(1.8,(.52,1.43,5.95)),(3.9,(.58,1.43,5.80))],mira1,lambda t:hm(t),1.0,3),
        C.plano(n,3.9,6.3,35,[(3.9,(.30,1.45,4.35)),(4.6,(.36,1.45,4.30)),(5.3,(.78,1.44,4.20)),(6.3,(.92,1.44,4.05))],mira2,lambda t:hm(t),1.35,9,lag=.11),
        C.plano(n,6.3,10.4,50,[(6.3,(-.72,1.55,1.32)),(8.4,(-.66,1.55,1.36)),(10.4,(-.62,1.54,1.42))],lambda t:np.stack([m.X['chest'][:,0],np.full(n,1.33),smooth(m.X['chest'][:,2],.2)-.02],1),hm,.8,21,N=2.4,fg=['martin'])]
    P=dict(fps=48,dur=10.0,planos=pl,subs=[[2.25,3.75,'Él no fue.']],look=dict(ex=1.36,sat=.88,con=1.16,ti=(.99,1.0,1.02),so=(-.004,.003,.014)),mover=[dict(obj='carA',t0=pelea.CHOQUE,p=[2.785,.32],amp=.013,f=1.7,z=.16)]); export(A,B+'/pelea10',P); J=json.load(open(B+'/pelea10.json')); 
    for a in J['actores']:
        if a['nombre']=='brayan_h': a['des']=[4.6,5.3,.55]
    json.dump(J,open(B+'/pelea10.json','w')); json.dump({a.name:a.events for a in A},open(B+'/pelea10_eventos.json','w')); return A
def ev(A,n): json.dump({a.name:a.events for a in A},open(B+f'/{n}_eventos.json','w'))
def camina():
    import caminatas as W; T=5.4
    c=lambda a:smooth(a.X['chest'],.35); r=[]
    def plano(a,seed):
        n=a.n; q=c(a); p=np.stack([q[:,0]+.28,np.full(n,1.42),np.full(n,7.15)],1); m=np.stack([q[:,0]+.30,np.full(n,.93),q[:,2]],1); return C.plano(n,0,T,50,lambda t:p,lambda t:m,lambda t:a.X['head'],.7,seed,N=2.8)
    for k,f,sb in((1,W.antes,[[.1,1.35,'Ahí va el becado.']]),(2,W.despues,[[1.25,2.75,'¿Y ese quién es?']])):
        a=f(T); A=[a]+W.grupo(T,a,k==2); export(A,B+f'/camina{k}',dict(fps=48,dur=5.0,planos=[plano(a,4+k)],subs=sb,look=GRIS)); W.pasos(a); ev(A,f'camina{k}'); r.append(a)
    return r
def fichas():
    import ficha as F
    for k in(0,1,2,3):
        A=F.fila(k); n=A[0].n; pl=C.plano(n,0,4.4,50,[(0,(0,1.10,6.35)),(4.4,(0,1.10,6.20))] if k<2 else [(0,(0,1.15,5.4) if k==2 else (0,1.58,2.2))],[(0,(0,.93 if k<3 else 1.56,0))],[(0,(0,1.2,.05))],.25,31+k,N=5.6); export(A,B+f'/ficha{k+1}',dict(fps=48,dur=4.0,planos=[pl],subs=[],look=dict(ex=1.32,sat=.95,con=1.06,ti=(1,1,1),so=(0,0,0))))
if __name__=='__main__':
    q=sys.argv[1:] or ['pelea','camina','ficha']
    if 'pelea' in q: fight()
    if 'camina' in q: camina()
    if 'ficha' in q: fichas()
