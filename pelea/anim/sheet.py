import sys,numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,__file__.rsplit('/',1)[0]); from bvh import *
SEG=[(0,9),(9,10),(10,11),(11,12),(12,14),(11,15),(15,16),(16,17),(17,18),(11,19),(19,20),(20,21),(21,22),(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8)]
def sheet(name,out,step=12,a=0,b=None,cols=16,S=110,view=0,H=2.1):
    c=load(name); P,_=fk(c['rot'],c['pos'],c['off']); b=b or len(P); fr=range(a,min(b,len(P)),step)
    rows=(len(fr)+cols-1)//cols; im=Image.new('RGB',(cols*S,rows*S+14),'white'); d=ImageDraw.Draw(im); d.text((2,1),f'{name} F={len(P)} step{step} from {a}',fill='red')
    ca,sa=np.cos(view),np.sin(view)
    for k,f in enumerate(fr):
        x0=(k%cols)*S+S/2; y0=(k//cols)*S+S+8; s=S/H; p=P[f]; q=p-[p[0,0],0,p[0,2]]
        X=x0+s*(q[:,0]*ca+q[:,2]*sa); Y=y0-s*q[:,1]
        for i,j in SEG: d.line([X[i],Y[i],X[j],Y[j]],fill='red' if j in(1,2,3,4,15,16,17,18) else 'blue' if j in (5,6,7,8,19,20,21,22) else 'black',width=2)
        r=.11*s; d.ellipse([X[14]-r,Y[14]-r,X[14]+r,Y[14]+r],outline='black'); d.text((x0-S/2+2,y0-S+6),str(f),fill='gray')
    im.save(out)
if __name__=='__main__':
    import json
    kw=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
    sheet(sys.argv[1],sys.argv[2],**kw)
