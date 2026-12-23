import sys; sys.path.insert(0,'anim'); from sheet import *
def strip(items,out,S=100,cols=15,step=4):
    D=2  # etiquetas en cuadros de 60 fps
    """items: (clip,frame,effector|None,pre,post[,step])"""
    im=Image.new('RGB',(cols*S,len(items)*(S+12)),'white'); d=ImageDraw.Draw(im)
    for r,it in enumerate(items):
        n,f,e=it[:3]; st=it[3] if len(it)>3 else step; c=load(n); P,G=fk(c['rot'][::2],c['pos'][::2],c['off'])
        f=min(f,len(P)-2)
        if e is None: v=P[min(f+30,len(P)-1),0]-P[max(f-30,0),0]
        elif e=='head': v=qrot(G[f,0],np.array([0,0,1.]))
        else: v=P[f,e]-P[f,0]
        v=v[[0,2]]; v/=np.linalg.norm(v)+1e-9; y0=r*(S+12)+S+10; s=S/2.1; k0=int(cols*.6)
        d.text((2,r*(S+12)),f'{n}@{f} e={e} step{st}',fill='red'); org=P[f,0,[0,2]]
        for k in range(cols):
            q=f+(k-k0)*st
            if not 0<=q<len(P): continue
            p=P[q]; x0=k*S+S/2; w=p[:,[0,2]]-p[0,[0,2]]; X=x0+s*(w@v); Y=y0-s*(p[:,1])
            for i,j in SEG: d.line([X[i],Y[i],X[j],Y[j]],fill='red' if j in(1,2,3,4,15,16,17,18) else 'blue' if j in (5,6,7,8,19,20,21,22) else 'black',width=2)
            rr=.11*s; d.ellipse([X[14]-rr,Y[14]-rr,X[14]+rr,Y[14]+rr],outline='black'); d.text((x0-S/2+2,y0-S+8),str(q),fill='gray')
    im.save(out)
