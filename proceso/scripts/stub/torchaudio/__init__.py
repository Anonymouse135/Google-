# stub minimo para cargar speechbrain sin torchaudio
__version__="0.0-stub"
def list_audio_backends(): return ["soundfile"]
class _NS:
    def __getattr__(self,k): raise AttributeError(k)
def load(*a,**k): raise NotImplementedError
def info(*a,**k): raise NotImplementedError
