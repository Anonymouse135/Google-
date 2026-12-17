# Atribución a Samulx con ECAPA (speechbrain spkrec-ecapa-voxceleb) y umbral según duración del segmento
# calibrado con: refs Samulx 0.55-0.80; Ovy -0.03-0.27 (máx 0.40 en 1 trozo corto); Westcol/otros en VOD 0.20-0.34
import sys, os, numpy as np, torch
from ecapa import emb, load
torch.set_num_threads(3)
G=np.load('/tmp/claude-0/s/981758925047/scratchpad/samulx_ref_ecapa.npy')
def thr(d): return 0.38 if d>=2.5 else (0.45 if d>=1.5 else 0.52)
for txt in sys.argv[1:]:
    out=txt.replace('.txt','.spk')
    if os.path.exists(out): continue
    a=load(txt.replace('.txt','.wav')); L=[]
    for line in open(txt):
        s,e,t=line.rstrip('\n').split('\t',2); s=float(s); e=float(e); d=e-s
        if d<0.8 or d>30: sc=-1.0
        else: sc=float(emb(a[int(s*16000):int(e*16000)])@G)
        dec=int(sc>=thr(d))
        L.append(f"{sc:.3f}\t{dec}\t{s:.1f}\t{e:.1f}\t{t}")
    open(out,'w').write('\n'.join(L)+'\n'); print('done',txt,flush=True)
