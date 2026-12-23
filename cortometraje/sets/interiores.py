"""Interiores y exteriores del ensayo. Luz con fuente lógica: ventana, bombillo o tubo. x ancho, y alto, z hacia cámara."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from geo import *
LX=lambda *c:np.array(c,float)
def texturas():
    r=np.random.default_rng(6)
    m=ruido(1024,1.7,71,1,60); f=ruido(1024,.5,72,8,260); de=np.clip((ruido(1024,1.25,73,2,120)-2.75)*3,0,1)[...,None]; guardar('muro',(np.array([.80,.79,.76])+(.020*m+.012*f)[...,None])*(1-de)+np.array([.60,.57,.52])*de,.6+.05*f)
    if not os.path.exists(OUT+'/madera.png'):
        n=512; g=ruido(n,1.1,61,1,60); y=np.linspace(0,1,n)[:,None]; v=ruido(n,1.3,62,1,200)[:1]; f=ruido(n,.6,63,6,260); vet=np.sin((v*2.2+g*.35+y*1.2)*9); guardar('madera',np.array([.52,.36,.22])*(1+.07*vet+.03*f+.05*g)[...,None],.55+.04*vet)
        t=np.zeros((n,n,3)); k=n//4
        for i in range(4):
            for j in range(4): t[i*k:(i+1)*k,j*k:(j+1)*k]=np.array([.74,.71,.64])*(1+r.uniform(-.035,.035))
        t+=(.018*ruido(n,1.2,64,1,200))[...,None]
        for i in range(4): t[i*k:i*k+4]*=.62; t[:,i*k:i*k+4]*=.62
        guardar('baldosa',t,.6+.02*ruido(n,1,65,2,90)); liso('tela',(.62,.62,.64),256,.03); liso('luz',(1,1,1),64,0)
        im=Image.new('RGB',(512,512),(31,70,54)); d=ImageDraw.Draw(im)
        from PIL import ImageFont; F='/usr/share/fonts/opentype/inter/Inter-Medium.otf'; F=F if os.path.exists(F) else '/usr/share/fonts/opentype/inter/Inter-Bold.otf'; q=ImageFont.truetype(F,34)
        for i,l in enumerate(('Ética y valores','Tema 4: la presunción','de inocencia','','Traer taller el viernes')): d.text((30,60+i*62),l,font=q,fill=(205,214,205))
        im=im.filter(ImageFilter.GaussianBlur(.7)); im.save(OUT+'/tablero.png')
        def ciudad(name,cie,hor,cas,ven,sd):
            W,H=2048,512; im=Image.new('RGB',(W,H)); a=np.linspace(0,1,H)[:,None,None]; A=(np.array(cie)*(1-a)+np.array(hor)*a)*np.ones((H,W,1)); im=Image.fromarray((np.clip(A,0,1)*255).astype('u1')); d=ImageDraw.Draw(im); q=np.random.default_rng(sd); x=0
            pts=[(0,H)]+[(i*64,H*.42-40*np.sin(i*.31)-24*np.sin(i*.83+1)) for i in range(33)]+[(W,H)]; c0=np.array(hor)*.55+np.array(cas)*.2; d.polygon([tuple(p) for p in pts],fill=tuple(int(v*255) for v in np.clip(c0,0,1)))
            while x<W:
                w=int(q.uniform(70,150)); h=int(q.uniform(150,330)); c=np.array(cas)*q.uniform(.6,1.3)*np.array([1+q.uniform(-.12,.2),1,1-q.uniform(-.05,.15)]); x1=min(W,x+w); d.rectangle([x,H-h,x1,H],fill=tuple(int(v*255) for v in np.clip(c,0,1)))
                for yy in range(H-h+22,H-60,52):
                    for xx in range(x+14,x1-26,40):
                        on=q.random()<ven; k=(255,206,120) if on else tuple(int(v*150) for v in np.clip(c,0,1)); d.rectangle([xx,yy,xx+20,yy+28],fill=k)
                x+=w
            im.filter(ImageFilter.GaussianBlur(1.4)).save(OUT+f'/{name}.png')
        ciudad('ciu_noche',(.020,.028,.055),(.10,.09,.10),(.05,.05,.062),.30,1); ciudad('ciu_dia',(.62,.70,.78),(.80,.82,.82),(.56,.42,.35),.0,1); ciudad('ciu_tarde',(.42,.47,.60),(.98,.66,.42),(.36,.25,.22),.22,1)
def base(n,**mats):
    S=Set(n); m=S.material
    m('pared','muro',.4,.85,.02,bump=.25); m('piso','baldosa',.83,.42,.05,bump=.2); m('madera','madera',.8,.5,.04,bump=.2); m('oscura','madera',.8,.5,.04,tinte=(.5,.42,.38)); m('marco','plano',1,.6,.04,tinte=(.85,.85,.84)); m('metal','metal',1,.35,.10); m('tubo','metal',1,.25,.18,tinte=(1.2,1.2,1.2)); m('negro','negro',1,.8,.03,tinte=(1.6,1.6,1.6)); m('blanco','plano',1,.5,.04,tinte=(1.25,1.25,1.22)); m('tela','tela',2,.95,.01,bump=.2); m('luz','luz',1,1,0,tinte=(1,1,1)); m('tablero','tablero',1,.8,.02); m('vidrio','vidrio',.6,.06,.5); m('espejo','plano',1,.12,.35,tinte=(.55,.60,.63)); m('concreto','concreto',.5,.8,.03,bump=.4); m('asfalto','asfalto',.62,.7,.04,bump=.8); m('ladrillo','ladrillo',1.,.85,.03,bump=.8)
    m('silla','plano',1,.5,.04,tinte=(.30,.42,.62)); m('zocalo','plano',1,.6,.03,tinte=(.42,.38,.33))
    for k,v in mats.items(): S.mat[k]['tinte']=list(map(float,v))
    return S
def cuarto_caja(S,x0,x1,z0,z1,h,res=.07,vent=None,frente=True,izq=True,der=True,techo=True):
    """z0 fondo, z1 lado de cámara. vent=(lado,a0,a1,y0,y1): hueco real por donde entra el cielo"""
    S.panel('piso','piso',(x0,0,z1),(x1-x0,0,0),(0,0,z0-z1),res)
    if techo: S.panel('techo','marco',(x0,h,z0),(x1-x0,0,0),(0,0,z1-z0),.14)
    def muro(n,o,u,L):
        o=LX(*o);u=LX(*u); v=vent if vent and vent[0]==n else None
        if not v: S.panel('m_'+n,'pared',o,u*L,(0,h,0),res); return
        a0,a1,y0,y1=v[1:]
        for k,(a,b,c,d) in enumerate(((0,a0,0,h),(a1,L,0,h),(a0,a1,0,y0),(a0,a1,y1,h))):
            if b-a>.01 and d-c>.01: S.panel(f'm_{n}{k}','pared',o+u*a+[0,c,0],u*(b-a),(0,d-c,0),res)
        M=Malla(); w=.05; nn=np.cross(u,[0,1,0])
        for a,b,c,d in((a0,a1,y0-w,y0),(a0,a1,y1,y1+w),(a0-w,a0,y0,y1),(a1,a1+w,y0,y1),((a0+a1)/2-.02,(a0+a1)/2+.02,y0,y1),(a0,a1,(y0+y1)/2-.015,(y0+y1)/2+.015)): c_=o+u*(a+b)/2+[0,(c+d)/2,0]; dd=np.abs(u)*(b-a)+np.abs(nn)*.09+[0,d-c,0]; M.caja(c_,dd,sub=.5)
        S.add('vent_'+n,'marco',M)
    muro('fondo',(x0,0,z0),(1,0,0),x1-x0)
    if izq: muro('izq',(x0,0,z1),(0,0,-1),z1-z0)
    if der: muro('der',(x1,0,z0),(0,0,1),z1-z0)
    if frente: muro('frente',(x1,0,z1),(-1,0,0),x1-x0)
    Z=Malla(); Z.caja(((x0+x1)/2,.05,z0+.012),(x1-x0,.10,.02),sub=.6); 
    if izq: Z.caja((x0+.012,.05,(z0+z1)/2),(.02,.10,z1-z0),sub=.6)
    if der: Z.caja((x1-.012,.05,(z0+z1)/2),(.02,.10,z1-z0),sub=.6)
    S.add('zocalo','zocalo',Z)
def lampara(S,n,c,d,e): S.add(n,'luz',Malla().caja(c,d,sub=1),sin_sombra=1)
def luz(S,p,r,*c): S.luces=getattr(S,'luces',[])+[(p,r,c)]
def mesa(S,n,x,z,w,l,h=.74,mat='madera',pat='metal'):
    S.add(n,mat,Malla().caja((x,h-.015,z),(w,.03,l),sub=.12,bis=.006)); P=Malla(); [P.cil((x+a*(w/2-.05),0,z+b*(l/2-.05)),(x+a*(w/2-.05),h-.03,z+b*(l/2-.05)),.016,seg=8,sub=4) for a in(-1,1) for b in(-1,1)]; S.add(n+'p',pat,P)
def silla(M,P,x,z,yaw,h=.45):
    c,s=np.cos(np.radians(yaw)),np.sin(np.radians(yaw)); q=lambda a,b:(x+a*c+b*s,z-a*s+b*c)
    X,Z=q(0,0); M.caja((X,h,Z),(.40,.03,.40),sub=.14,bis=.01,rot=np.radians(yaw)); X,Z=q(0,-.20); M.caja((X,h+.34,Z),(.38,.24,.025),sub=.14,bis=.008,rot=np.radians(yaw))
    for a in(-1,1):
        for b in(-1,1): X,Z=q(a*.17,b*.17); P.cil((X,0,Z),(X,h,Z),.012,seg=7,sub=3)
        X,Z=q(a*.17,-.19); P.cil((X,h,Z),(X,h+.42,Z),.012,seg=7,sub=2)
SO=lambda dir,clave,cen=(.62,.68,.76),hor=(.80,.81,.81),ang=.10,br=.3,sue=(.2,.2,.2):dict(cenit=cen,horizonte=hor,suelo=sue,dir=dir,clave=clave,ang=ang,brillo=br,niebla=dict(col=(.6,.62,.64),d=900))
def fin(S,x,z,h,spp,env): S.hornear(spp,sondas=((x[0],x[1],9),(.1,h,5),(z[0],z[1],7)),env=env)
# ---------- casa: cocina-comedor pequeña. madrugada (bombillo) y mañana (ventana)
def casa(dia,spp):
    S=base('casa_'+('dia' if dia else 'noche'),pared=(.82,.93,.86),piso=(.86,.74,.62)); cuarto_caja(S,-2.3,2.3,-1.7,3.6,2.35,.07,('fondo',.9,2.0,1.12,1.95))
    S.add('meson','blanco',Malla().caja((-.75,.88,-1.42),(2.7,.05,.56),sub=.15,bis=.008)); S.add('gab','madera',Malla().caja((-.75,.43,-1.45),(2.62,.84,.48),sub=.25)); L=Malla(); [L.caja((-1.95+i*.60,.44,-1.205),(.012,.80,.01),sub=.8) for i in range(5)]; [L.caja((-1.75+i*.60,.72,-1.195),(.10,.014,.02),sub=1) for i in range(4)]; S.add('juntas','negro',L)
    E=Malla().caja((-1.62,.935,-1.42),(.60,.055,.46),sub=.2); S.add('estufa','negro',E); H=Malla(); [H.cil((-1.77+i*.30,.965,-1.42),(-1.77+i*.30,.98,-1.42),.09,seg=16) for i in(0,1)]; H.cil((-1.77,.98,-1.42),(-1.77,1.16,-1.42),.095,seg=18,sub=3); S.add('olla','tubo',H)
    S.add('nevera','blanco',Malla().caja((1.55,.80,-1.38),(.62,1.60,.58),sub=.3,bis=.03)); S.add('nevj','negro',Malla().caja((1.55,1.10,-1.085),(.60,.008,.012),sub=1).caja((1.31,1.25,-1.07),(.02,.20,.03),sub=1))
    I=Malla(); r=np.random.default_rng(2); [I.caja((1.40+r.uniform(0,.35),1.2+r.uniform(0,.3),-1.086),(.10,.13,.004),sub=1) for _ in range(4)]; S.add('papeles','tela',I)
    S.add('repisa','madera',Malla().caja((-1.55,1.62,-1.58),(1.1,.03,.22),sub=.3)); T=Malla(); [T.cil((-1.95+i*.16,1.635,-1.58),(-1.95+i*.16,1.75,-1.58),.045,seg=10) for i in range(6)]; S.add('tarros','silla',T)
    mesa(S,'mesa',.05,.55,1.15,.72); A,P=Malla(),Malla(); silla(A,P,-.95,.55,90); silla(A,P,1.02,.60,-90); S.add('sillas','madera',A); S.add('sillasp','metal',P)
    S.add('puerta','oscura',Malla().caja((-2.27,1.0,1.2),(.05,2.0,.82),sub=.4)); S.add('manija','tubo',Malla().cil((-2.24,.98,1.5),(-2.17,.98,1.5),.018).cil((-2.18,.98,1.5),(-2.18,.98,1.39),.012))
    lampara(S,'bombillo',(.05,1.98,.55),(.09,.11,.09),(0,0,0) if dia else (62,44,24)); S.add('cable','negro',Malla().cil((.05,2.04,.55),(.05,2.35,.55),.005,seg=6)); S.mat['luz']['tinte']=[1,1,1] if dia else [3.4,2.7,1.7]
    luz(S,(1.2,1.9,-.2),.4,.62,.66,.70) if dia else luz(S,(.05,1.95,.55),.05,1.05,.70,.38)
    if dia: luz(S,(0,2.0,3.0),.4,.75,.76,.74)
    else: luz(S,(1.4,1.5,-1.5),.2,.02,.03,.06)
    S.mat['ciu']=dict(tex='ciu_dia' if dia else 'ciu_noche',esc=1,rug=1,esp=0,bump=0,tinte=[1,1,1]); S.add('ciudad','ciu',Malla().grid(np.array([[[-9,-1.5,-9],[-9,5,-9]],[[9,-1.5,-9],[9,5,-9]]],float),np.array([[[0,0],[0,1]],[[.6,0],[.6,1]]],float)),emi=(0,0,0),sin_sombra=1,lejos=1)
    S.cielo=SO((-.35,.42,-.84),(5.2,4.3,3.2),(1.6,1.75,1.95),(2.1,2.05,1.95),br=.6) if dia else SO((-.3,.6,-.7),(.02,.03,.05),(.012,.018,.035),(.03,.03,.04)); fin(S,(-2.1,2.1),(-1.5,3.4),2.2,spp,(0,1.3,1.2))
# ---------- bus urbano: pasillo largo en x, ventanas al fondo y al frente
def bus(k,spp):
    S=base('bus_'+k,pared=(.95,.96,.98),piso=(.42,.44,.47)); x0,x1,z0,z1,h=-3.6,3.6,-1.22,1.22,2.12
    S.mat['piso'].update(tex='negro',esc=1,rug=.7,tinte=[4,4.1,4.4]); S.panel('piso','piso',(x0,0,z1),(x1-x0,0,0),(0,0,z0-z1),.07); S.panel('techo','pared',(x0,h,z0),(x1-x0,0,0),(0,0,z1-z0),.08); S.panel('f1','pared',(x0,0,z0),(x1-x0,0,0),(0,.86,0),.07); S.panel('f2','pared',(x0,1.72,z0),(x1-x0,0,0),(0,h-1.72,0),.07); S.panel('d1','pared',(x1,0,z1),(x0-x1,0,0),(0,.86,0),.1); S.panel('d2','pared',(x1,1.72,z1),(x0-x1,0,0),(0,h-1.72,0),.1); S.panel('ti','pared',(x0,0,z1),(0,0,z0-z1),(0,h,0),.09); S.panel('td','pared',(x1,0,z0),(0,0,z1-z0),(0,h,0),.09)
    M=Malla(); 
    for z in(z0,z1):
        for x in np.arange(x0,x1+.01,1.2): M.caja((x,1.29,z),(.09,.86,.05),sub=.3)
        M.caja((0,.87,z),(x1-x0,.05,.07),sub=.4); M.caja((0,1.71,z),(x1-x0,.05,.07),sub=.4)
    S.add('marcos','negro',M); T=Malla()
    for z in(-.36,.36): T.cil((x0,1.86,z),(x1,1.86,z),.017,seg=9,sub=24)
    for x in(-1.8,.6,2.7): T.cil((x,0,-.36),(x,h,-.36),.017,seg=9,sub=10)
    S.add('barandas','amar' if 0 else 'tubo',T); S.mat['tubo']['tinte']=[1.5,1.15,.25]
    A,P=Malla(),Malla()
    for x in(-3.0,-2.1,-1.2,-.3,.6,1.5,2.4):
        for z in(-.98,-.55): A.caja((x,.45,z),(.42,.07,.41),sub=.14,bis=.02); A.caja((x-.21,.80,z),(.06,.66,.41),sub=.16,bis=.02); P.caja((x,.21,z),(.05,.42,.3),sub=.3)
        if x!=.6 and x!=-.3: A.caja((x,.45,.98),(.42,.07,.41),sub=.14,bis=.02); A.caja((x-.21,.80,.98),(.06,.66,.41),sub=.16,bis=.02); P.caja((x,.21,.98),(.05,.42,.3),sub=.3)
    S.add('asientos','silla',A); S.add('asientosp','metal',P); 
    n=dict(noche=((.02,.03,.06),(.06,.055,.06),(.03,.03,.04),(9,9.6,9.2)),dia=((1.3,1.42,1.55),(1.5,1.5,1.5),(3.0,2.8,2.4),(0,0,0)),tarde=((.75,.80,1.0),(1.9,1.25,.80),(4.2,2.5,1.25),(0,0,0)))[k]
    for x in(-2.4,0,2.4): lampara(S,f'tubo{x}',(x,2.10,0),(1.1,.03,.12),n[3])
    [luz(S,(x,2.02,0),.12,*((.42,.47,.45) if k=='noche' else (.10,.11,.12) if k=='dia' else (.09,.07,.07))) for x in(-2.6,-1,.6,2.2)]
    S.mat['luz']['tinte']=[2.6,2.75,2.65] if k=='noche' else [1.1,1.1,1.1]
    S.mat['ciu']=dict(tex='ciu_'+k,esc=1,rug=1,esp=0,bump=0,tinte=[1.,1.,1.]); 
    for i,zz in enumerate((-7.5,7.5)): G=np.array([[[a,-1.6,zz],[a,4.4,zz]] for a in np.linspace(-24,48,13)],float); U=np.array([[[a/24,0],[a/24,1]] for a in np.linspace(-24,48,13)],float); S.add(f'afuera{i}','ciu',Malla().grid(G,U,flip=i>0),sin_sombra=1,lejos=1)
    S.mat['via']=dict(tex='asfalto',esc=.5,rug=1,esp=0,bump=0,tinte=[.05,.055,.07] if k=='noche' else [.9,.9,.92] if k=='dia' else [.8,.6,.5]); [S.add(f'via{i}','via',Malla().caja((0,-1.62,z),(80,.05,6.4),sub=.3),sin_sombra=1,lejos=1) for i,z in enumerate((-4.6,4.6))]
    S.cielo=SO((-.45,.36,-.82) if k!='tarde' else (.50,.22,-.84),n[2],n[0],n[1]); fin(S,(-3.4,3.4),(-1.1,1.1),2.0,spp,(0,1.3,.2))
# ---------- cuarto de Brayan
def cuarto(k,spp):
    S=base('cuarto_'+k,pared=(.72,.80,.92),piso=(.70,.58,.46)); cuarto_caja(S,-2.0,2.0,-1.6,3.4,2.3,.06,('fondo',.55,1.75,.95,1.85))
    S.add('cama','oscura',Malla().caja((-1.0,.18,-.62),(1.95,.22,.98),sub=.2).caja((-1.96,.48,-.62),(.06,.90,.98),sub=.2)); S.add('colchon','blanco',Malla().caja((-1.0,.37,-.62),(1.90,.17,.94),sub=.12,bis=.04)); S.add('almohada','tela',Malla().caja((-1.68,.49,-.62),(.36,.12,.62),sub=.08,bis=.05)); S.mat['cobija']=dict(tex='tela',esc=2,rug=.95,esp=.01,bump=.3,tinte=[.46,.62,.95])
    x=np.linspace(-1.35,-.18,14); z=np.linspace(-1.12,-.10,14); X,Zz=np.meshgrid(x,z,indexing='ij'); Y=.475+.14*np.exp(-((Zz+.62)/.20)**2)*(.75+.25*np.sin(X*3))+.008*np.sin(X*23+Zz*9); Y=np.where((Zz<-1.07)|(Zz>-.15),.36,Y); S.add('cobija','cobija',Malla().grid(np.stack([X,Y,Zz],-1),flip=True))
    S.add('nochero','madera',Malla().caja((.30,.26,-1.30),(.46,.52,.42),sub=.15,bis=.006)); S.add('cajon','oscura',Malla().caja((.30,.38,-1.08),(.38,.15,.015),sub=.2)); S.add('escr','madera',Malla().caja((1.55,.72,-.95),(.70,.03,1.1),sub=.15).caja((1.86,.36,-.95),(.04,.72,1.0),sub=.3).caja((1.24,.36,-1.47),(.04,.72,.04),sub=.4).caja((1.24,.36,-.43),(.04,.72,.04),sub=.4))
    r=np.random.default_rng(3); L=Malla(); [L.caja((1.72,.76+i*.035,-1.20),(.22-.01*i,.03,.16),sub=1,rot=r.uniform(-.2,.2)) for i in range(5)]; S.add('libros','silla',L); D=Malla(); [D.caja((-1.35+i*.30,1.52+.08*(i%2),-1.592),(.21,.15,.006),sub=1) for i in range(3)]; S.add('dibujos','blanco',D)
    S.add('marcoesp','oscura',Malla().caja((1.985,1.18,.75),(.03,1.42,.62),sub=.3)); S.add('espejo','espejo',Malla().rect((1.965,.52,.49),(0,0,.52),(0,1.32,0),3,6))
    S.add('puerta','oscura',Malla().caja((1.985,1.0,2.3),(.05,2.0,.84),sub=.4)); S.add('dintel','marco',Malla().caja((-1.965,1.75,2.0),(.14,.12,1.0),sub=.2).caja((-1.985,.92,1.52),(.10,1.84,.08),sub=.3).caja((-1.985,.92,2.48),(.10,1.84,.08),sub=.3)); S.add('hueco','negro',Malla().caja((-1.996,.85,2.0),(.01,1.70,.88),sub=.4))
    noc=k=='noche'; lampara(S,'lampara',(.32,.72,-1.34),(.13,.16,.13),(26,17,8) if noc else (0,0,0)); S.add('pie','negro',Malla().cil((.32,.52,-1.34),(.32,.64,-1.34),.02)); S.mat['luz']['tinte']=[3.0,2.1,1.1] if noc else [.9,.88,.8]
    luz(S,(.32,.90,-1.22),.06,.42,.26,.12) if noc else luz(S,(.7,1.9,-.1),.4,.62,.64,.68)
    luz(S,(1.0,1.7,-.3),.4,.05,.08,.15) if noc else luz(S,(-.6,2.0,2.8),.4,.55,.58,.62)
    if noc: luz(S,(-.5,2.0,3.0),.4,.05,.075,.13)
    S.mat['ciu']=dict(tex='ciu_noche' if noc else 'ciu_dia',esc=1,rug=1,esp=0,bump=0,tinte=[1.4,1.4,1.5] if noc else [1,1,1]); S.add('ciudad','ciu',Malla().grid(np.array([[[-9,-1.5,-9],[-9,5,-9]],[[9,-1.5,-9],[9,5,-9]]],float),np.array([[[.3,0],[.3,1]],[[.9,0],[.9,1]]],float)),sin_sombra=1,lejos=1)
    S.cielo=SO((-.3,.5,-.8),(.10,.13,.22),(.05,.075,.14),(.10,.10,.14)) if noc else SO((.30,.40,-.86),(6.0,4.6,3.1),(1.3,1.5,1.85),(2.0,1.9,1.8),br=.6); fin(S,(-1.85,1.85),(-1.4,3.2),2.1,spp,(0,1.2,1.0))
# ---------- salón
def salon(spp):
    S=base('salon',pared=(.86,.90,.92),piso=(.80,.78,.74)); cuarto_caja(S,-3.6,3.6,-3.2,3.4,2.75,.08,('izq',.7,5.6,1.0,2.3)); S.add('tablero','tablero',Malla().add([(3.55,.95,-1.7),(3.55,.95,1.1),(3.55,2.1,1.1),(3.55,2.1,-1.7)],np.tile([-1.,0,0],(4,1)),[(0,0),(1,0),(1,1),(0,1)],[[0,2,1],[0,3,2]])); S.add('tabm','madera',Malla().caja((3.585,1.52,-.3),(.03,1.25,2.9),sub=.4))
    A,P,T,Q=Malla(),Malla(),Malla(),Malla()
    for i,x in enumerate((-2.2,-.9,.4,1.7)):
        for j,z in enumerate((-2.1,-.8,.5)): silla(A,P,x,z,90); T.caja((x+.52,.71,z),(.44,.03,.56),sub=.14,bis=.006); [Q.cil((x+.52+a*.19,0,z+b*.24),(x+.52+a*.19,.70,z+b*.24),.013,seg=7,sub=3) for a in(-1,1) for b in(-1,1)]
    S.add('sillas','silla',A); S.add('sillasp','metal',P); S.add('pupitres','madera',T); S.add('pupitresp','metal',Q); S.add('puerta','oscura',Malla().caja((2.4,1.05,-3.17),(.92,2.1,.05),sub=.4)); C=Malla(); [C.caja((-2.4+i*1.0,1.75,-3.19),(.62,.44,.008),sub=1) for i in range(3)]; S.add('carteles','tela',C)
    for x in(-1.8,1.4): lampara(S,f't{x}',(x,2.72,-.6),(1.2,.04,.16),(5,5.2,5.1))
    [luz(S,(x,2.6,z),.2,.62,.68,.70) for x in(-2.2,0,2.2) for z in(-1.6,1.2)]; [luz(S,(-3.3,1.7,z),.3,.40,.45,.52) for z in(-1.2,1.2)]
    S.mat['luz']['tinte']=[1.6,1.65,1.6]; S.mat['ciu']=dict(tex='ciu_dia',esc=1,rug=1,esp=0,bump=0,tinte=[1.1,1.1,1.12]); S.add('ciudad','ciu',Malla().grid(np.array([[[-12,-2,12],[-12,7,12]],[[-12,-2,-12],[-12,7,-12]]],float),np.array([[[0,0],[0,1]],[[.8,0],[.8,1]]],float)),sin_sombra=1,lejos=1); S.cielo=SO((-.8,.5,.2),(1.0,.95,.88),(1.5,1.65,1.8),(1.7,1.7,1.7)); fin(S,(-3.4,3.4),(-3,3.2),2.5,spp,(0,1.4,.5))
# ---------- oficina de coordinación, con vidrio al pasillo
def oficina(spp):
    S=base('oficina',pared=(.93,.90,.80),piso=(.76,.72,.66)); cuarto_caja(S,-2.2,2.2,-1.8,3.2,2.5,.07,('fondo',2.5,4.0,1.0,2.05)); mesa(S,'mesa',0,.15,1.55,.75,.75,'oscura','negro'); S.add('frentem','oscura',Malla().caja((0,.40,-.16),(1.45,.62,.02),sub=.3))
    S.add('archivo','metal',Malla().caja((-1.85,.68,-1.45),(.50,1.36,.55),sub=.3,bis=.01)); J=Malla(); [J.caja((-1.85,.35+i*.34,-1.17),(.46,.012,.012),sub=1).caja((-1.85,.50+i*.34,-1.165),(.14,.02,.02),sub=1) for i in range(3)]; S.add('arj','negro',J); S.add('cuadro','oscura',Malla().caja((-.85,1.70,-1.785),(.62,.46,.02),sub=.3)); S.add('cuadro2','blanco',Malla().caja((-.85,1.70,-1.772),(.54,.38,.01),sub=.3)); S.add('banda','tela',Malla().caja((-.25,1.65,-1.785),(.30,.42,.006),sub=.3))
    A,P=Malla(),Malla(); silla(A,P,-1.35,-.55,40); S.add('sillas','silla',A); S.add('sillasp','metal',P); S.add('pasillo','pared',Malla().caja((1.05,1.3,-4.2),(6,2.6,.05),sub=.4)); S.add('pasillop','piso',Malla().rect((-2,0,-1.85),(6,0,0),(0,0,-2.4),8,4)); S.add('locker','silla',Malla().caja((1.6,.9,-4.0),(2.4,1.8,.35),sub=.3)); S.add('vid','vidrio',Malla().caja((-1.9,-9,0),(.1,.1,.1)))
    lampara(S,'tubo',(0,2.46,.4),(1.2,.04,.20),(12,12.6,11.6)); lampara(S,'tubo2',(1.2,2.58,-3.0),(1.2,.04,.16),(9,9.6,10)); S.add('techop','marco',Malla().caja((1.05,2.62,-3.0),(6,.03,2.4),sub=.6)); luz(S,(0,2.36,.4),.25,1.55,1.68,1.52); luz(S,(1.2,2.4,-3.0),.3,1.1,1.2,1.25); luz(S,(0,1.9,3.0),.4,.35,.38,.38); S.mat['luz']['tinte']=[2.2,2.3,2.1]; S.cielo=SO((-.8,.5,.2),(.05,.05,.05),(.12,.13,.14),(.12,.12,.12)); fin(S,(-2,2.2),(-3.8,3),2.3,spp,(0,1.3,1.4))
# ---------- entrada: portón, mesa de requisa. nuevo=otro colegio
def entrada(nuevo,spp):
    S=base('entrada_'+('nueva' if nuevo else 'vieja'),pared=(.95,1.0,1.06) if nuevo else (1,.80,.62)); S.panel('piso','concreto',(-7,0,6),(14,0,0),(0,0,-8.2),.07); y=3.1; g0,g1=-.1,2.5
    mt='pared' if nuevo else 'ladrillo'; S.panel('m1',mt,(-7,0,-2.2),(7+g0,0,0),(0,y,0),.06); S.panel('m2',mt,(g1,0,-2.2),(7-g1,0,0),(0,y,0),.06); S.add('viga','concreto',Malla().caja(((g0+g1)/2,2.75,-2.3),(g1-g0+.5,.55,.35),sub=.25)); S.add('col','concreto',Malla().caja((g0-.1,1.4,-2.2),(.32,2.8,.32),sub=.3).caja((g1+.1,1.4,-2.2),(.32,2.8,.32),sub=.3)); S.add('remate','concreto',Malla().caja((0,y+.05,-2.25),(14,.12,.4),sub=.4))
    R=Malla(); [R.cil((g0+.05,z_,z),(g0+.05,z_+.0001+0,z),.01) for z_,z in()]; [R.cil((g0+.08,.08,-2.35-i*.14),(g0+.08,2.4,-2.35-i*.14),.014,seg=7,sub=6) for i in range(9)]; [R.cil((g0+.08,yy,-2.35),(g0+.08,yy,-3.5),.018,seg=7) for yy in(.12,1.2,2.38)]; [R.cil((g1-.08,.08,-2.35-i*.14),(g1-.08,2.4,-2.35-i*.14),.014,seg=7,sub=6) for i in range(9)]; [R.cil((g1-.08,yy,-2.35),(g1-.08,yy,-3.5),.018,seg=7) for yy in(.12,1.2,2.38)]; S.add('porton','silla' if nuevo else 'negro',R)
    S.panel('patio','concreto',(-7,0,-2.2),(16,0,0),(0,0,-12),.2); S.panel('bloque',mt,(-7,0,-11),(16,0,0),(0,5.5,0),.2); V=Malla(); [V.caja((-5.5+i*2.2,1.5+f*2.5,-10.97),(1.5,1.1,.05),sub=.6) for i in range(7) for f in(0,1)]; S.add('vents','vidrio',V); C=Malla(); [C.caja((-6+i*2.6,2.7,-10.0),(.25,.3,2.),sub=1) for i in range(6)]; C.caja((1,2.85,-10.0),(16,.14,2.2),sub=.6); S.add('losa','concreto',C); mesa(S,'mesa',-.95,-1.05,1.0,.55,.76)
    S.add('aviso','blanco',Malla().caja((-3.0,1.75,-2.17),(1.6,.75,.03),sub=.3)); S.mat['ley']=dict(tex='plano',esc=1,rug=.6,esp=.02,bump=0,tinte=[.18,.30,.24] if nuevo else [.34,.14,.12]); S.add('letras','ley',Malla().caja((-3.0,1.92,-2.15),(1.25,.10,.01)).caja((-3.0,1.74,-2.15),(.95,.05,.01)).caja((-3.0,1.60,-2.15),(1.1,.05,.01)))
    S.mat['cielo']=dict(tex='cielo_gris',esc=1,rug=1,esp=0,bump=0,tinte=[1,1,1]); cupula(S); S.cielo=SO((-.5,.62,.60),(1.3,1.12,.85) if nuevo else (.35,.36,.38),(.62,.70,.80) if nuevo else (.50,.56,.66),(.82,.82,.80) if nuevo else (.66,.69,.72),.14); S.cielo['niebla']=dict(col=(.72,.74,.76),d=180); fin(S,(-5,5),(-5,5.5),2.6,spp,(0,1.4,1.5))
def cupula(S):
    ph=np.linspace(-np.pi,np.pi,97); el=np.radians(np.linspace(-6,70,24)); D=140; Pp=np.stack([np.sin(ph)[:,None]*np.cos(el)[None],np.tile(np.sin(el)[None],(97,1)),-np.cos(ph)[:,None]*np.cos(el)[None]],-1)*D; U=np.stack(np.meshgrid(np.linspace(0,1,97),np.linspace(0,1,24),indexing='ij'),-1); S.add('cielo','cielo',Malla().grid(Pp,U),cielo=1,sin_sombra=1)
# ---------- cafetería
def cafeteria(spp):
    S=base('cafeteria',pared=(1.05,1.0,.86),piso=(.92,.86,.76)); cuarto_caja(S,-5,5,-3.6,4.2,3.0,.10,('fondo',.8,9.2,1.05,2.5))
    for i,(x,z) in enumerate(((-1.7,.3),(2.6,-1.2),(-3.4,-2.2),(1.0,2.6))):
        mesa(S,f'mesa{i}',x,z,1.9,.78,.74,'blanco','metal'); B,Q=Malla(),Malla(); 
        for s in(-1,1): B.caja((x,.44,z+s*.66),(1.8,.04,.30),sub=.2,bis=.008); [Q.cil((x+a*.75,0,z+s*.66),(x+a*.75,.43,z+s*.66),.02,seg=8,sub=2) for a in(-1,1)]
        S.add(f'banca{i}','silla',B); S.add(f'bancap{i}','metal',Q)
    S.add('barra','madera',Malla().caja((-4.5,.52,1.8),(.6,1.04,3.0),sub=.3)); S.mat['silla']['tinte']=[.85,.42,.24]; [lampara(S,f'l{x}',(x,2.96,.2),(1.4,.03,.18),(2,2,1.9)) for x in(-2.4,2.0)]; [luz(S,(x,2.8,z),.25,.75,.72,.62) for x in(-2.6,2.) for z in(-1.8,2.)]; luz(S,(0,1.8,-3.3),.5,.8,.8,.8); S.mat['luz']['tinte']=[1.4,1.36,1.25]
    S.mat['ciu']=dict(tex='ciu_dia',esc=1,rug=1,esp=0,bump=0,tinte=[1.15,1.12,1.05]); S.add('ciudad','ciu',Malla().grid(np.array([[[-80,-2,-14],[-80,8,-14]],[[80,-2,-14],[80,8,-14]]],float),np.array([[[-2,0],[-2,1]],[[3,0],[3,1]]],float)),sin_sombra=1,lejos=1); S.cielo=SO((-.38,.48,-.79),(6.0,4.9,3.4),(1.5,1.65,1.85),(2.0,1.95,1.85),br=.6); fin(S,(-4.7,4.7),(-3.4,4),2.7,spp,(0,1.4,1))
# ---------- cancha del intercolegial: gradas, malla, bus al fondo
def cancha(spp):
    S=base('cancha',pared=(1,.92,.80)); S.mat['piso'].update(tex='concreto',esc=.5,rug=.7,tinte=[.62,.80,.72]); S.panel('piso','piso',(-14,0,8),(28,0,0),(0,0,-15),.14); L=Malla(); [L.caja((x,.004,-1),(.07,.004,12),sub=1) for x in(-6,5)]; L.caja((0,.004,-3.2),(28,.004,.07),sub=1); S.add('lineas','blanco',L,sin_sombra=1)
    G=Malla(); [G.caja((-7.5,.22+i*.42,-5.2-i*.7),(9,.44,.7),sub=.5) for i in range(5)]; S.add('gradas','concreto',G); S.panel('col','ladrillo',(-14,0,-9),(30,0,0),(0,6,0),.16); S.add('techo','metal',Malla().caja((0,6.2,-8.4),(30,.2,2.4),sub=1))
    B=Malla(); B.caja((6.2,1.62,-5.6),(7.4,2.5,2.3),sub=.4,bis=.12); S.mat['bus']=dict(tex='plano',esc=1,rug=.35,esp=.06,bump=0,tinte=[.92,.62,.16]); S.add('bus','bus',B); V=Malla(); [V.caja((3.2+i*1.08,2.05,-4.44),(.96,.82,.03),sub=.4) for i in range(6)]; V.caja((9.35,1.75,-4.44),(.72,1.9,.03),sub=.5); S.add('busv','vidrio',V); R=Malla(); [R.cil((x,.44,-4.75),(x,.44,-4.40),.44,seg=22) for x in(3.9,8.3)]; S.add('llantas','negro',R)
    P=Malla(); P.cil((-1.8,0,-4.3),(-1.8,3.1,-4.3),.06,seg=10,sub=6); P.cil((-1.8,3.0,-4.3),(-1.8,3.0,-3.6),.04); S.add('poste','tubo',P); S.add('tabl','blanco',Malla().caja((-1.8,3.25,-3.55),(1.6,.95,.04),sub=.3))
    S.mat['cielo']=dict(tex='cielo_gris',esc=1,rug=1,esp=0,bump=0,tinte=[1,1,1]); cupula(S); S.cielo=SO((-.52,.60,.60),(1.5,1.3,1.0),(.60,.66,.76),(.80,.81,.80),.14); S.cielo['niebla']=dict(col=(.74,.75,.76),d=200); fin(S,(-8,8),(-4,7),2.8,spp,(0,1.4,1.5))
# ---------- andén con tienda, atardecer
def anden(spp):
    S=base('anden',pared=(1.05,.78,.52)); S.panel('piso','concreto',(-9,.0,2.0),(18,0,0),(0,0,-3.6),.08); S.add('sardinel','concreto',Malla().caja((0,-.08,2.06),(18,.16,.14),sub=.5)); S.panel('calle','asfalto',(-14,-.16,14),(28,0,0),(0,0,-12),.2); S.panel('m1','pared',(-9,0,-1.6),(7.0,0,0),(0,3.6,0),.08); S.panel('m2','pared',(1.9,0,-1.6),(7,0,0),(0,3.6,0),.08); S.panel('m3','pared',(-2.0,2.45,-1.6),(3.9,0,0),(0,1.15,0),.08); S.panel('m4','ladrillo',(-2.0,0,-1.6),(3.9,0,0),(0,.42,0),.06)
    S.add('vitrina','vidrio',Malla().rect((-2.0,.42,-1.58),(3.9,0,0),(0,2.03,0),8,5)); M=Malla(); [M.caja((x,1.43,-1.57),(.07,2.05,.07),sub=.3) for x in(-1.98,-.02,1.88)]; M.caja((-.05,.42,-1.55),(3.96,.07,.12),sub=.4); M.caja((-.05,2.46,-1.57),(3.96,.07,.08),sub=.4); S.add('marcov','madera',M); S.mat['toldo']=dict(tex='tela',esc=2,rug=.95,esp=.01,bump=.2,tinte=[1.0,.30,.22]); S.add('toldo','toldo',Malla().caja((-.05,2.72,-1.05),(4.2,.05,1.1),sub=.3)); S.add('banca','madera',Malla().caja((0,.43,-.72),(1.9,.05,.36),sub=.15,bis=.01)); P=Malla(); [P.caja((x,.21,-.72),(.06,.42,.30),sub=.2) for x in(-.75,.75)]; P.cil((3.4,0,1.5),(3.4,3.6,1.5),.05,seg=10,sub=6); S.add('patas','negro',P)
    S.add('paradero','silla',Malla().caja((3.4,2.5,1.5),(.5,.6,.04),sub=.3)); S.mat['cielo']=dict(tex='cielo_gris',esc=1,rug=1,esp=0,bump=0,tinte=[1.15,.86,.70]); cupula(S); S.cielo=SO((.62,.30,.72),(1.35,.80,.42),(.34,.38,.52),(.72,.52,.42),.08); S.cielo['niebla']=dict(col=(.92,.72,.55),d=160); fin(S,(-5,5),(-1.4,6),2.6,spp,(0,1.3,2.0))
T=dict(casa_noche=lambda n:casa(0,n),casa_dia=lambda n:casa(1,n),bus_noche=lambda n:bus('noche',n),bus_dia=lambda n:bus('dia',n),bus_tarde=lambda n:bus('tarde',n),cuarto_noche=lambda n:cuarto('noche',n),cuarto_dia=lambda n:cuarto('dia',n),salon=salon,oficina=oficina,entrada_vieja=lambda n:entrada(0,n),entrada_nueva=lambda n:entrada(1,n),cafeteria=cafeteria,cancha=cancha,anden=anden)
if __name__=='__main__':
    texturas(); spp=int(sys.argv[1])
    for k in sys.argv[2:] or T:
        import time; t=time.time(); T[k](spp); print(k,round(time.time()-t,1),'s',flush=True)
