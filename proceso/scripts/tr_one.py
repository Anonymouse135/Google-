import sys,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[1],device="cpu",compute_type="int8",cpu_threads=2)
for f in sys.argv[3:]:
    w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
    segs,_=m.transcribe(a,language="es",beam_size=5,vad_filter=False,condition_on_previous_text=True)
    with open(sys.argv[2],"a") as out:
        out.write(f"=== {f.split('/')[-1]} ===\n")
        for s in segs: out.write(f"[{s.start:5.1f}-{s.end:5.1f}] {s.text.strip()}\n")
