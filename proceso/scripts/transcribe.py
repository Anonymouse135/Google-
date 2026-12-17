import sys,glob,os,wave,numpy as np
def load(f):
    w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0;return a
from faster_whisper import WhisperModel
m=WhisperModel("medium",device="cpu",compute_type="int8",cpu_threads=4)
out=open(sys.argv[2],"w")
for f in sorted(glob.glob(os.path.join(sys.argv[1],"*.wav"))):
    segs,info=m.transcribe(load(f),language="es",beam_size=5,vad_filter=True,condition_on_previous_text=False)
    out.write(f"=== {os.path.basename(f)} ===\n")
    for s in segs: out.write(f"[{s.start:5.1f}-{s.end:5.1f}] {s.text.strip()}\n")
    out.flush()
