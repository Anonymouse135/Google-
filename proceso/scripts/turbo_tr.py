# Transcripción de calidad con whisper large-v3-turbo; salida: inicio \t fin \t texto
import sys, os, wave, time, re, numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('THREADS','4')))
P="Bro, ¿me entiendes? Ya va, pana, chamo, marico, verga, coño, vaina, parce, huevón, gonorrea, mano, el stream, el chat, la Ganga, Westcol."
def dedup(t):  # colapsa bucles de alucinación ("sí, sí, sí, sí...")
    return re.sub(r'(\b[\wáéíóúñ¿?¡!]+(?:[ ,.]+[\wáéíóúñ¿?¡!]+){0,2}[ ,.]*)(?:\1){3,}', r'\1\1\1', t, flags=re.I)
for f in sys.argv[1:]:
    out=f.replace('.wav','.tb.txt')
    if os.path.exists(out): continue
    w=wave.open(f); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
    t=time.time()
    segs,_=m.transcribe(a,language='es',beam_size=5,vad_filter=True,condition_on_previous_text=False,initial_prompt=P)
    with open(out+'.tmp','w') as o:
        for s in segs:
            txt=dedup(s.text.strip())
            if txt: o.write(f"{s.start:.2f}\t{s.end:.2f}\t{txt}\n")
    os.rename(out+'.tmp',out); print(os.path.basename(f), round(time.time()-t), flush=True)
