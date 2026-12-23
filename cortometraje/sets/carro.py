"""Carro compacto original: carrocería por secciones + textura pintada (puertas, vidrios, farolas, polvo)."""
from geo import *; from PIL import ImageFont
F='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
Z=[-1.96,-1.93,-1.85,-1.7,-1.5,-1.3,-1.0,-.7,-.4,0,.3,.5,.75,1.0,1.1,1.3,1.5,1.7,1.84,1.92,1.955]
BELT=[.80,.93,.98,.985,.98,.975,.97,.96,.955,.945,.94,.935,.93,.925,.905,.885,.86,.83,.795,.765,.735]
ROOF=[.80,.94,1.03,1.22,1.36,1.41,1.445,1.46,1.465,1.455,1.41,1.33,1.16,.955,.93,.91,.885,.855,.82,.79,.755]
WID=[.70,.755,.79,.815,.828,.832,.835,.835,.835,.835,.835,.833,.83,.826,.823,.818,.81,.80,.785,.77,.745]
SILL=[.42,.30,.25,.235,.23,.22,.21,.205,.20,.20,.20,.20,.205,.21,.215,.22,.22,.22,.22,.225,.245]
RU=(-1.24,1.20)
def textura(name,col,placa='KLR 482',taxi=False):
    k=2; W,Hs,Ht,Hf=2048*k,768*k,832*k,448*k; im=Image.new('RGB',(W,2048*k),tuple(int(255*c) for c in col)); esp=Image.new('L',(W,2048*k),90); d=ImageDraw.Draw(im); e=ImageDraw.Draw(esp)
    lc=tuple(int(255*c*.30) for c in col); hi=tuple(min(255,int(255*c*1.18+8)) for c in col); vid=(26,31,34); gom=(22,22,23); S=512*k
    zx=lambda z:(z+2)*S; yy=lambda y:Hs-y*S*.985
    # ---- costado: z -> x, y -> alto
    g=[(-1.52,.985),(-1.30,1.335),(-.75,1.385),(-.05,1.385),(.34,1.325),(.93,.965)]; q=[(zx(z),yy(y)) for z,y in g]; d.polygon(q,fill=gom); g2=[(-1.42,1.005),(-1.26,1.305),(-.74,1.355),(-.05,1.355),(.31,1.30),(.82,.985)]
    def rec(a,b): # vidrio entre dos z
        P=[]; top=lambda z:np.interp(z,[-1.42,-1.26,-.74,-.05,.31,.82],[1.005,1.305,1.355,1.355,1.30,.985]); zz=np.linspace(a,b,24); P=[(zx(z),yy(1.0)) for z in zz]+[(zx(z),yy(max(1.0,top(z)))) for z in zz[::-1]]; d.polygon(P,fill=vid); e.polygon(P,fill=235)
        d.line([(zx(a+(b-a)*.2),yy(1.02)),(zx(a+(b-a)*.42),yy(1.28))],fill=(44,52,56),width=26*k)
    rec(-1.42,-1.02); rec(-.98,-.27); rec(-.20,.82)
    for z,y0,y1 in((-1.0,.42,1.36),(-.235,.27,1.375)): d.line([(zx(z),yy(y0)),(zx(z),yy(y1))],fill=lc,width=5*k); d.line([(zx(z)+5*k,yy(y0)),(zx(z)+5*k,yy(min(y1,.96)))],fill=hi,width=2*k)
    d.line([(zx(.90),yy(.27)),(zx(.88),yy(.62)),(zx(.80),yy(.95))],fill=lc,width=5*k); d.line([(zx(-1.0),yy(.42)),(zx(-.93),yy(.30)),(zx(-.86),yy(.27)),(zx(.90),yy(.27))],fill=lc,width=5*k)
    for a in np.linspace(-1.9,1.86,2): pass
    d.line([(zx(-1.88),yy(.80)),(zx(-.5),yy(.815)),(zx(1.0),yy(.79)),(zx(1.80),yy(.70))],fill=tuple(int(c*.78) for c in im.getpixel((5,int(yy(.5))))),width=7*k); d.line([(zx(-1.88),yy(.812)),(zx(-.5),yy(.827)),(zx(1.0),yy(.802)),(zx(1.80),yy(.712))],fill=hi,width=4*k)
    d.rectangle([zx(-.90),yy(.52),zx(.84),yy(.455)],fill=(40,41,43)); d.rectangle([zx(-2),yy(.27),zx(2),yy(0)],fill=(34,35,36)); d.rectangle([zx(1.5),yy(.42),zx(2),yy(.2)],fill=(46,47,49)); d.rectangle([zx(-2),yy(.44),zx(-1.60),yy(.2)],fill=(46,47,49))
    for z in(-.86,-.10): d.rounded_rectangle([zx(z),yy(.845),zx(z+.17),yy(.805)],8*k,fill=lc)
    d.polygon([(zx(1.62),yy(.70)),(zx(1.95),yy(.64)),(zx(1.95),yy(.52)),(zx(1.74),yy(.55))],fill=(196,202,204)); e.polygon([(zx(1.62),yy(.70)),(zx(1.95),yy(.64)),(zx(1.95),yy(.52)),(zx(1.74),yy(.55))],fill=235); d.rectangle([zx(1.60),yy(.665),zx(1.66),yy(.625)],fill=(196,110,40))
    d.polygon([(zx(-1.96),yy(.93)),(zx(-1.80),yy(.95)),(zx(-1.76),yy(.66)),(zx(-1.96),yy(.62))],fill=(120,24,24)); d.rounded_rectangle([zx(-1.48),yy(.90),zx(-1.33),yy(.76)],10*k,outline=lc,width=4*k)
    for z in RU: 
        r=.372; d.ellipse([zx(z)-r*S-7*k,yy(.30)-r*S-7*k,zx(z)+r*S+7*k,yy(.30)+r*S+7*k],fill=(38,39,41)); d.ellipse([zx(z)-r*S,yy(.30)-r*S,zx(z)+r*S,yy(.30)+r*S],fill=(6,6,7)); e.ellipse([zx(z)-r*S,yy(.30)-r*S,zx(z)+r*S,yy(.30)+r*S],fill=0)
    # ---- arriba: z -> x, x -> alto
    oy=Hs; xx=lambda x:oy+(x+.8125)*S; bl=lambda a,b,c,dd,f,s=235:(d.polygon([(zx(a),xx(-c)),(zx(b),xx(-dd)),(zx(b),xx(dd)),(zx(a),xx(c))],fill=f),e.polygon([(zx(a),xx(-c)),(zx(b),xx(-dd)),(zx(b),xx(dd)),(zx(a),xx(c))],fill=s))
    bl(.36,1.03,.58,.70,gom,90); bl(.40,.975,.545,.655,vid); bl(-1.80,-1.36,.66,.56,gom,90); bl(-1.77,-1.40,.62,.525,vid)
    for a in(-.42,.10): d.line([(zx(.95),xx(a)),(zx(.86),xx(a+.42))],fill=(14,14,15),width=9*k)
    d.line([(zx(1.06),xx(-.70)),(zx(1.86),xx(-.58))],fill=lc,width=5*k); d.line([(zx(1.06),xx(.70)),(zx(1.86),xx(.58))],fill=lc,width=5*k); d.line([(zx(1.86),xx(-.58)),(zx(1.86),xx(.58))],fill=lc,width=5*k)
    for a in(-.3,.3): d.line([(zx(1.10),xx(a)),(zx(1.80),xx(a*.8))],fill=hi,width=6*k)
    # ---- frente y cola: x -> x, y -> alto
    oy=Hs+Ht; fx=lambda x,o:o+(x+1)*S; fy=lambda y:oy+(1.0-y)*448*k/1.0
    for o,fr in((0,1),(W//2,0)):
        d.rectangle([fx(-1,o),fy(.46),fx(1,o)-1,fy(0)],fill=(46,47,49)); d.rectangle([fx(-1,o),fy(.27),fx(1,o)-1,fy(0)],fill=(26,26,27))
        if fr:
            d.rounded_rectangle([fx(-.36,o),fy(.665),fx(.36,o),fy(.575)],14*k,fill=(20,20,21)); 
            for y in(.60,.62,.64): d.line([(fx(-.34,o),fy(y)),(fx(.34,o),fy(y))],fill=(70,72,74),width=3*k)
            d.ellipse([fx(-.05,o),fy(.652),fx(.05,o),fy(.590)],fill=(170,174,176)); d.rounded_rectangle([fx(-.42,o),fy(.36),fx(.42,o),fy(.29)],10*k,fill=(14,14,15))
            for s in(-1,1):
                a,b=sorted((fx(s*.40,o),fx(s*.70,o))); d.rounded_rectangle([a,fy(.685),b,fy(.555)],24*k,fill=(58,62,64)); d.rounded_rectangle([a+7*k,fy(.675),b-7*k,fy(.565)],18*k,fill=(150,157,160)); e.rounded_rectangle([a,fy(.685),b,fy(.555)],24*k,fill=235); c=(a+b)/2; d.ellipse([c-26*k,fy(.655),c+26*k,fy(.655)+44*k],fill=(222,226,226)); d.ellipse([c-11*k,fy(.640),c+11*k,fy(.640)+24*k],fill=(246,246,242)); a,b=sorted((fx(s*.50,o),fx(s*.60,o))); d.ellipse([a,fy(.36),b,fy(.29)],fill=(170,176,178))
        else:
            for s in(-1,1): a,b=sorted((fx(s*.55,o),fx(s*.76,o))); d.rounded_rectangle([a,fy(.93),b,fy(.64)],12*k,fill=(132,26,26)); e.rounded_rectangle([a,fy(.93),b,fy(.64)],12*k,fill=220)
        y0=.475 if fr else .74; d.rounded_rectangle([fx(-.165,o),fy(y0+.075),fx(.165,o),fy(y0-.075)],6*k,fill=(236,190,40)); d.rounded_rectangle([fx(-.158,o),fy(y0+.068),fx(.158,o),fy(y0-.068)],5*k,outline=(20,20,20),width=3*k)
        t=ImageFont.truetype(F,44*k); w=d.textlength(placa,t); d.text((fx(0,o)-w/2,fy(y0+.058)),placa,font=t,fill=(18,18,18)); t=ImageFont.truetype(F,12*k); w=d.textlength('BOGOTA D.C.',t); d.text((fx(0,o)-w/2,fy(y0-.034)),'BOGOTA D.C.',font=t,fill=(18,18,18))
    im=im.resize((2048,2048),Image.LANCZOS); esp=esp.resize((2048,2048),Image.LANCZOS); a=np.asarray(im,float)/255; A=np.asarray(esp,float)/255
    # polvo y mugre: más abajo, más sucio; gotas secas
    n=ruido(2048,1.4,71,2,300)*.5+ruido(2048,.5,72,20,400)*.5; y=np.linspace(1.5,0,768); pol=np.zeros((2048,2048)); pol[:768]=np.clip((.75-y)/.75,0,1)[:,None]**1.4*.55; pol[768:1600]=.10; pol[1600:]=np.tile(np.clip((.7-np.linspace(1,0,448))/.7,0,1)[:,None],(1,2048))*.45; pol=np.clip(pol*(1+.45*n)+.03*(n>1.2),0,.75); mk=(A>.02); pol=pol*mk
    a=a*(1-pol[...,None])+np.array([.47,.42,.35])*pol[...,None]; A=np.where(A<.01,0.004,np.clip(A*(1-pol*1.1),.02,1)); Image.fromarray(np.concatenate([a*255,A[...,None]*255],-1).astype('u1')).save(f'{OUT}/{name}.png'); return name
def carro(S,name,mat,x,z,giro=0.,detalle=1,fg=False):
    """giro en radianes; el frente mira a +Z con giro 0"""
    R=np.array([[np.cos(giro),0,np.sin(giro)],[0,1,0],[-np.sin(giro),0,np.cos(giro)]]); O=np.array([x,0,z])
    zz=np.unique(np.concatenate([np.linspace(Z[0],Z[-1],64*detalle),Z])); from scipy.interpolate import PchipInterpolator as PI
    b,r,w,si=[PI(Z,k)(zz) for k in(BELT,ROOF,WID,SILL)]; M=Malla(); rows=[]; uv=[]
    for i,zc in enumerate(zz):
        B,Ro,W,s=b[i],r[i],w[i],si[i]; cab=np.clip((Ro-B)/.30,0,1); tw=W*(1-.235*cab)-.02; P=[(W*.90,s),(W*.965,s+.03),(W*.995,s+.13),(W,(s+B)*.5),(W*.995,B-.10),(W*.978,B-.03),(W*.955,B+.004)]
        yt=Ro-.055*cab; xb=W*.945-.012*(1-cab); P+=[(xb+(tw-xb)*k,B+.006+(yt-B-.006)*k) for k in(.33,.66,1.)] if cab>.03 else [(W*.92,B+.012),(W*.88,B+.020),(W*.84,B+.026)]
        te=[(tw*.955,Ro-.022*cab),(tw*.86,Ro+.004)] if cab>.03 else [(W*.78,B+.033),(W*.68,B+.040)]; P+=te+[(te[-1][0]*k,(Ro if cab>.03 else B+.040)+.022*(1-k*k)) for k in(.75,.5,.25,0)]
        rows.append(P); 
    A=np.array(rows); 
    tz=lambda q:(q+2)/4
    for sg in(1,-1):
        P=np.stack([A[...,0]*sg,A[...,1],np.tile(zz[:,None],(1,A.shape[1]))],-1); up=np.arange(A.shape[1])>=10
        U=np.stack([tz(P[...,2]),1-(768-P[...,1]*512*.985)/2048],-1); V2=np.stack([tz(P[...,2]),1-(768+(P[...,0]+.8125)*512)/2048],-1)
        M.grid((P[:,:11]@R.T)+O,U[:,:11],flip=sg>0); M.grid((P[:,10:]@R.T)+O,V2[:,10:],flip=sg>0)
    for e,sg in((-1,1),(0,-1)):   # frente / cola
        Q=np.concatenate([A[e]*[1,1],A[e][::-1]*[-1,1]]); Q=np.concatenate([Q,Q[-1:]*[.33,1],Q[:1]*[.33,1],Q[:1]]); c=np.array([[0,(A[e][0,1]+A[e][-1,1])/2]]); 
        K=[Q*np.array([f,1])*[1,1]+(c-Q)*(1-f)*np.array([0,1]) for f in(1,.66,.33,.02)]; P=np.array([np.c_[k,np.full(len(k),zz[e]+sg*.012*(i>0))] for i,k in enumerate(K)]); U=np.stack([(P[...,0]*(1)+1)/4+(0 if sg>0 else .5),1-(1600+(1-P[...,1])*448)/2048],-1); M.grid((P@R.T)+O,U,flip=sg>0)
        
    S.add(name,mat,M,fg=fg); N=Malla(); W=.835
    N.caja(O+[0,.55,0],(1.40,.50,3.4),rot=giro); 
    for zc in RU: N.caja(O+R@[0,.42,zc],(1.52,.52,.80),rot=giro)
    S.add(name+'_bajo','negro',N,fg=fg); G=Malla(); K=Malla()
    for zc in RU:
        for s in(-1,1):
            c=lambda xx:O+R@np.array([s*xx,.305,zc]); G.cil(c(.60),c(.80),.305,seg=28,tapas=True); G.cil(c(.80),c(.815),.305,.275,seg=28,tapas=False); K.cil(c(.79),c(.812),.205,.195,seg=28); K.cil(c(.812),c(.826),.055,.045,seg=12)
            K.cil(c(.792),c(.810),.192,.186,seg=28)
            for q in range(9):   # tapa de rin con ranuras
                a=q/9*2*np.pi; h=lambda xx:O+R@np.array([s*xx,.305+.135*np.sin(a),zc+.135*np.cos(a)]); G.cil(h(.806),h(.8125),.030,seg=12)
    S.add(name+'_llanta','caucho',G,fg=fg); S.add(name+'_rin','rin',K,fg=fg); E=Malla(); Ng=Malla()
    for s in(-1,1):
        t=np.linspace(0,np.pi,13)[:,None]; g=np.linspace(0,2*np.pi,33)[None]; q=lambda v,e:np.sign(v)*np.abs(v)**e; P=np.stack([.100*q(np.sin(t),.45)*q(np.cos(g),.45),.062*q(np.sin(t),.45)*q(np.sin(g),.45),.045*q(np.cos(t),.6)*np.ones_like(g)],-1)+[s*.925,.985,.70]; E.grid((P@R.T)+O,np.full((13,33,2),[.62,1-(768-.60*512)/2048]),flip=False); Ng.cil(O+R@[s*.82,.955,.72],O+R@[s*.90,.965,.70],.018,seg=8)
        for z0 in(-.86,-.10): Ng.caja(O+R@[s*.842,.828,z0+.085],(.022,.020,.15),bis=.006,rot=giro)
    S.add(name+'_esp',mat,E,fg=fg); S.add(name+'_man','plastico',Ng,fg=fg)
