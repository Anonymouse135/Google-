"""Distribución reorganizada por el usuario (vídeo IMG_8532). Mismo sistema de coordenadas
que modelo.py. Las posiciones salen de la lectura cualitativa del vídeo (quién toca a quién y
contra qué pared) más las dimensiones ya medidas de cada mueble. No hay medición métrica nueva:
los muebles no cambian de tamaño, solo de sitio."""
import json, numpy as np
from scipy import ndimage
LX,LY=236,322
def rect(x0,y0,x1,y1): return [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
E={
 'escritorio':dict(h=rect(0,0,107,44),c='#e8d2a6',t='ESCRITORIO 107×44',nota='sin cambios'),
 'closet_fijo':dict(h=rect(107,0,236,60),c='#c27a45',t='CLÓSET ~129×60',nota='fijo'),
 'cabecera':dict(h=rect(0,316,111,322),c='#444',t='',nota='ahora contra la pared del espejo (B)'),
 'cama':dict(h=rect(0,119,111,316),c='#a9bfdc',t='CAMA 111×197',nota='lateral contra la pared A; pie hacia el escritorio. Pegada a la pared A según el vídeo (sin verificar al cm)'),
 'mesa_de_noche':dict(h=rect(111,276,168,322),c='#e6c99a',t='MESA NOCHE',nota='junto a la cabecera, lado de la habitación'),
 'estanteria':dict(h=rect(182,292,236,322),c='#c9b8a3',t='ESTANTERÍA 54×30',nota='esquina pared espejo / pared TV; hueco con la mesa de noche ≈14 (0–26, depende de Lx)'),
 'cama_perro':dict(el=(196,263,29,27),h=rect(167,236,225,290),c='#777',t='cama perro',nota='delante de la estantería, bajo el TV'),
 'papelera':dict(h=rect(219,212,236,232),c='#ddd',t='',nota='contra la pared del TV'),
 'silla':dict(h=rect(22,50,78,106),c='#222',t='SILLA',nota='frente al hueco de piernas; respaldo a ~10 cm del pie de la cama'),
}
G=np.zeros((LY+1,LX+1),bool)
for k,e in E.items():
    if k=='silla': continue
    if 'el' in e:
        cx,cy,rx,ry=e['el']; yy,xx=np.mgrid[0:LY+1,0:LX+1]; G|=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
    else:
        (x0,y0),(x1,_),(_,y1),_=e['h']; G[y0:y1,x0:x1]=True
chair=np.zeros_like(G); chair[50:106,22:78]=True
yy,xx=np.mgrid[0:LY+1,0:LX+1]
door=((xx-LX)**2+(yy-75)**2<=68**2)&(yy>=75)
free=~(G|chair); fnd=free&~door
st=lambda r:np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r
walk60=ndimage.binary_opening(fnd,structure=st(30))
walk45=ndimage.binary_opening(fnd,structure=st(22))
res={'superficie_total_m2':round(LX*LY/1e4,2),'ocupada_muebles_m2':round(G.sum()/1e4,2),'ocupada_silla_m2':round(chair.sum()/1e4,2),
 'barrido_puerta_libre_m2':round((door&~G).sum()/1e4,2),'barrido_puerta_invadido_m2':round((door&G).sum()/1e4,3),
 'libre_sin_barrido_m2':round(fnd.sum()/1e4,2),'libre_transitable_ancho60_m2':round(walk60.sum()/1e4,2),'libre_transitable_ancho45_m2':round(walk45.sum()/1e4,2)}
D={'frente_escritorio_a_pie_cama':{'valor':75,'min':64,'max':86,'nota':'en todo el ancho del escritorio (x 0–107)'},
   'paso_esquina_closet_a_esquina_pie_cama':{'valor':round(float(np.hypot(111-107,119-60))),'min':48,'max':70,'nota':'único paso entre la zona de escritorio y el centro'},
   'lateral_cama_a_pared_TV':{'valor':125,'min':110,'max':140},'lateral_cama_a_cama_perro':{'valor':56,'min':40,'max':70},
   'frente_closet_a_pie_cama':{'valor':59,'min':48,'max':70,'nota':'solo en x≈107–111; delante del resto del clóset no hay nada hasta la cama del perro'},
   'barrido_puerta_a_obstaculo_mas_cercano':{'valor':57,'nota':'hoja abierta (x 168) a cama (x 111); y 143 a cama perro (y 235) = 92'},
   'TV_angulo_desde_cama_sentado_en_cabecera':{'valor_grados':72,'distancia_cm':185,'nota':'el TV queda a un lado, no de frente'}}
json.dump({'origen':'vídeo IMG_8532 (reorganización hecha por el usuario)','elementos':{k:{'huella':v['h'],'nota':v['nota']} for k,v in E.items()},
  'puerta':{'bisagra':[236,75],'radio':68},'televisor':{'huella':rect(228,182,236,292),'altura':[115,179]},
  'areas':res,'distancias':D},open('distribucion_reorganizada.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(res,indent=1))
# --- SVG (vista cenital real: ventana arriba) ---
S=2.6;M=95;W=int(LX*S+2*M+410);H=int(LY*S+2*M+40)
P=lambda x,y:(M+x*S,M+y*S)
def poly(h,f,op=.85,dash=None):
    s=' '.join(f'{P(*p)[0]:.1f},{P(*p)[1]:.1f}' for p in h); d=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<polygon points="{s}" fill="{f}" fill-opacity="{op}" stroke="#333" stroke-width="1.2"{d}/>'
def tx(x,y,t,sz=11,a='middle',c='#111',w='normal'):
    X,Y=P(x,y); return f'<text x="{X:.1f}" y="{Y:.1f}" font-size="{sz}" text-anchor="{a}" fill="{c}" font-weight="{w}" font-family="Helvetica,Arial">{t}</text>'
o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="100%" height="100%" fill="#fff"/>',
   '<defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,2 L10,5 L0,8 z" fill="#d00"/></marker></defs>']
for g in range(0,LX+1,10): o.append(f'<line x1="{P(g,0)[0]}" y1="{P(g,0)[1]}" x2="{P(g,LY)[0]}" y2="{P(g,LY)[1]}" stroke="#eee" stroke-width="{1.2 if g%50==0 else .5}"/>')
for g in range(0,LY+1,10): o.append(f'<line x1="{P(0,g)[0]}" y1="{P(0,g)[1]}" x2="{P(LX,g)[0]}" y2="{P(LX,g)[1]}" stroke="#eee" stroke-width="{1.2 if g%50==0 else .5}"/>')
for y in range(0,LY,2):
    r=walk60[y];x=0
    while x<LX:
        if r[x]:
            x0=x
            while x<LX and r[x]: x+=1
            X0,Y0=P(x0,y); o.append(f'<rect x="{X0:.1f}" y="{Y0:.1f}" width="{(x-x0)*S:.1f}" height="{2*S:.1f}" fill="#d9f2d9"/>')
        x+=1
wt=10; o.append(poly([[-wt/2,-wt/2],[LX+wt/2,-wt/2],[LX+wt/2,LY+wt/2],[-wt/2,LY+wt/2]],'none',1).replace('stroke-width="1.2"',f'stroke-width="{wt*S/2.2}"').replace('#333','#000'))
a,b=P(2,-wt/2),P(99,-wt/2); o.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="#4aa3ff" stroke-width="10"/>'); o.append(tx(50,-14,'VENTANA',10,c='#1565c0'))
a,b=P(LX,75),P(LX+wt+1,137); o.append(f'<rect x="{a[0]}" y="{a[1]}" width="{b[0]-a[0]}" height="{b[1]-a[1]}" fill="#fff"/>')
h=P(LX,75);l=P(LX-68,75);e=P(LX,143)
o.append(f'<path d="M {h[0]} {h[1]} L {l[0]} {l[1]} A {68*S} {68*S} 0 0 0 {e[0]} {e[1]} Z" fill="#fff3cd" fill-opacity=".7" stroke="#c9a227" stroke-dasharray="5,3"/>')
o.append(f'<line x1="{h[0]}" y1="{h[1]}" x2="{l[0]}" y2="{l[1]}" stroke="#8d5524" stroke-width="4"/>'); o.append(tx(LX+8,108,'PUERTA',10,'start','#8d5524','bold'))
a,b=P(98,LY),P(145,LY); o.append(f'<line x1="{a[0]}" y1="{a[1]-3}" x2="{b[0]}" y2="{b[1]-3}" stroke="#7fd3ff" stroke-width="5"/>'); o.append(tx(121.5,LY+12,'espejo',9,c='#1565c0'))
for k,e_ in E.items():
    dash='3,2' if k in('silla','papelera') else None
    if 'el' in e_:
        cx,cy,rx,ry=e_['el'];X,Y=P(cx,cy); o.append(f'<ellipse cx="{X}" cy="{Y}" rx="{rx*S}" ry="{ry*S}" fill="#777" fill-opacity=".55" stroke="#333"/>')
    else: o.append(poly(e_['h'],e_['c'],.25 if k=='silla' else .85,dash))
    xs=[p[0] for p in e_['h']];ys=[p[1] for p in e_['h']]
    if e_['t']: o.append(tx((min(xs)+max(xs))/2,(min(ys)+max(ys))/2+1,e_['t'],9 if k in('mesa_de_noche','estanteria','cama_perro') else 10,w='bold' if k=='silla' else 'normal'))
X,Y=P(228,182);o.append(f'<rect x="{X}" y="{Y}" width="{8*S}" height="{110*S}" fill="#111"/>'); o.append(tx(222,190,'TV',9,'end'))
def dim(x0,y0,x1,y1,t,dx=2):
    A,B=P(x0,y0),P(x1,y1); return f'<line x1="{A[0]}" y1="{A[1]}" x2="{B[0]}" y2="{B[1]}" stroke="#d00" marker-start="url(#a)" marker-end="url(#a)"/>'+tx((x0+x1)/2+dx,(y0+y1)/2+2,t,10,'start','#d00','bold')
o.append(dim(90,44,90,119,'75'))
o.append(dim(107,60,111,119,'≈59 paso',3))
o.append(dim(111,200,236,200,'125',-8))
o.append(dim(111,250,167,250,'56',-6))
X,Y=P(0,0);o.append(f'<circle cx="{X}" cy="{Y}" r="5" fill="#d00"/><text x="{X-48}" y="{Y-14}" font-size="11" fill="#d00" font-family="Helvetica">(0,0)</text>')
lx=M+LX*S+175;ly=M
o.append(f'<text x="{lx}" y="{ly}" font-size="14" font-weight="bold" font-family="Helvetica">Distribución REORGANIZADA (vídeo IMG_8532)</text>')
for i,t in enumerate(['Vista cenital real: ventana arriba','Cuadrícula 10 cm · medidas en cm','Verde: suelo libre transitable (cabe Ø60)','Amarillo: barrido de la puerta (r=68)',
  f'Libre transitable: {res["libre_transitable_ancho60_m2"]} m² (antes 1,77)','Posiciones leídas del vídeo, no medidas:','tolerancia típica ±10 cm']):
    o.append(f'<text x="{lx}" y="{ly+24+i*18}" font-size="11" font-family="Helvetica">{t}</text>')
o.append('</svg>'); open('plano_reorganizado.svg','w').write('\n'.join(o)); print(W,H)
