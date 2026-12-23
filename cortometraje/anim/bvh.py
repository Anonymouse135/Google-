"""Lector BVH (CMU) -> rotaciones globales relativas a la T-pose, vectorizado."""
import numpy as np, re, os
MAP = dict(hips='Hips', spine='LowerBack', chest='Spine1', neck='Neck', head='Head',
  lsho='LeftShoulder', larm='LeftArm', lfore='LeftForeArm', lhand='LeftHand',
  rsho='RightShoulder', rarm='RightArm', rfore='RightForeArm', rhand='RightHand',
  lup='LeftUpLeg', lleg='LeftLeg', lfoot='LeftFoot', ltoe='LeftToeBase',
  rup='RightUpLeg', rleg='RightLeg', rfoot='RightFoot', rtoe='RightToeBase')
def axrot(ax, a):
    c, s = np.cos(a), np.sin(a); R = np.zeros(a.shape+(3,3)); o = np.ones_like(a)
    i, j, k = {'X':(0,1,2),'Y':(1,2,0),'Z':(2,0,1)}[ax]
    R[...,i,i]=o; R[...,j,j]=c; R[...,k,k]=c; R[...,j,k]=-s; R[...,k,j]=s
    return R
def load(path):
    txt = open(path).read(); h, m = txt.split('MOTION')
    names, par, off, ch, st = [], [], [], [], []; cur = -1; end = False
    for ln in h.splitlines():
        t = ln.split()
        if not t: continue
        if t[0] in ('ROOT','JOINT'):
            names.append(t[1]); par.append(cur); off.append([0,0,0]); ch.append([]); new = len(names)-1
        elif t[0]=='End': end = True
        elif t[0]=='{': st.append(cur); cur = cur if end else new
        elif t[0]=='}': cur = st.pop(); end = False
        elif t[0]=='OFFSET' and not end: off[cur] = [float(x) for x in t[1:4]]
        elif t[0]=='CHANNELS': ch[cur] = t[2:]
    L = m.strip().splitlines(); ft = float(L[1].split()[-1])
    D = np.fromstring(' '.join(L[2:]), sep=' ').reshape(len(L)-2, -1)
    F = len(D); G = {}; P = {}; k = 0
    for j, n in enumerate(names):
        R = np.broadcast_to(np.eye(3), (F,3,3)); t = np.tile(np.array(off[j],float),(F,1))
        for c in ch[j]:
            v = D[:,k]; k += 1
            if c.endswith('position'): t[:, 'XYZ'.index(c[0])] = v if par[j]<0 else v+off[j]['XYZ'.index(c[0])]*0
            else: R = R @ axrot(c[0], np.radians(v))
        if par[j] < 0: G[n], P[n] = R, t
        else:
            q = names[par[j]]; G[n] = G[q] @ R; P[n] = P[q] + np.einsum('fij,fj->fi', G[q], t)
    sc = 0.056444  # unidades CMU -> metros
    pos = {a: P[b]*sc for a, b in MAP.items()}
    rot = {a: G[b] @ np.swapaxes(G[b][:1],1,2) for a, b in MAP.items()}
    return dict(pos={a:v[1:] for a,v in pos.items()}, rot={a:v[1:] for a,v in rot.items()},
                rest={a:v[0] for a,v in pos.items()}, fps=1/ft)
