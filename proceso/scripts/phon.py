import sys,glob,os,wave,numpy as np,torch
torch.set_num_threads(2)
from transformers import Wav2Vec2Processor, Wav2Vec2ForCTC, Wav2Vec2FeatureExtractor
from transformers import Wav2Vec2PhonemeCTCTokenizer
name="facebook/wav2vec2-xlsr-53-espeak-cv-ft"
tok=Wav2Vec2PhonemeCTCTokenizer.from_pretrained(name, do_phonemize=False)
fe=Wav2Vec2FeatureExtractor.from_pretrained(name)
model=Wav2Vec2ForCTC.from_pretrained(name).eval()
def load(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
out=open(sys.argv[2],"a")
for f in sys.argv[3:] if len(sys.argv)>3 else sorted(glob.glob(os.path.join(sys.argv[1],"*.wav"))):
    a=load(f); out.write(f"=== {os.path.basename(f)} ===\n")
    for st in range(0,len(a),16000*10):
        seg=a[st:st+16000*10]
        if len(seg)<8000: continue
        iv=fe(seg,sampling_rate=16000,return_tensors="pt").input_values
        with torch.no_grad(): lg=model(iv).logits
        ids=torch.argmax(lg,-1)
        out.write(f"[{st/16000:5.1f}] {tok.batch_decode(ids)[0]}\n"); out.flush()
