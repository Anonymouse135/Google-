import wave, numpy as np, torch, sys, json
from transformers import AutoFeatureExtractor, WavLMForXVector
torch.set_num_threads(2)
fe=AutoFeatureExtractor.from_pretrained('microsoft/wavlm-base-plus-sv'); m=WavLMForXVector.from_pretrained('microsoft/wavlm-base-plus-sv').eval()
def load(f):
    w=wave.open(f); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
    if w.getnchannels()>1: a=a.reshape(-1,w.getnchannels()).mean(1)
    if sr!=16000:
        import scipy.signal as ss; a=ss.resample_poly(a,16000,sr)
    return a
def emb(a):
    with torch.no_grad():
        x=fe(a,sampling_rate=16000,return_tensors='pt'); e=m(**x).embeddings[0]
    return torch.nn.functional.normalize(e,dim=-1).numpy()
REF=[('ttaudio/7502939003583237431.wav',0,39),('ttaudio/7714149938845814017.wav',0,23),('ttaudio/7416109317377494277.wav',42,103),
     ('audio/clip_01KNTMRN715T2TQ4DCHY3E9EFS.wav',0,77),('audio/clip_01H8JQVWCTTANP0BDEKYH6HGW2.wav',0,12),('audio/clip_01HYA66PC4QA447R9CPGNFHYSH.wav',0,38)]
def chunks(a,s,e,L=6):
    out=[]; t=s
    while t+3<=e:
        out.append(a[int(t*16000):int(min(t+L,e)*16000)]); t+=L
    return out
if __name__=='__main__':
    embs={}
    for f,s,e in REF:
        a=load(f); embs[f]=[emb(c) for c in chunks(a,s,e)]
    allv=np.array([v for k in embs for v in embs[k]]); ref=allv.mean(0); ref/=np.linalg.norm(ref)
    np.save('samulx_ref.npy',ref)
    # leave-one-file-out check
    for k in embs:
        others=np.array([v for kk in embs if kk!=k for v in embs[kk]]).mean(0); others/=np.linalg.norm(others)
        print('SAMULX', k.split('/')[-1], np.round([float(v@others) for v in embs[k]],2))
    a=load('ttaudio/7416109317377494277.wav')
    print('CRITICO (otra voz)', np.round([float(emb(c)@ref) for c in chunks(a,0,35)],2))
