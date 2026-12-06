import numpy as np, json
import os; S=os.path.dirname(os.path.abspath(__file__))+'/'
CAL=json.load(open(S+'cal.json'))
c=np.array([756.,1008.])
class Cam:
    def __init__(s,n,f=None,perm=(0,1,2)):
        d=CAL[n]; s.f=f or d['f']; R=np.array(d['R'])
        s.R=R[:,list(perm)]  # columns: world axes a,b,down in camera coords
        if (s.R[:,2]@np.array([0,1,0]))<0: s.R[:,2]*=-1  # down axis points to image-down
        s.K=np.array([[s.f,0,c[0]],[0,s.f,c[1]],[0,0,1]])
    def ray(s,p):
        d=np.linalg.inv(s.K)@np.array([p[0],p[1],1.]); w=s.R.T@d; return w/np.linalg.norm(w)
    def on_h(s,p,H):  # point on horizontal plane H below camera
        d=s.ray(p); return d*(H/d[2])
    def on_vplane(s,p,axis,val):  # point on vertical plane world[axis]=val
        d=s.ray(p); return d*(val/d[axis])
    def height_above(s,pfloor,ptop,Hf):
        P=s.on_h(pfloor,Hf); d=s.ray(ptop)
        t=(P[:2]@d[:2])/(d[:2]@d[:2]); Q=d*t; return Hf-Q[2], Q
def hlen(cam,p1,p2,H): return np.linalg.norm(cam.on_h(p1,H)-cam.on_h(p2,H))
