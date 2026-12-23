"""Revisa camara: cuerpos tapados por columnas/pilares, fuera de cuadro o camara dentro de roca. uso: oculta.py a1 a2..."""
import sys,json,re,numpy as np
src=open('scene/stage.js').read();C=[tuple(float(x) if x not in('',) else 0 for x in m) for m in re.findall(r'\bcol\((-?[\d.]+),(-?[\d.]+),([\d.]+),([\d.]+)',src)]
C=[c for c in C if not(c[0]==3.4 and c[1]==-4.9)]
perm=[]
for n in ['a3']:
    for e in json.load(open(f'data/{n}.json'))['fx']:
        if e['k']=='pilar':perm.append((e['p'][0],e['p'][2],e['h'],e['r'],e['t']))
for n in sys.argv[1:]:
    m=json.load(open(f'data/{n}.json'));raw=np.fromfile(f'data/{n}.bin',np.float32);P={p['name']:raw[p['off']:p['off']+int(np.prod(p['shape']))].reshape(p['shape']) for p in m['parts']}
    cols=[(*c,-1) for c in C]+perm;res=[]
    if n=='a5':cols+=[(25,-3.5,8.6,.55,-1)]
    for i in range(0,m['N'],10):
        t=m['T0']+i/m['HZ'];c=P['camPos'][i];g=P['camTgt'][i];f=(g-c)/np.linalg.norm(g-c);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f);ta=np.tan(np.radians(P['fov'][i,0]/2));o=[]
        for w in 'BV':
            X=P[w][i].reshape(-1,3)[[14,11,0,3,7,18,22]].copy();X[:,1]+=.05;d=X-c;z=d@f;sx=(d@r)/z/ta/16*9;sy=(d@u)/z/ta;out=((z<.2)|(abs(sx)>1.0)|(abs(sy)>1.0));occ=np.zeros(7,bool)
            for cx,cz,h,rad,t0 in cols:
                if t<t0:continue
                a=c[[0,2]]-[cx,cz];b=X[:,[0,2]]-c[[0,2]];A=(b*b).sum(1);B=(b*a).sum(1);D=B*B-A*(a@a-rad*rad)
                s=(-B-np.sqrt(np.maximum(D,0)))/A;s2=(-B+np.sqrt(np.maximum(D,0)))/A;y=c[1]+(X[:,1]-c[1])*s;y2=c[1]+(X[:,1]-c[1])*s2;occ|=(D>0)&(s>0)&(s<.985)&(np.minimum(y,y2)<h)
            o+=[occ.mean(),out.mean()]
        cd=min([np.hypot(c[0]-q[0],c[2]-q[1])-q[3] for q in cols if t>=q[4] and c[1]<q[2]+.3]+[9]);res.append((t,*o,cd))
    R=np.array(res);cn=['B tapado','B fuera','V tapado','V fuera']
    for k in range(4):
        on=R[:,k+1]>.4;e=np.flatnonzero(np.diff(np.r_[0,on.astype(int),0]));print(n,cn[k],[f'{R[a,0]:.2f}-{R[b-1,0]:.2f}({R[a:b,k+1].max():.1f})' for a,b in zip(e[::2],e[1::2]) if b-a>2])
    on=R[:,5]<.35;e=np.flatnonzero(np.diff(np.r_[0,on.astype(int),0]));print(n,'camara pegada a roca',[f'{R[a,0]:.2f}-{R[b-1,0]:.2f}({R[a:b,5].min():.2f})' for a,b in zip(e[::2],e[1::2])])
