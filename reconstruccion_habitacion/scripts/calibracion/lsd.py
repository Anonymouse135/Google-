import cv2, numpy as np, sys, json
import os; S=os.environ.get('FOTOS','./img/')
out={}
for n in ['IMG_8519','IMG_8520','IMG_8521','IMG_8522','IMG_8523','IMG_8524','IMG_8525','IMG_8526','IMG_8527','IMG_8528','IMG_8529','IMG_8530','IMG_8531']:
    g=cv2.imread(S+n+'.jpg',0)
    lsd=cv2.createLineSegmentDetector(cv2.LSD_REFINE_STD)
    L=lsd.detect(g)[0].reshape(-1,4)
    ln=np.hypot(L[:,2]-L[:,0],L[:,3]-L[:,1])
    L=L[ln>40]
    out[n]=L.tolist(); print(n,len(L))
json.dump(out,open(S+'segs.json','w'))
