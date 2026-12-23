"""Tira rápida de actores (alambre) para revisar movimiento."""
import numpy as np; from PIL import Image, ImageDraw
B=[('hips','spine'),('spine','chest'),('chest','neck'),('neck','head'),('neck','larm'),('larm','lfore'),('lfore','lhand'),('neck','rarm'),('rarm','rfore'),('rfore','rhand'),('hips','lup'),('lup','lleg'),('lleg','lfoot'),('lfoot','ltoe'),('hips','rup'),('rup','rleg'),('rleg','rfoot'),('rfoot','rtoe')]
def tira(path,acts,t0,t1,n=24,cols=6,view='x',cx=0.,w=320,h=230,s=88,cx1=None,obst=()):
    T=np.linspace(t0,t1,n); rows=(n+cols-1)//cols; im=Image.new('RGB',(w*cols,h*rows),'white'); d=ImageDraw.Draw(im)
    for k,t in enumerate(T):
        ox,oy=(k%cols)*w,(k//cols)*h; c=cx+((cx1-cx)*(k/(n-1)) if cx1 is not None else 0)
        def q(v): 
            if view=='x': return ox+w/2+(v[0]-c)*s,oy+h-14-v[1]*s-v[2]*s*.10
            if view=='top': return ox+w/2+(v[0]-c)*s,oy+h/2+v[2]*s
            return ox+w/2+(v[2]-c)*s*-1,oy+h-14-v[1]*s
        d.rectangle([ox,oy,ox+w-1,oy+h-1],outline='#ccc'); 
        for o in obst: d.line([q(np.array(p)) for p in o],fill='#999')
        for a in acts:
            i=min(a.n-1,int(round(t*48))); C=getattr(a,'color','#000')
            for x,y in B: d.line([q(a.X[x][i]),q(a.X[y][i])],fill='#c22' if y[0]=='r' and view!='q' and y!='rest' else '#25c' if y[0]=='l' else C,width=3 if a.b.H>1.75 else 2)
            hd=a.X['head'][i]+a.G['head'][i]@[0,.07*a.b.H,.01]; p=q(hd); r=.068*a.b.H*s; d.ellipse([p[0]-r,p[1]-r,p[0]+r,p[1]+r],outline=C,width=2); e=q(hd+a.G['head'][i]@[0,0,.13]); d.line([p,e],fill=C)
        d.text((ox+4,oy+3),f'{t:.2f}',fill='black')
    im.save(path)
def desliz(a):
    """velocidad del punto de apoyo mientras está en contacto (cm/s)"""
    r=[]
    for q in 'lr':
        v=np.linalg.norm(np.gradient(a.X[q+'toe'],axis=0)[:,[0,2]],axis=1)*48; hl=a.X[q+'foot']+np.einsum('nij,j->ni',a.G[q+'foot'],np.array([0,-a.b.ank,-.035*a.b.H])); vh=np.linalg.norm(np.gradient(hl,axis=0)[:,[0,2]],axis=1)*48
        c=a.contact[q]>.5; c=c&np.roll(c,1)&np.roll(c,-1); r.append(np.minimum(v,vh)[c]*100)
    r=np.concatenate(r); return f'{a.name}: apoyo medio {r.mean():.2f} cm/s, p95 {np.percentile(r,95):.1f}, max {r.max():.1f}'
