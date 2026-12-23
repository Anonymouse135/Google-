import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from geo import *; from carro import carro,textura; import concurrent.futures as cf
def macro_piso(n=2048):
    """marcas únicas del piso: líneas de parqueo gastadas, aceite, grietas, parches. x -12..14 , z -3.2..9"""
    W,Hh=n,int(n*12.2/26); X=lambda x:(x+12)/26*W; Zz=lambda z:(z+3.2)/12.2*Hh; im=Image.new('RGB',(W,Hh),(128,128,128)); d=ImageDraw.Draw(im); L=Image.new('L',(W,Hh),0); l=ImageDraw.Draw(L); r=np.random.default_rng(8)
    for x in(-9.7,-7.2,-4.7,1.55,4.05,6.55,9.05,11.55): l.line([(X(x),Zz(-3.0)),(X(x),Zz(1.55))],fill=255,width=int(.10/26*W))
    l.line([(X(1.55),Zz(1.55)),(X(13.9),Zz(1.55))],fill=0,width=6); M=np.asarray(L.filter(ImageFilter.GaussianBlur(.7)),float)/255
    des=np.asarray(Image.fromarray(((ruido(n,1.0,81,4,500)[:Hh]>-.35)*255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)),float)/255; M=M*(.25+.62*des)
    base=np.ones((Hh,W))*.5; base+=.030*ruido(n,1.7,82,1,60)[:Hh]
    P=Image.new('L',(W,Hh),0); p=ImageDraw.Draw(P)
    for cx,cz,rr in((2.8,-1.9,.45),(2.9,-2.2,.3),(5.4,-2.0,.5),(-6,-1.8,.5),(-.9,1.0,.22),(.4,3.4,.35),(-3.0,.2,.18)):
        for _ in range(26): a,b=r.normal(0,rr*.45,2); q=rr*r.uniform(.08,.42); p.ellipse([X(cx+a-q),Zz(cz+b-q),X(cx+a+q),Zz(cz+b+q)],fill=int(r.uniform(60,150)))
    base-=np.asarray(P.filter(ImageFilter.GaussianBlur(5)),float)/255*.30
    Q=Image.new('L',(W,Hh),0); q=ImageDraw.Draw(Q); q.polygon([(X(-2.6),Zz(-1.6)),(X(-.7),Zz(-1.75)),(X(-.6),Zz(-.75)),(X(-2.5),Zz(-.6))],fill=255); base-=np.asarray(Q.filter(ImageFilter.GaussianBlur(1.5)),float)/255*.07; q=ImageDraw.Draw(Q)
    G=Image.new('L',(W,Hh),0); g=ImageDraw.Draw(G)
    def gr(x,z,a,L_,w):
        while L_>0: s=r.uniform(.04,.10); a+=r.normal(0,.38); x2,z2=x+np.cos(a)*s,z+np.sin(a)*s; g.line([(X(x),Zz(z)),(X(x2),Zz(z2))],fill=int(150+90*r.random()),width=w); x,z=x2,z2; L_-=s; 
        
    for x,z,a,L_ in((-4,-2.9,.9,4.5),(-.2,-3,1.3,3.6),(.9,2.0,.1,4.),(-3,3.2,-.3,5),(5,2.5,.4,4),(1.2,-.9,2.6,2.2),(-7,1.5,.2,4),(-1.6,1.3,.5,2.4)): gr(x,z,a,L_,2); gr(x+.4,z+.3,a+.9,L_*.35,1)
    base-=np.asarray(G.filter(ImageFilter.GaussianBlur(.6)),float)/255*.24; c=base[...,None]*np.array([1.,1.,1.]); c=c*(1-M[...,None])+np.array([.98,.95,.86])*.98*M[...,None]*1.0
    Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(f'{OUT}/macro_piso.png'); return 'macro_piso'
def macro_muro(name,n=1024,seed=90,h=256):
    """chorreados y humedad: oscuro abajo y bajo los bordes"""
    m=ruido(n,1.5,seed,1,60)[:h]; v=ruido(n,.9,seed+1,3,300)[:1]; y=np.linspace(0,1,h)[:,None]; ch=np.clip(np.tile(v,(h,1)),0,2)*np.clip(1-y*1.5,0,1)*.07; c=.5+.022*m-ch-.13*np.clip((y-.72)/.28,0,1)**1.5*(1+.3*m); Image.fromarray((np.clip(np.stack([c*1.,c*1.,c*.985],-1),0,1)*255).astype('u1')).save(f'{OUT}/{name}.png'); return name
def cielo(n=4096,h=1024):
    """cúpula nublada + cerros orientales con bruma. alto: -6° .. 70° ; ancho 360°, centro = -Z"""
    a=ruido(n,1.55,100,2,400)[:h]; b=ruido(n,1.15,101,6,700)[:h]; e=np.linspace(70,-6,h)[:,None]; esc=np.clip(e/30,.25,1); nub=.5+.5*np.tanh(.75*a+.22*b); base=np.array([.735,.755,.785])*(1-.16*np.clip(e/70,0,1))[...,None]+0; c=base*(1-.17*(1-nub)[...,None]*esc[...,None])+np.array([.07,.065,.055])*(nub[...,None]**2)*esc[...,None]; hz=np.exp(-np.clip(e,0,99)/6.5)[...,None]; c=c*(1-hz*.55)+np.array([.80,.805,.80])*hz*.55
    x=np.linspace(0,1,n); r1=ruido(n,1.25,105,3,200)[0]; r2=ruido(n,1.35,106,2,90)[1]; t=ruido(n,.9,107,6,600)[:h]
    for amp,al,off,col,br in((2.0,8.6,r2,(.45,.52,.545),.60),(1.7,6.0,r1,(.315,.385,.375),.40),(1.0,2.9,np.roll(r1,700),(.255,.315,.27),.22)):
        env=.45+.55*np.exp(-((x-.5)/.30)**2); H=(al+amp*off*.55)*env; m=np.clip((H[None]-e)*6,0,1)[...,None]; k=np.clip((H[None]-e)/al,0,1)[...,None]; q=np.array(col)*(1+.085*t[...,None])*(1-.10*k); q=q*(1-br*.7*k**.6-.12)+np.array([.70,.72,.73])*(br*.7*k**.6+.12); c=c*(1-m)+q*m
    r=np.random.default_rng(4)  # barrio en la ladera
    im=Image.fromarray((np.clip(c,0,1)*255).astype('u1')); d=ImageDraw.Draw(im); 
    for _ in range(900):
        xx=r.uniform(.28,.72); ee=abs(r.normal(0,1.05)); w=r.uniform(4,12); hh=r.uniform(4,9); k=r.random(); col=(np.array([176,128,108]) if k<.5 else np.array([196,192,182]) if k<.8 else np.array([150,150,150])); col=col*.62+np.array([176,182,186])*.38; X=xx*n; Y=(70-ee)/76*h; d.rectangle([X,Y-hh,X+w,Y],fill=tuple(int(v) for v in col)); d.line([X+2,Y-hh*.5,X+w-2,Y-hh*.5],fill=tuple(int(v*.75) for v in col))
    im.save(f'{OUT}/cielo_gris.png'); return 'cielo_gris'
def malla_reja(n=512):
    k=4; im=Image.new('LA',(n*k//2,n*k//2),(0,0)); d=ImageDraw.Draw(im); N=n*k//2; c=4; s=N/c; 
    for i in range(-c,2*c+1):
        for q in(0,1):
            a=[(i*s,0),(i*s+N,N)] if q else [(i*s,0),(i*s-N,N)]; d.line(a,fill=(118,255),width=int(s*.052)); d.line([(x-s*.012,y-s*.012) for x,y in a],fill=(176,255),width=int(s*.016))
    im=im.resize((n,n),Image.LANCZOS).convert('LA'); a=np.asarray(im); o=np.concatenate([np.repeat(a[...,:1],3,-1),a[...,1:]],-1); Image.fromarray(o).save(f'{OUT}/reja.png'); return 'reja'
def fachadas(S):
    r=np.random.default_rng(12); x=-19.; z0=-14.2; cols=['pan_crema','ladrillo','pan_verde','pan_blanco','ladrillo','pan_azul','pan_ocre','ladrillo','pan_blanco']
    vid,mar,pue,teja,cor=Malla(),Malla(),Malla(),Malla(),Malla(); 
    for i,mt in enumerate(cols):
        w=r.uniform(4.6,6.2); p=[2,3,2,3,2,2,3,2,3][i]; h=2.75*p+.25; b=Malla(); b.caja((x+w/2,h/2,z0-3),(w-.02,h,6),sub=1.2,uvs=.5); S.add(f'casa{i}',mt,b); zz=z0+.0
        cor.caja((x+w/2,h+.06,z0+.05),(w,.16,.35),sub=1.5)
        for f in range(p):
            y=2.75*f; 
            if f: cor.caja((x+w/2,y+.02,z0+.06),(w-.02,.12,.18),sub=1.5)
            if f==0:
                g=w*.50; pue.caja((x+.35+g/2,1.12,zz+.02),(g,2.24,.06),sub=.6); 
                for q in np.arange(.15,2.2,.22): pue.caja((x+.35+g/2,q,zz+.06),(g,.05,.03),sub=2)
                px=x+w-1.15; mar.caja((px,1.06,zz+.02),(.95,2.12,.07),sub=.7); vid.caja((px,1.55,zz+.06),(.42,.70,.02))
            else:
                k=2 if w>4.8 else 2
                for q in range(k):
                    cx=x+w*(q+.5)/k; ww,hh=1.35,1.25; vid.caja((cx,y+1.45,zz+.012),(ww,hh,.03),sub=.4); 
                    for a,bb,cc,dd in((0,hh/2+.04,ww+.16,.08),(0,-hh/2-.05,ww+.24,.10),(-ww/2-.04,0,.08,hh),(ww/2+.04,0,.08,hh),(0,0,.05,hh)): mar.caja((cx+a,y+1.45+bb,zz+.05),(cc,dd,.10),sub=1)
                    if (i+q)%3!=1:
                        for a in np.linspace(-ww/2+.1,ww/2-.1,7): pue.cil((cx+a,y+.86,zz+.13),(cx+a,y+2.04,zz+.13),.011,seg=5,tapas=False)
        if i in(1,4): 
            t=Malla().caja((x+w*.36,2.62,z0+.55),(w*.62,.05,1.1),sub=.5); S.add(f'toldo{i}','toldo',t)
        x+=w
    S.add('cv','vidrio',vid); S.add('cm','marco',mar); S.add('cp','porton',pue); S.add('cc','concreto',cor)
def arbol(S,x,z,h=6.5,seed=1,n=9000):
    r=np.random.default_rng(seed); T=Malla(); P=np.array([[x,0,z],[x+.05,1.2,z],[x-.04,2.4,z+.05],[x+.1,3.6,z],[x+.05,h*.8,z]]); T.tubo(P,np.array([.17,.13,.115,.09,.03]),10); C=[]
    for i in range(16): a=r.uniform(0,6.28); y=r.uniform(2.3,h*.72); L=r.uniform(1.0,2.1); p0=np.array([x,y,z]); p1=p0+[np.cos(a)*L*.5,L*.35,np.sin(a)*L*.5]; p2=p0+[np.cos(a)*L,L*.55+.2,np.sin(a)*L]; T.tubo([p0,p1,p2],np.array([.05,.032,.012]),6); C+=[p1,p2]
    S.add(f'tronco{seed}','corteza',T); L=Malla(); C=np.array(C); c=C[r.integers(0,len(C),n)]+r.normal(0,.42,(n,3)); d=r.normal(0,1,(n,3)); d/=np.linalg.norm(d,axis=1)[:,None]; q=np.cross(d,r.normal(0,1,(n,3))); q/=np.linalg.norm(q,axis=1)[:,None]; s=r.uniform(.035,.075,(n,1)); 
    p=np.stack([c-d*s,c+q*s*.5,c+d*s,c-q*s*.5],1).reshape(-1,3); nn=np.repeat(np.cross(d,q),4,0); nn=np.where(nn[:,1:2]<0,-nn,nn); L.add(p,nn,np.tile([[.1,.1],[.9,.1],[.9,.9],[.1,.9]],(n,1))*.05+np.repeat(r.random((n,2)),4,0)*.9,(np.arange(n)[:,None]*4+np.array([[0,1,2,0,2,3]])).reshape(-1,3)); S.add(f'hojas{seed}','hoja',L)
def construir(spp=160):
    with cf.ProcessPoolExecutor(4) as e:
        fs=[e.submit(f,*a) for f,a in[(asfalto,()),(concreto,()),(ladrillo,()),(ladrillo,(1024,'bloque',(.66,.63,.58))),(pintura,(1024,'panete',(.80,.76,.66))),(metal,()),(metal,(512,'porton',(.30,.36,.40))),(liso,('negro',(.03,.03,.032))),(liso,('caucho',(.075,.075,.078))),(liso,('rin',(.50,.51,.53))),(liso,('vidrio',(.10,.125,.14))),(liso,('plano',(.72,.72,.72))),
          (liso,('hoja',(.23,.30,.15),256,.045)),(liso,('corteza',(.30,.265,.225),256,.05)),(textura,('carro_plata',(.62,.645,.66),'KLR 482')),(textura,('carro_rojo',(.40,.115,.10),'BXH 917')),(textura,('carro_taxi',(.90,.68,.10),'SMT 305',True)),(textura,('carro_verde',(.17,.25,.24),'CQF 264')),(macro_piso,()),(macro_muro,('macro_muro',)),(macro_muro,('macro_col',2048,95,512)),(cielo,()),(malla_reja,())]]; [f.result() for f in fs]
    S=Set('parqueadero'); m=S.material
    m('asfalto','asfalto',.62,.62,.045,bump=.9); m('concreto','concreto',.5,.8,.03,bump=.4); m('ladrillo','ladrillo',1.0,.85,.03,bump=.8); m('bloque','bloque',1.0,.85,.03,bump=.6); m('porton','porton',1,.5,.05); m('marco','plano',1,.6,.04,tinte=(.62,.60,.56)); m('lamina','metal',.5,.42,.06,tinte=(.78,.86,.92)); m('tubo','metal',1,.38,.08); m('negro','negro',1,.9,.02); m('caucho','caucho',1,.8,.03); m('rin','rin',1,.35,.30); m('plastico','negro',1,.5,.04,tinte=(1.6,1.6,1.6)); m('vidrio','vidrio',.6,.06,.5); m('hoja','hoja',1,.7,.03,doble=1); m('corteza','corteza',2,.9,.02); m('toldo','plano',1,.8,.02,tinte=(.50,.16,.13)); m('amarillo','plano',1,.6,.04,tinte=(.95,.66,.08)); m('cable','negro',1,.7,.02)
    for k,c in dict(crema=(1,.97,.86),verde=(.72,.86,.76),blanco=(1.08,1.12,1.2),azul=(.66,.82,1.0),ocre=(1.0,.74,.48)).items(): m('pan_'+k,'panete',.5,.85,.025,bump=.3,tinte=c)
    for k in('plata','rojo','taxi','verde'): m('c_'+k,'carro_'+k,1,.12,.055,pint=1)
    m('reja','reja',2.55,.5,.03); m('cielo','cielo_gris',1,1,0); m('pasto','hoja',1,.8,.02,doble=1,tinte=(1.25,1.2,1.0))
    S.panel('piso','asfalto',(-12,0,9),(26,0,0),(0,0,-12.2),.045,macro='macro_piso'); S.panel('piso2','asfalto',(-26,-.01,26),(54,0,0),(0,0,-17),.35)
    S.panel('calle','asfalto',(-30,-.02,-6.45),(60,0,0),(0,0,-6.2),.16); S.panel('anden','concreto',(-30,.13,-3.55),(60,0,0),(0,0,-2.9),.10); S.add('sardinel','concreto',Malla().caja((0,.05,-6.47),(60,.18,.16),sub=1)); S.panel('anden2','concreto',(-30,.10,-12.65),(60,0,0),(0,0,-1.6),.25)
    # reja: muro bajo, postes, tubo, malla
    S.panel('murete','bloque',(-12,0,-3.2),(26,0,0),(0,.46,0),.035,macro='macro_muro'); S.add('mur2','concreto',Malla().caja((1,.485,-3.29),(26,.05,.24),sub=.25,bis=.008)); S.panel('murete2','bloque',(14,0,-3.38),(-26,0,0),(0,.46,0),.12)
    P=Malla(); 
    for x in np.arange(-11.6,14,2.45): P.cil((x,.5,-3.29),(x,2.62,-3.29),.030,seg=10,sub=8); P.cil((x,2.62,-3.29),(x,2.92,-3.06),.018,seg=6)
    P.cil((-12,2.58,-3.29),(14,2.58,-3.29),.024,seg=8,sub=40); P.cil((-12,.62,-3.29),(14,.62,-3.29),.014,seg=6,sub=40)
    S.add('postes','tubo',P); 
    for y,z in((2.72,-3.215),(2.82,-3.14),(2.92,-3.06)): S.add('alambre%d'%int(y*100),'tubo',Malla().tubo([[x,y+.012*np.sin(x*3.1),z] for x in np.arange(-12,14.1,.6)],.0035,5),sin_sombra=1)
    S.add('malla','reja',Malla().rect((-12,.52,-3.285),(26,0,0),(0,2.06,0),40,6),transp=1,sin_sombra=1)
    # coliseo a la izquierda (x=-8.6)
    S.panel('col_ladrillo','ladrillo',(-8.6,0,9),(0,0,-12.2),(0,3.4,0),.06,macro='macro_col'); S.panel('col_f','ladrillo',(-26,0,-3.2+.0),(17.4,0,0),(0,3.4,0),.2)
    Lm=Malla(); zz=np.arange(-3.2,9.01,.0475); yy=np.linspace(3.4,8.2,8); X=-8.52+.028*np.sin((zz-zz[0])/.19*2*np.pi); Lm.grid(np.stack([np.tile(X[:,None],(1,8)),np.tile(yy[None],(len(zz),1)),np.tile(zz[:,None],(1,8))],-1),np.stack(np.meshgrid(zz*.5,yy*.5,indexing='ij'),-1)); S.add('col_lamina','lamina',Lm); S.add('col_viga','concreto',Malla().caja((-8.55,3.42,2.9),(.34,.26,12.3),sub=.4,bis=.01).caja((-8.55,.10,2.9),(.24,.20,12.3),sub=.4)); S.add('col_techo','lamina',Malla().caja((-9.0,8.3,2.9),(1.5,.16,12.8),sub=1))
    S.add('col_puerta','porton',Malla().caja((-8.56,1.15,-1.2),(.10,2.3,1.9),sub=.3).caja((-8.50,1.15,-1.2),(.03,2.3,.05),sub=.4)); B=Malla(); [B.cil((-8.45,0,z),(-8.45,7.9,z),.055,seg=10,sub=14) for z in(.9,5.6)]; S.add('bajante','tubo',B)
    # vecino a la derecha
    b=Malla().caja((16.4,3.2,-.2),(4.6,6.4,6.2),sub=.9); S.add('vecino','ladrillo',b); S.add('atras','bloque',Malla().caja((0,2.6,19),(50,5.2,1),sub=2.5))
    carro(S,'carA','c_plata',1.95+.835,-1.05,0.,2); carro(S,'carB','c_rojo',5.32,-1.15,.02); carro(S,'carC','c_verde',-6.0,-1.05,.015); carro(S,'taxi','c_taxi',-8.2,-7.6,np.pi/2); carro(S,'carD','c_plata',10.2,-1.1,-.02); carro(S,'carE','c_rojo',7.8,-11.4,-np.pi/2)
    fachadas(S); arbol(S,-3.4,-5.9,6.8,1); arbol(S,8.6,-5.9,6.2,2)
    # poste de luz y cables colgados
    Po=Malla().cil((3.9,.1,-6.1),(3.9,8.6,-6.1),.15,.10,seg=14,sub=10); Po.caja((3.9,7.7,-6.1),(1.7,.10,.10)); S.add('poste','concreto',Po); Ca=Malla(); 
    for k,(y,dz) in enumerate(((7.8,-.6),(7.8,0),(7.8,.6),(7.1,.1),(6.8,.12),(6.65,.08))): 
        for a,b_ in((-26,3.9),(3.9,30)): t=np.linspace(0,1,26); Ca.tubo(np.stack([a+(b_-a)*t,y-(1.0+.18*k)*4*t*(1-t)*.55,np.full(26,-6.1+dz*(.2 if y<7.5 else 1))],1),.012 if y>7.5 else .018,5)
    S.add('cables','cable',Ca,sin_sombra=1); Tr=Malla().cil((4.25,6.2,-6.1),(4.25,7.1,-6.1),.22,seg=16); S.add('transf','tubo',Tr)
    # bolardos, topellantas, caneca, hojas, maleza
    Bo=Malla(); [Bo.cil((x,0,2.35),(x,.92,2.35),.055,seg=14,sub=4) for x in(-3.3,)]; S.add('bolardo','amarillo',Bo); To=Malla(); [To.caja((x,.065,-2.72),(1.5,.13,.17),sub=.2,bis=.02) for x in(-6.,2.8,5.3,7.8,10.3)]; S.add('topes','concreto',To)
    S.add('caneca','porton',Malla().cil((-2.75,.02,-2.8),(-2.75,.82,-2.8),.25,.29,seg=20,sub=5).cil((-2.75,.82,-2.8),(-2.75,.86,-2.8),.31,seg=20))
    r=np.random.default_rng(9); H=Malla(); n=420; xx=np.r_[r.uniform(-11,13,300),r.normal(-3.4,1.5,120)]; zf=np.r_[-3.12+np.abs(r.normal(0,.5,300))**1.5*1.3,-3.1+np.abs(r.normal(0,.9,120))]; a=r.uniform(0,6.28,n); s=r.uniform(.018,.04,n)
    c=np.stack([xx,np.full(n,.006),zf],1); d=np.stack([np.cos(a),r.uniform(-.1,.25,n),np.sin(a)],1); q=np.stack([-np.sin(a),r.uniform(0,.3,n),np.cos(a)],1); p=np.stack([c-d*s[:,None],c+q*s[:,None]*.5,c+d*s[:,None],c-q*s[:,None]*.5],1).reshape(-1,3); p[:,1]=np.maximum(p[:,1],.003); H.add(p,np.tile([0,1,0],(4*n,1)),np.repeat(r.random((n,2)),4,0),(np.arange(n)[:,None]*4+np.array([[0,2,1,0,3,2]])).reshape(-1,3)); m('seca','hoja',1,.9,.02,doble=1,tinte=(2.1,1.25,.75)); S.add('hojas_piso','seca',H,sin_sombra=1)
    Mz=Malla(); 
    for x0 in r.uniform(-11,13,46):
        for _ in range(9): aa=r.uniform(0,6.28); hh=r.uniform(.05,.19); b0=np.array([x0+r.normal(0,.05),0,-3.17+abs(r.normal(0,.02))]); dd=np.array([np.cos(aa)*.05,hh,abs(np.sin(aa))*.07]); w=np.array([.005,0,.002]); Mz.add([b0-w,b0+w,b0+dd],np.tile([0,.7,.7],(3,1)),np.full((3,2),r.random()),[[0,1,2]])
    S.add('maleza','pasto',Mz,sin_sombra=1)
    # cúpula del cielo
    ph=np.linspace(-np.pi,np.pi,97); el=np.radians(np.linspace(-6,70,24)); D=140; Pp=np.stack([np.sin(ph)[:,None]*np.cos(el)[None],np.tile(np.sin(el)[None],(97,1)),-np.cos(ph)[:,None]*np.cos(el)[None]],-1)*D; U=np.stack(np.meshgrid(np.linspace(0,1,97),np.linspace(0,1,24),indexing='ij'),-1); S.add('cielo','cielo',Malla().grid(Pp,U),cielo=1,sin_sombra=1)
    S.cielo=dict(cenit=(.60,.655,.74),horizonte=(.80,.82,.83),suelo=(.20,.19,.18),dir=(-.52,.74,.42),clave=(.62,.585,.52),ang=.20,brillo=.35); S.niebla=(.72,.745,.77)
    S.cielo['niebla']=dict(col=(.56,.585,.61),d=85); S.hornear(spp,sondas=((-8,13,29),(.15,2.55,5),(-7,8,21)),env=(1.0,1.1,1.6))
if __name__=='__main__': import time; t=time.time(); construir(int(sys.argv[1]) if len(sys.argv)>1 else 48); print('s',round(time.time()-t,1)); print(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))/1e6,'MB')
