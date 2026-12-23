"""Lector BVH (CMU mocap, conversion de B. Hahne) -> rotaciones locales + raiz a 120 fps, en metros."""
import numpy as np, os, sys
from scipy.spatial.transform import Rotation as R
ROOT=os.environ.get('CMU_DIR','/home/user/una-dinosauria/cmu-mocap/data')
CACHE=os.path.join(os.path.dirname(__file__),'..','.cache','bvh')
UNIT=0.0254/0.45   # unidades CMU -> metros
JN=['Hips','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase',
    'LowerBack','Spine','Spine1','Neck','Neck1','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand',
    'RightShoulder','RightArm','RightForeArm','RightHand']
J={n:i for i,n in enumerate(JN)}
PAR=[-1,0,1,2,3,0,5,6,7,0,9,10,11,12,13,11,15,16,17,11,19,20,21]
SKIP={'LHipJoint','RHipJoint'}
def parse(path):
    toks=open(path).read().split('MOTION')
    names=[];par=[];off=[];ch=[];stack=[];cur=-1;end=False
    for l in toks[0].splitlines():
        w=l.split()
        if not w: continue
        if w[0] in('ROOT','JOINT'): names.append(w[1]);par.append(stack[-1] if stack else -1);off.append([0,0,0]);ch.append([]);cur=len(names)-1
        elif w[0]=='End': end=True;cur=-1
        elif w[0]=='{': stack.append(cur if not end else 'E')
        elif w[0]=='}':
            if stack.pop()=='E': end=False
        elif w[0]=='OFFSET' and not end: off[cur]=[float(x) for x in w[1:4]]
        elif w[0]=='CHANNELS': ch[cur]=w[2:]
    m=toks[1].split('\n')
    n=int(m[1].split()[1]); data=np.fromstring(' '.join(m[3:]),sep=' ')
    nc=sum(map(len,ch)); return names,par,np.array(off,float),ch,data.reshape(-1,nc)
def load(name):
    """name '144_20' -> dict(rot[F,23,4] quats locales xyzw, pos[F,3], off[23,3])"""
    os.makedirs(CACHE,exist_ok=True); c=f'{CACHE}/{name}.npz'
    if os.path.exists(c):
        z=np.load(c); return dict(rot=z['rot'],pos=z['pos'],off=z['off'])
    s=int(name.split('_')[0]); names,par,off,ch,D=parse(f'{ROOT}/{s:03d}/{name}.bvh')
    D=D[1:]                           # el cuadro 0 es la pose T; se conservan los 120 fps originales
    F=len(D); rot=np.zeros((F,23,4)); rot[...,3]=1; o=np.zeros((23,3)); pos=None; k=0
    for i,n in enumerate(names):
        c_=ch[i]; d=D[:,k:k+len(c_)]; k+=len(c_)
        if i==0: pos=d[:,:3]*UNIT; d=d[:,3:]; c_=c_[3:]
        if n in J:
            seq=''.join(x[0] for x in c_).upper()
            q=R.from_euler(seq,d,degrees=True).as_quat()
            sg=np.where((q[1:]*q[:-1]).sum(1)<0,-1,1); q[1:]*=np.cumprod(sg)[:,None]
            rot[:,J[n]]=q; oo=off[i].copy(); p=par[i]
            while p>=0 and names[p] in SKIP: oo+=off[p]; p=par[p]
            o[J[n]]=oo*UNIT
    o[0]=0; np.savez(c,rot=rot,pos=pos,off=o); return dict(rot=rot,pos=pos,off=o)
def qmul(a,b):
    ax,ay,az,aw=np.moveaxis(a,-1,0); bx,by,bz,bw=np.moveaxis(b,-1,0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def qrot(q,v):
    u=q[...,:3]; w=q[...,3:]; t=2*np.cross(u,v); return v+w*t+np.cross(u,t)
def qinv(q): return q*np.array([-1,-1,-1,1.])
def fk(rot,pos,off):
    P=np.zeros(rot.shape[:-1]+(3,)); G=np.zeros_like(rot)
    P[...,0,:]=pos; G[...,0,:]=rot[...,0,:]
    for j in range(1,23):
        p=PAR[j]; P[...,j,:]=P[...,p,:]+qrot(G[...,p,:],np.broadcast_to(off[j],P[...,j,:].shape)); G[...,j,:]=qmul(G[...,p,:],rot[...,j,:])
    return P,G
if __name__=='__main__':
    from multiprocessing import Pool; import glob
    ns=[os.path.basename(p)[:-4] for p in glob.glob(ROOT+'/*/*.bvh')]
    with Pool(4) as p: p.map(load,ns)
    print(len(ns))
