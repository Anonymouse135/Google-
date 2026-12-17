# Atribución de hablante sobre transcripciones turbo: ECAPA + referencia global + referencia de dominio (2 pasadas)
# Salidas por archivo: .tb.spk (score, decisión, inicio, fin, texto) y .tb.labeled.txt (legible, con SAMULX/OTRO/??)
import sys, os, numpy as np, torch
from ecapa import emb, load
torch.set_num_threads(int(os.environ.get('THREADS','4')))
G=np.load('samulx_ref_ecapa.npy')
def nrm(v): return v/np.linalg.norm(v)
def thr(d): return 0.38 if d>=2.5 else (0.45 if d>=1.5 else 0.52)
files=sys.argv[1:]
data={}
for f in files:
    rows=[l.rstrip('\n').split('\t',2) for l in open(f)]
    cache=f.replace('.tb.txt','.tb.emb.npz')
    if os.path.exists(cache):
        z=np.load(cache); E=z['E']; I=list(z['I'])
    else:
        a=load(f.replace('.tb.txt','.wav')); E=[]; I=[]
        for i,(s,e,t) in enumerate(rows):
            s=float(s); e=float(e)
            seg=a[int(s*16000):int(e*16000)]
            if 0.8<=e-s<=30 and len(seg)>=int(0.8*16000):
                try: E.append(emb(seg)); I.append(i)
                except Exception as ex: print('skip',f,i,ex,flush=True)
        E=np.array(E) if E else np.zeros((0,192)); np.savez(cache,E=E,I=np.array(I,dtype=int)); print('emb',f,flush=True)
    data[f]=(rows,E,I)
R=G
if os.path.exists('samulx_ref_domain_tb.npy') and os.environ.get('REBUILD')!='1':
    R=np.load('samulx_ref_domain_tb.npy')
else:
    P=[v for f,(rows,E,I) in data.items() for v,i in zip(E,I) if float(rows[i][1])-float(rows[i][0])>=2.5 and float(v@G)>=0.55]
    print('referencia de dominio con',len(P),'segmentos',flush=True)
    if len(P)>=30: R=nrm(G+nrm(np.mean(P,0))); np.save('samulx_ref_domain_tb.npy',R)
for f,(rows,E,I) in data.items():
    sc={int(i):float(v@R) for v,i in zip(E,I)}
    spk=[]; lab=[]
    for i,(s,e,t) in enumerate(rows):
        d=float(e)-float(s); x=sc.get(i,None)
        if x is None: who='??'; dec=0; x=-1.0
        else:
            dec=int(x>=thr(d)); who='SAMULX' if dec else ('OTRO' if x<0.30 else '??')
        spk.append(f"{x:.3f}\t{dec}\t{s}\t{e}\t{t}")
        mm=int(float(s)//60); ss=int(float(s)%60)
        lab.append(f"[{mm:02d}:{ss:02d}] {who:6s} {t}")
    open(f.replace('.tb.txt','.tb.spk'),'w').write('\n'.join(spk)+'\n')
    open(f.replace('.tb.txt','.tb.labeled.txt'),'w').write('\n'.join(lab)+'\n')
print('SCORED',len(data),flush=True)
