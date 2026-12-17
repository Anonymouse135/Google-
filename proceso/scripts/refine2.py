# re-transcribe with medium the segments that match Samulx's voice (score>=TH), merging neighbours
import glob, wave, numpy as np, sys
from faster_whisper import WhisperModel
TH=0.45
m=WhisperModel('medium',device='cpu',compute_type='int8',cpu_threads=4)
prompt="Bro, ¿me entiendes? Ya va, pana, chamo, marico, verga, coño, vaina, ladilla, burda, parce, huevón, gonorrea, mano, el stream, el chat, la Ganga, Westcol."
out=open(sys.argv[2]+'/samulx_refined.txt','w')
for spk in sorted(glob.glob(sys.argv[2]+'/*.spk')):
    w=wave.open(spk.replace('.spk','.wav')); a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
    segs=[]
    for l in open(spk):
        sc,dec,s,e,t=l.rstrip('\n').split('\t',4)
        if dec=='1':
            s=float(s); e=float(e)
            if segs and s-segs[-1][1]<2.0 and e-segs[-1][0]<40: segs[-1][1]=e
            else: segs.append([s,e])
    out.write(f"##### {spk}\n")
    for s,e in segs:
        r,_=m.transcribe(a[int(max(0,s-0.2)*16000):int((e+0.2)*16000)],language='es',beam_size=5,vad_filter=False,condition_on_previous_text=False,initial_prompt=prompt)
        out.write(f"[{s:.0f}] "+' '.join(x.text.strip() for x in r)+"\n"); out.flush()
    print('refined',spk,len(segs),flush=True)
