import sys,glob,os; sys.path.insert(0,'anim'); from bvh import *
from scipy.signal import find_peaks
def ana(n):
    c=load(n); P,G=fk(c['rot'],c['pos'],c['off']); out=[]
    if len(P)<40: return n,out
    chest=P[:,11]; sc=1/ (P[:,14,1].max()+.05)*1.8
    for side,h in (('Rhand',22),('Lhand',18),('Rfoot',7),('Lfoot',3)):
        ref=chest if 'hand' in side else P[:,0]
        v=(P[:,h]-ref); hv=np.linalg.norm(v[:,[0,2]],axis=1)*sc; sp=np.linalg.norm(np.gradient(P[:,h],axis=0),axis=1)*60*sc
        ht=P[:,h,1]*sc
        if 'hand' in side: pk,_=find_peaks(hv,height=.45,distance=15,prominence=.15)
        else: pk,_=find_peaks(ht,height=.5,distance=20,prominence=.3)
        for p in pk:
            s=sp[max(0,p-15):p+1].max()
            if s>(4.0 if 'hand' in side else 4.5): out.append((p,side,round(float(ht[p]),2),round(float(hv[p]),2),round(float(s),1)))
    return n,sorted(out)
if __name__=='__main__':
    from multiprocessing import Pool
    ns=[l for l in sys.argv[1:]] or sorted(os.path.basename(p)[:-4] for p in glob.glob('.cache/bvh/*.npz'))
    with Pool(4) as p:
        for n,o in p.map(ana,ns):
            if len(o)>1: print(n,'|',' '.join(f'{a}{b[0]}{b[1]}h{c}r{d}v{e}' for a,b,c,d,e in o)[:900])
