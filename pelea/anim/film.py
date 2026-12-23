"""Reloj de la pelicula: tiempo de pantalla -> (acto, tiempo de accion). Las dos camaras lentas son ritmo real, no cuadros interpolados."""
import json,numpy as np
from scipy.interpolate import PchipInterpolator
H=960
def ramp(a,b,keys):
    t=np.arange(int((b-a)*H)+1)/H+a; k=np.array(keys,float); r=PchipInterpolator(k[:,0],k[:,1])(np.clip(t,k[0,0],k[-1,0])); w=a+np.concatenate([[0],np.cumsum((r[1:]+r[:-1])/2)/H]); return t,w
t4,w4=ramp(20,27,[(20,1),(21.78,1),(21.98,.17),(23.18,.17),(23.45,1),(27,1)])
t8,w8=ramp(47,54,[(47,1),(49.16,1),(49.36,.155),(51.16,.155),(51.26,.10),(51.74,.10),(51.92,1),(54,1)])
acts=[['a1',0,6],['a2',6,13],['a3',13,20],['a4',20,27],['a5',27,35],['a6',35,42],['a7',42,47],['a8',47,54],['a9',54,60]]
inv=lambda t,w,x:float(np.interp(x,w,t))
print('contacto 1 en pelicula',inv(t4,w4,21.905),'fin a4',w4[-1],'| punos',inv(t8,w8,49.30),'explosion',inv(t8,w8,49.62),'fin a8',w8[-1])
json.dump(dict(acts=acts,H=H,map=dict(a4=[round(float(x),5) for x in w4],a8=[round(float(x),5) for x in w8])),open('data/film.json','w'))
