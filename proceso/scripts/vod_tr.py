import sys, os, glob, time, wave, numpy as np
from faster_whisper import WhisperModel
D="/tmp/claude-0/s/981758925047/scratchpad/vod"
m=WhisperModel(sys.argv[1],device="cpu",compute_type="int8",cpu_threads=4)
prompt="Bro, ¿me entiendes? Ya va, pana, chamo, marico, verga, coño, vaina, ladilla, burda, parce, huevón, gonorrea, mano, el stream, el chat, la Ganga, Westcol."
part=sys.argv[2]  # a or b
for f in sorted(glob.glob(f"{D}/*.{part}.wav")):
    out=f.replace(".wav",".txt")
    if os.path.exists(out): continue
    t=time.time()
    w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
    segs,_=m.transcribe(a,language="es",beam_size=1,vad_filter=True,condition_on_previous_text=False,initial_prompt=prompt)
    with open(out+".tmp","w") as o:
        for s in segs: o.write(f"{s.start:.2f}\t{s.end:.2f}\t{s.text.strip()}\n")
    os.rename(out+".tmp",out)
    print(os.path.basename(f), round(time.time()-t), flush=True)
