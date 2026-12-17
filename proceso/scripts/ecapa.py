import sys; sys.path.insert(0,'/tmp/claude-0/s/981758925047/scratchpad/stub')
import torch, numpy as np
torch.set_num_threads(2)
from speechbrain.inference.speaker import EncoderClassifier
from spk import load, chunks, REF
enc=EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb", savedir="/tmp/claude-0/s/981758925047/scratchpad/ecapa_model", run_opts={"device":"cpu"})
def emb(a):
    with torch.no_grad():
        e=enc.encode_batch(torch.tensor(a).unsqueeze(0))[0,0]
    e=e.numpy(); return e/np.linalg.norm(e)
