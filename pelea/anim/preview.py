import sys; sys.path.insert(0,'anim'); from sheet import *
def draw(d,X,c,i,ox,oy,s,cx,view=0,w=4):
    ca,sa=np.cos(view),np.sin(view)
    pr=lambda p:(ox+s*((p[...,0]-cx)*ca-p[...,2]*sa),oy-s*p[...,1])
    for k,col in ((0,(200,90,0)),(1,(0,110,200))):
        P=X[k,i]; x,y=pr(P)
        for a,b in SEG: d.line([x[a],y[a],x[b],y[b]],fill=(20,20,20) if b not in (1,2,3,4,15,16,17,18) else (120,120,120),width=w)
        r=.125*s; d.ellipse([x[14]-r,y[14]-r,x[14]+r,y[14]+r],fill=col)
        for h in (18,22): r=.06*s; d.ellipse([x[h]-r,y[h]-r,x[h]+r,y[h]+r],fill=(20,20,20))
    for n,col in (('bufanda',(255,120,0)),('cinta1',(40,150,255)),('cinta2',(90,180,255))):
        x,y=pr(c[n][i]); d.line(list(zip(x,y)),fill=col,width=max(2,w-1))
def contact(z,ts,out,S=250,cols=8,view=0,H=2.6):
    X=z['X'];T=z['T']; rows=(len(ts)+cols-1)//cols; h=int(S*.86); im=Image.new('RGB',(cols*S,rows*h),(240,236,228)); d=ImageDraw.Draw(im)
    for k,t in enumerate(ts):
        i=int(round((t-T[0])*240)); cx=X[:,i,0,0].mean(); x0=(k%cols)*S; y0=(k//cols)*h; s=S/H/1.12
        im2=Image.new('RGB',(S,h),(240,236,228)); d2=ImageDraw.Draw(im2); d2.line([0,h-14,S,h-14],fill=(170,150,130))
        for g in range(-10,11): gx=S/2+s*(g-cx)*np.cos(view); d2.line([gx,h-14,gx,h-6],fill=(170,150,130))
        draw(d2,X,z,i,S/2,h-14,s,cx,view,4); d2.text((3,2),f'{t:.3f}',fill='red'); im.paste(im2,(x0,y0)); 
    im.save(out)
if __name__=='__main__':
    z=np.load(sys.argv[6] if len(sys.argv)>6 else 'out/sim.npz'); a,b,st=map(float,sys.argv[1:4]); contact(z,np.arange(a,b,st),sys.argv[4],view=float(sys.argv[5]) if len(sys.argv)>5 else 0)
