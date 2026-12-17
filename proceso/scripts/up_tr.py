import glob, wave, numpy as np, torch
from faster_whisper import WhisperModel
from spk import emb
ref=np.load('samulx_ref.npy')
m=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=3)
prompt="Bro, ¿me entiendes? Ya va, pana, chamo, marico, verga, coño, vaina, ladilla, burda, parce, huevón, gonorrea, mano, el stream, el chat."
for f in sorted(glob.glob('up/*.wav')):
    w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
    segs,_=m.transcribe(a,language='es',beam_size=5,vad_filter=True,condition_on_previous_text=False,initial_prompt=prompt)
    print('===',f.split('/')[-1][:8])
    for s in segs:
        seg=a[int(s.start*16000):int(s.end*16000)]
        sc=float(emb(seg)@ref) if s.end-s.start>=1.2 else -1
        print(f"[{s.start:5.1f}] ({sc:.2f}) {s.text.strip()}")
