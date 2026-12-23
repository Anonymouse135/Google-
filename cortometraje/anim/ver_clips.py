"""Hoja de contacto de clips: python ver_clips.py salida.png clip[:t0:t1] ..."""
import sys, numpy as np, glob; from PIL import Image, ImageDraw; from bvh import load
ROOT='/home/user/una-dinosauria/cmu-mocap/data/'
B=[('hips','spine'),('spine','chest'),('chest','neck'),('neck','head'),('neck','larm'),('larm','lfore'),('lfore','lhand'),('neck','rarm'),('rarm','rfore'),('rfore','rhand'),('hips','lup'),('lup','lleg'),('lleg','lfoot'),('lfoot','ltoe'),('hips','rup'),('rup','rleg'),('rleg','rfoot'),('rfoot','rtoe')]
N=22; W,H=88,150
def strip(spec):
    p=spec.split(':'); s=int(p[0].split('_')[0]); c=load(f'{ROOT}{s:03d}/{p[0]}.bvh'); fps=c['fps']; F=len(c['pos']['hips'])
    a=int(float(p[1])*fps) if len(p)>1 else 0; b=min(F-1,int(float(p[2])*fps)) if len(p)>2 else F-1
    im=Image.new('RGB',(W*N,H+14),'white'); d=ImageDraw.Draw(im); idx=np.linspace(a,b,N).astype(int)
    f0=c['rot']['hips'][a]@[0,0,1]; side=np.array([f0[2],0,-f0[0]]); fw=np.array([f0[0],0,f0[2]]); fw/=np.linalg.norm(fw)+1e-9; side/=np.linalg.norm(side)+1e-9
    vw=fw*.94+side*.34
    for k,i in enumerate(idx):
        o=c['pos']['hips'][i]
        def q(n): v=c['pos'][n][i]; return (W*k+W/2+(v-o)@vw*68, H-6-v[1]*68)
        for x,y in B:
            col=(200,40,40) if y[0]=='r' and y!='rest' else (40,70,200) if y[0]=='l' else (0,0,0)
            d.line([q(x),q(y)],fill=col,width=2)
        h=q('head'); d.ellipse([h[0]-7,h[1]-12,h[0]+7,h[1]+2],outline='black')
        d.text((W*k+2,H),f'{i/fps:.2f}',fill='gray')
    d.text((3,2),f'{p[0]} {F/fps:.1f}s',fill='black'); return im
ims=[strip(s) for s in sys.argv[2:]]
o=Image.new('RGB',(W*N,sum(i.height for i in ims))); y=0
for i in ims: o.paste(i,(0,y)); y+=i.height
o.save(sys.argv[1])
