import sys
from PIL import Image, ImageDraw
n,x0,y0,x1,y1=sys.argv[1],*map(int,sys.argv[2:6]); step=int(sys.argv[6]) if len(sys.argv)>6 else 20
import os; S=os.environ.get('FOTOS','./img/')
im=Image.open(S+n+'.jpg').crop((x0,y0,x1,y1))
sc=max(1,min(4,1500//max(x1-x0,y1-y0)))
im=im.resize((im.width*sc,im.height*sc))
d=ImageDraw.Draw(im)
for x in range((x0//step+1)*step,x1,step):
    X=(x-x0)*sc; c=(255,0,0) if x%100==0 else (0,255,255)
    d.line([(X,0),(X,im.height)],fill=c,width=1)
    if x%100==0 or step>=50: d.text((X+2,2),str(x),fill=(255,0,0))
for y in range((y0//step+1)*step,y1,step):
    Y=(y-y0)*sc; c=(255,0,0) if y%100==0 else (0,255,255)
    d.line([(0,Y),(im.width,Y)],fill=c,width=1)
    if y%100==0 or step>=50: d.text((2,Y+2),str(y),fill=(255,0,0))
out=S+f'c_{n}_{x0}_{y0}.jpg'; im.save(out,quality=90); print(out)
