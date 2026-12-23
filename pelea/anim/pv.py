"""python3 anim/pv.py acto t0 t1 paso salida [B|V|cam] [cols] [vista] : hoja de poses por peleador o por la camara del acto"""
import sys,json,numpy as np;from PIL import Image,ImageDraw
SEG=[(0,9),(9,10),(10,11),(11,13),(13,14),(11,16),(16,17),(17,18),(11,20),(20,21),(21,22),(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8)]
n,a,b,st,out=sys.argv[1],*map(float,sys.argv[2:5]),sys.argv[5];mode=sys.argv[6] if len(sys.argv)>6 else 'cam';cols=int(sys.argv[7]) if len(sys.argv)>7 else 10;view=np.radians(float(sys.argv[8])) if len(sys.argv)>8 else 0
m=json.load(open(f'data/{n}.json'));raw=np.fromfile(f'data/{n}.bin',np.float32);D={p['name']:raw[p['off']:p['off']+int(np.prod(p['shape']))].reshape(p['shape']) for p in m['parts']}
ts=np.arange(a,b,st);rows=-(-len(ts)//cols);W=1900//cols;Hh=W if mode!='cam' else W*9//16;im=Image.new('RGB',(cols*W,rows*Hh),(240,236,228))
LEFT={1,2,3,4,15,16,17,18}
for k,t in enumerate(ts):
    i=int(round((t-m['T0'])*m['HZ']));c=Image.new('RGB',(W,Hh),(240,236,228) if k%2 else (232,228,220));d=ImageDraw.Draw(c)
    if mode=='cam':
        p,g=D['camPos'][i],D['camTgt'][i];z=p-g;z=z/np.linalg.norm(z);x=np.cross([0,1,0],z);x/=np.linalg.norm(x);y=np.cross(z,x);ro=np.radians(D['roll'][i,0]);x,y=x*np.cos(ro)+y*np.sin(ro),y*np.cos(ro)-x*np.sin(ro);f=Hh/2/np.tan(np.radians(D['fov'][i,0]/2))
        def pr(P):
            q=np.asarray(P)-p;w=-(q@z);w=np.where(w<.1,np.nan,w);return np.stack([W/2+q@x/w*f,Hh/2-q@y/w*f],-1),w
        gx=np.round(g[0]);gz=np.round(g[2])
        for u in range(-14,15,2):
            for A,B in (((gx+u,0,gz-14),(gx+u,0,gz+14)),((gx-14,0,gz+u),(gx+14,0,gz+u))):
                L=np.linspace(A,B,30);q,_=pr(L)
                for e in range(29):
                    if np.isfinite(q[e:e+2]).all() and abs(q[e:e+2]).max()<4000:d.line([*q[e],*q[e+1]],fill=(200,190,175))
    else:
        c0=D[mode][i,0];s=W/2.5;ca,sa=np.cos(view),np.sin(view);by=0 if c0[1]<1.5 else c0[1]-.95
        pr=lambda P:(np.stack([W/2+s*((np.asarray(P)[...,0]-c0[0])*ca-(np.asarray(P)[...,2]-c0[2])*sa),Hh-12-s*(np.asarray(P)[...,1]-by)],-1),np.full(np.asarray(P).shape[:-1],1/s))
        f=1;d.line([0,Hh-12+s*by,W,Hh-12+s*by],fill=(170,150,130))
        for gg in range(-60,120): X=W/2+s*(gg*.5-c0[0]); d.line([X,Hh-12+s*by,X,Hh-6+s*by],fill=(150,130,110))
    for who,col in (('B',(210,95,0)),('V',(0,110,210))):
        P=D[who][i];q,w=pr(P)
        if not np.isfinite(q).all():continue
        px=f/np.median(w) if mode=='cam' else s
        for A,B in SEG:d.line([*q[A],*q[B]],fill=(130,130,130) if B in LEFT and mode!='cam' else (20,20,20),width=max(1,int(.05*px)))
        for j,r in ((14,.125),(18,.06),(22,.06)):r*=px;d.ellipse([q[j][0]-r,q[j][1]-r,q[j][0]+r,q[j][1]+r],fill=col if j==14 else (20,20,20))
    for nm,col in (('bufanda',(255,120,0)),('cinta1',(40,150,255))):
        q,_=pr(D[nm][i])
        if np.isfinite(q).all():d.line([tuple(v) for v in q],fill=col,width=2)
    d.text((3,2),f'{t:.2f}',fill='red');im.paste(c,(k%cols*W,k//cols*Hh))
im.save(out)
