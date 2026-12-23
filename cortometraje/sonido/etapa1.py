import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from foley import *; from scipy.io import wavfile
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); B=R+'/build/'; FPS=24
PESO=dict(brayan=1.75,brayan_h=1.0,martin=1.1,samuel=.85,tomas=.8,senora=.7,peaton=.8)
def pasos(p,esc,g,cx,dur):   # cx(t): centro de cámara, para el paneo y la distancia
    k=0
    for n,ev in json.load(open(B+esc+'_eventos.json')).items():
        for t,_,q,x,z,f in ev:
            if t>dur+.1: continue
            k+=7; d=max(1,np.hypot(x-cx(t)[0],z-cx(t)[1])); p.pon(paso(PESO.get(n,1),k),t-.012,g*(.45+.55*f)*PESO.get(n,1)**.5*(3.5/d)**1.1,np.clip((x-cx(t)[0])/3,-.8,.8)*.7)
def respira(p,ts,g,pan,s):
    for i,(t,d,sale,a,r) in enumerate(ts): p.pon(aire(d,sale,s+i*3,r),t,g*a,pan)
def base(dur,s): p=Pista(dur); c=ciudad(dur+2,s)[:len(p.b)]; p.b[:len(c)]+=c; return p
def cam(esc):
    J=json.load(open(B+esc+'.json')); return J
def fichas(d):
    p=Pista(d); c=ciudad(d+2,40)[:len(p.b)]*.25; p.b[:len(c)]+=c
    for t,f,v in((.15,220,.55),(1.35,329.6,.42),(2.65,261.6,.5),(3.85,392,.36),(5.15,196,.55),(5.75,293.7,.36),(6.55,349.2,.42),(7.75,220,.55),(8.35,329.6,.38),(9.15,440,.30)): p.pon(piano(f,3.4,v,int(t*10)),t,.42,.1*np.sin(t))
    for i,t in enumerate((.9,2.2,4.1,6.2,8.6)): p.pon(tela(.3,60+i),t,.05,(-1)**i*.4)
    return p.cuarto(.5,.22)
def camina(k,d=5.):
    p=base(d,20+k); x0,v=((-2.9,.78) if k==1 else (-4.2,1.295)); cx=lambda t:(x0+v*t+.3,6.5); pasos(p,f'camina{k}',.42,cx,d)
    p.pon(ave(3+k),.5,.10,.6); p.pon(ave(9+k),3.3,.07,-.5); p.pon(pito(.28,370),2.4 if k==1 else 4.1,.012,-.7)
    for i,t in enumerate(np.arange(.2,d,.62 if k==1 else .52)): p.pon(tela(.34,100+i,.8 if k==1 else 1.1),t,.13 if k==1 else .08,-.1)
    if k==1: respira(p,[(t,.85 if j%2 else .7,bool(j%2),1,0) for j,t in enumerate(np.arange(.1,d-.5,.98))],.26,-.1,200); p.pon(tela(.5,77),1.4,.2)
    else: respira(p,[(1.0,.4,False,1,0),(3.35,.9,True,1,0)],.22,-.1,260); p.pon(tela(.4,78),2.1,.14); p.pon(tela(.4,79),3.2,.14)
    return p.cuarto(.18,.07)
def pelea(d=10.):
    p=base(d,7); cx=lambda t:((.4,5.5) if t<3.9 else (.9,4.2) if t<6.3 else (.8,2.4)); pasos(p,'pelea10',.40,cx,d); p.pon(ave(5),2.7,.06,.6)
    # empujón
    p.pon(tela(.35,1),.45,.22,-.2); p.pon(sordo(2,82,.05,.9),.80,.34); p.pon(sordo(3,88,.05,.8),.812,.24); p.pon(tela(.3,4),.80,.38,.05); p.pon(aire(.24,True,5,.35),.83,.22,.1)
    for i,(t,dd,g) in enumerate(((1.02,.18,.20),(1.32,.2,.18),(1.8,.16,.12),(4.25,.2,.13),(4.80,.2,.22),(5.10,.18,.18),(8.95,.2,.16),(9.3,.24,.22),(9.72,.22,.18))): p.pon(raspe(dd,30+i),t,g,.1)
    # derechazo: tela, contacto seco, aire que se sale
    p.pon(tela(.30,6,1.2),4.34,.30,-.1); p.pon(sordo(8,108,.042,1.1),4.60,.72,.1); p.pon(aire(.20,True,9,.55),4.64,.26,.15)
    # carro
    p.pon(lamina(10),5.29,.52,.35); p.pon(sordo(11,70,.07,.7),5.295,.42,.3); p.pon(sordo(12,150,.02,.8),5.27,.20,.45); p.pon(aire(.32,True,13,.5),5.33,.26,.3); p.pon(tela(.4,14),5.3,.25,.3)
    # agarre
    p.pon(tela(.42,15),8.92,.42,.15); p.pon(sordo(16,90,.035,.6),8.95,.24,.15); p.pon(aire(.22,False,17,.0),9.02,.28,.1)
    for i,t in enumerate((9.25,9.48,9.70)): p.pon(tela(.26,18+i,1.1),t,.30,(-1)**i*.15)
    p.pon(aire(.3,True,24,.45),9.42,.18,.1); p.pon(tela(.3,25),6.0,.14,.2); p.pon(tela(.3,26),7.0,.12,.1); p.pon(tela(.5,27),7.5,.15,.1)
    b=[(5.85,.42,False,.9,0)]+[(t,.50 if j%2 else .42,not j%2,1-.03*j,.06*(not j%2)) for j,t in enumerate(np.arange(6.32,8.85,.60))]+[(9.62,.32,False,1.1,0)]
    respira(p,[(2.0,.6,True,.5,0),(3.6,.6,False,.4,0)]+b,.46,.1,300); respira(p,[(5.6,.5,True,1,.08),(6.7,.5,False,.8,0),(7.5,.6,True,.8,0),(8.6,.5,False,.8,0)],.24,-.5,340)
    return p.cuarto(.16,.08)
if __name__=='__main__':
    P=[fichas(252/24),camina(1),camina(2),pelea()]; L=[]; 
    for i,p in enumerate(P):
        x=p.b[:p.n].copy(); f=int(.03*SR); x[:f]*=np.linspace(0,1,f)[:,None]; x[-f:]*=np.linspace(1,0,f)[:,None]; L.append(x)
    y=np.concatenate(L); y=np.stack([hp(y[:,c],42) for c in(0,1)],1); y=np.tanh(y*1.9)/1.0; pk=np.abs(y).max(); y=y/pk*.84; wavfile.write(B+'etapa1.wav',SR,(y*32767).astype(np.int16)); r=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1)
    print('dur',len(y)/SR,'pico',round(float(pk),2)); t=0
    for n,p in zip(('fichas','antes','despues','pelea'),L): m=len(p); print(n,'rms dB',r(y[t:t+m])); t+=m
