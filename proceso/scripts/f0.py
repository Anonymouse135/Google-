import parselmouth,numpy as np,sys
def stats(f,t0=0,t1=None,label=""):
    s=parselmouth.Sound(f)
    if t1: s=s.extract_part(t0,t1)
    else: s=s.extract_part(t0,s.duration)
    p=s.to_pitch_ac(time_step=0.01,pitch_floor=70,pitch_ceiling=500)
    v=p.selected_array['frequency']; v=v[v>0]
    st=12*np.log2(v/100)
    i=s.to_intensity()
    print(f"{label:38s} voiced={len(v)/100:5.1f}s medianF0={np.median(v):6.1f}Hz p10={np.percentile(v,10):6.1f} p90={np.percentile(v,90):6.1f} range10-90={np.percentile(st,90)-np.percentile(st,10):4.1f}st")
A="audio/";T="ttaudio/"
stats(T+"7416109317377494277.wav",40,104,"2024 nacionalidad (calmado->enfadado)")
stats(T+"7502939003583237431.wav",0,None,"2025 Maggie (conversacional)")
stats(A+"clip_01KNTMRN715T2TQ4DCHY3E9EFS.wav",0,75,"2026 CS2 charla futbol")
stats(A+"clip_01H8JQVWCTTANP0BDEKYH6HGW2.wav",0,14,"2023 Calvin Klein (relajado)")
stats(A+"clip_01HYA66PC4QA447R9CPGNFHYSH.wav",0,41,"2024 discusion")
stats(A+"clip_01M4F6PV30P3M07572FVD4H32K.wav",0,28,"2026 gaming excitado (multi-voz)")
stats(A+"clip_01H2VT7SP08FBHV4QYQT1YBF28.wav",0,18,"2023 NOoOoo grito")
