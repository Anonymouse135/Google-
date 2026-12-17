import numpy as np
from ecapa import emb, load, chunks, REF
embs={}
for f,s,e in REF:
    a=load(f); embs[f]=[emb(c) for c in chunks(a,s,e)]
allv=np.array([v for k in embs for v in embs[k]]); ref=allv.mean(0); ref/=np.linalg.norm(ref); np.save('samulx_ref_ecapa.npy',ref)
for k in embs:
    o=np.array([v for kk in embs if kk!=k for v in embs[kk]]).mean(0); o/=np.linalg.norm(o)
    print('SAMULX', k.split('/')[-1][:14], np.round([float(v@o) for v in embs[k]],2))
def show(lbl,f,s,e,L=4):
    a=load(f); print(lbl, np.round([float(emb(c)@ref) for c in chunks(a,s,e,L)],2))
show('OVY 3cc1 ','up/3cc183a2-v15044gf0000d9p6gf7og65vr3vlfod0.wav',0,30)
show('OVY 6de7 ','up/6de71b6c-v14044g50000d9r7f6vog65pivcpdqgg.wav',0,12)
show('SAMU frees','up/6a1d13b4-v1c044g50000dcac9pfog65jvg7h84r0.wav',0,45)
show('SAMU afric','up/0ac30998-v1c044g50000dcbk5dnog65ku375ka5g.wav',0,9)
show('CRITICO  ','ttaudio/7416109317377494277.wav',3,35)
