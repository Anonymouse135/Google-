"""python3 hacer.py c1 c2 ...  exporta escenas"""
import sys,time,importlib; from escena import *
R={}
for m in('acto1','acto2','acto3'):
    try: R.update(importlib.import_module(m).T)
    except ModuleNotFoundError as e: 
        if m not in str(e): raise
if __name__=='__main__':
    for k in sys.argv[1:] or R: t=time.time(); E=R[k](); print(k,'ok',round(time.time()-t,1),'s',flush=True)
