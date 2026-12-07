"""Modelo geométrico final de la habitación (cm).
Origen (0,0): esquina suelo entre la pared de la VENTANA (pared D, y=0) y la pared de la
ESTANTERÍA/CABECERA (pared A, x=0). Eje x: a lo largo de la pared de la ventana hacia la
pared del TV/puerta. Eje y: a lo largo de la pared de la estantería hacia la pared del espejo.
Cada valor: (estimación, mínimo, máximo). Genera habitacion.json, plano_cenital.svg y analisis_espacios.json.
"""
import json, math, numpy as np
from scipy import ndimage

Lx=(236,224,248); Ly=(322,312,332); Hc=(223,219,227)
LX,LY=Lx[0],Ly[0]

def rect(x0,y0,x1,y1): return [[x0,y0],[x1,y0],[x1,y1],[x0,y1]]

conf_txt={'A':'alta','M':'media','B':'baja'}

room={
 'sistema_coordenadas':{
   'unidades':'cm','origen':'esquina a nivel de suelo entre pared de la ventana y pared de la estantería/cabecera',
   'eje_x':'a lo largo de la pared de la ventana, hacia la pared del TV y la puerta',
   'eje_y':'a lo largo de la pared de la estantería, hacia la pared del espejo (cabecero de la cama)',
   'z':'altura sobre el suelo'},
 'habitacion':{
   'forma':'rectangular (ortogonalidad verificada: residuo de puntos de fuga 0.5-0.7°)',
   'largo_x':{'valor':Lx[0],'min':Lx[1],'max':Lx[2],'confianza':'media'},
   'ancho_y':{'valor':Ly[0],'min':Ly[1],'max':Ly[2],'confianza':'media'},
   'altura':{'valor':Hc[0],'min':Hc[1],'max':Hc[2],'confianza':'media-alta'},
   'superficie_m2':{'valor':round(Lx[0]*Ly[0]/1e4,2),'min':round(Lx[1]*Ly[1]/1e4,2),'max':round(Lx[2]*Ly[2]/1e4,2)},
   'paredes':{
     'D_ventana':{'linea':[[0,0],[LX,0]],'longitud':Lx[0],'contiene':['ventana','escritorio','closet']},
     'C_tv_puerta':{'linea':[[LX,0],[LX,LY]],'longitud':Ly[0],'contiene':['puerta','interruptor','TV','cama del perro (delante)']},
     'B_espejo':{'linea':[[LX,LY],[0,LY]],'longitud':Lx[0],'contiene':['lateral de la cama','espejo']},
     'A_estanteria':{'linea':[[0,LY],[0,0]],'longitud':Ly[0],'contiene':['extremo del escritorio','estantería','mesa de noche','cabecera']}}},
}

E={}  # elementos
def add(k,**kw): E[k]=kw
add('escritorio',pared='D (fondo contra la ventana) y A (extremo izquierdo contra la pared)',orientacion_deg=0,
    huella=rect(0,0,107,44),ancho=(107,103,112),profundidad=(44,41,47),altura=(66,64,69),confianza='media-alta',
    detalle={'cajonera':{'huella':rect(78,0,107,44),'ancho':(29,26,33),'composicion':'1 cajón + 2 huecos abiertos','confianza':'media'},
             'hueco_para_piernas':{'x':[2,78],'ancho_libre':(76,71,80)}},
    metodo='Homografía del plano del tablero escalada con el ancho del portátil (31,93 cm); altura por vertical cajonera→suelo; profundidad contrastada en 4 fotos (41,5 / 42,7 / 44-47 / 44)',
    fotos=['IMG_8521','IMG_8520','IMG_8524','IMG_8525'])
add('ventana',pared='D',huella_en_pared={'x':[2,99]},ancho=(97,92,102),altura_alfeizar=(92,89,95),
    altura_superior=(None,200,215),cortina_enrollable_superior=(221,215,224),confianza='media (borde superior oculto por la persiana: no medible)',
    metodo='Intersección de rayos con el plano de la pared D en IMG_8521',fotos=['IMG_8521','IMG_8524','IMG_8525'])
add('estanteria',pared='A (fondo contra la pared)',orientacion_deg=90,huella=rect(0,89.5,30,143.5),ancho=(54,50,58),profundidad=(30,28,35),altura=(173,168,180),
    confianza='alta en posición (3 fotos coinciden ±0,5 cm), media en ancho',
    metodo='Esquina frontal-inferior proyectada al suelo en 8521, 8520 y 8525 (89,5 / 89,1 / 89,0 cm de la pared de la ventana); 8524 da 98,5 (descartada: esquina ocluida en el borde del gran angular); altura por vertical en 8521; ancho/alto=0,310 en 8520',
    fotos=['IMG_8521','IMG_8520','IMG_8525','IMG_8524'],
    accesorios_encima='figuras LEGO y caja Funko en la parte superior (no aumentan la huella)')
add('mesa_de_noche',pared='A',orientacion_deg=90,huella=rect(0,145.5,46,202),ancho=(57,53,61),profundidad=(46,40,53),altura=(40.5,38,43),
    confianza='media (profundidad: baja-media)',metodo='Esquinas frontales al suelo en 8520; altura por vertical; 8519 confirma el lado izquierdo (y=200,4)',
    fotos=['IMG_8520','IMG_8519'])
add('cabecera',pared='A',huella=rect(0,211,6,322),ancho=(111,106,116),grosor=(6,3,9),altura=(82,78,86),confianza='media (grosor: baja, no medible)',
    metodo='Borde superior de la cabecera a altura conocida (82 cm, de 8520) proyectado en 8519; extremo izquierdo coincide con la esquina pared A/pared B',
    fotos=['IMG_8519','IMG_8520'])
add('cama',pared='B (lateral contra la pared del espejo), cabecera contra A',orientacion_deg=90,huella=rect(6,211,203,322),
    ancho=(111,106,116),largo_sin_cabecera=(197,189,205),largo_total=(203,195,211),altura_colchon=(55,50,60),
    distancia_pie_a_pared_TV=(33,25,42),confianza='media (cubrecama oculta el somier)',
    metodo='Ancho = cabecera (8519); comprobado por la esquina del cubrecama en 8523 (y=206,5 con el borde caído). Pie de cama: 8519 (28-36 cm a la pared C), 8523 (42 cm, borde del cubrecama), 8527 (25 cm)',
    fotos=['IMG_8519','IMG_8523','IMG_8527','IMG_8528'])
add('silla',tipo='silla fija de visita tipo ISO, 4 patas de tubo, tapizada, con apoyabrazos',
    posicion='posición registrada en IMG_8525 (empujada hacia la estantería)',
    patas_suelo={'trasera_izq':[18,74],'trasera_der':[68,81],'delantera_izq':[48,56],'delantera_der':[80,48]},
    huella=rect(15,44,82,90),ancho_total=(56,52,60),profundidad_total=(56,50,62),altura_total=(80,74,84),
    altura_asiento=(46,44,50),altura_apoyabrazos=(64,60,67),ancho_asiento=(44,41,48),separacion_patas_traseras=(50,46,55),
    superficie_ocupada_m2=(0.31,0.26,0.37),
    respaldo_superior={'x':[28,35],'y':[88,90],'nota':'ya toca la esquina frontal-derecha de la estantería (30, 89,5)'},
    confianza='media en posición, media-baja en dimensiones (proporciones ISO verificadas parcialmente)',
    metodo='Puntas de patas proyectadas al suelo en IMG_8525 (escala: profundidad y altura del escritorio); alturas por verticales',
    fotos=['IMG_8525','IMG_8526','IMG_8530','IMG_8521'])
add('closet_fijo',pared='D',huella=rect(107,0,236,60),ancho=(129,115,141),profundidad=(60,52,68),altura=(223,215,224),
    composicion='a la izquierda, estantes abiertos (~70-75 cm) con cajón; panel central; a la derecha, sección oculta detrás de la puerta abierta',
    confianza='baja (ancho deducido = largo de la pared − escritorio; profundidad NO medible directamente con estas fotos)',
    metodo='Ancho por diferencia; la profundidad tiene que ser menor que la distancia de la bisagra a la pared de la ventana (~75 cm)',
    fotos=['IMG_8531','IMG_8522','IMG_8521'])
add('puerta',pared='C',hueco_libre={'y':[75,137],'ancho':(62,57,67),'altura':(204,198,210)},bisagra=[LX,75],
    hoja={'ancho':(68,63,73),'alto':(201,195,206),'relacion_ancho_alto_medida':[0.326,0.347]},
    apertura='hacia DENTRO de la habitación; la bisagra está en el lado del closet/ventana; abierta 90° queda paralela a la pared de la ventana, delante del closet',
    radio_apertura=(68,63,73),hoja_abierta=[[LX-68,75],[LX,75]],marco_lado_cerradura_hasta_y=142,
    confianza='media',metodo='Relación ancho/alto de la hoja escala-invariante (8531: 0,326; 8522: 0,347); altura de cámara 126 cm (sesión de fotos nuevas, 8525/8527)',
    fotos=['IMG_8531','IMG_8522','IMG_8523'])
add('interruptor',pared='C',posicion=[LX,162],altura_centro=(88,85,91),nota='a 25 cm del marco de la puerta (8522: 24-27; 8523: 25,2)',fotos=['IMG_8522','IMG_8523'])
add('televisor',pared='C',tipo='TV plano de 50" (110×64 cm medido; consistente con 50")',huella_en_pared={'y':[182,292]},
    ancho=(110,106,114),alto=(64,61,67),borde_inferior=(115,111,119),borde_superior=(179,175,183),saliente_pared=(8,6,12),
    huella=rect(LX-8,182,LX,292),confianza='media-alta (validación: diagonal 127 cm ≈ 50")',fotos=['IMG_8523','IMG_8529','IMG_8527'])
add('espejo',pared='B',huella_en_pared={'x':[98,145]},ancho=(47,43,51),alto=(56,52,60),borde_inferior=(93,89,97),fotos=['IMG_8519'])
add('cama_perro',tipo='cama redonda/ovalada acolchada',centro=[202,178],huella=rect(169,151,236,206),dim_x=(67,58,75),dim_y=(55,48,64),altura=(18,14,24),
    confianza='baja-media (objeto blando sin bordes definidos)',fotos=['IMG_8523','IMG_8522','IMG_8519'])
add('papelera',huella=rect(219,201,236,221),altura=(30,25,35),movible=True,fotos=['IMG_8523','IMG_8527'])
add('mochila',huella=rect(211,292,236,322),altura=(45,40,50),movible=True,nota='en el hueco entre el pie de la cama y la pared del TV',fotos=['IMG_8527','IMG_8528'])
add('paquete_suelo',huella=rect(48,128,86,160),movible=True,confianza='baja',nota='bolsa/paquete delante de la estantería; objeto temporal',fotos=['IMG_8520','IMG_8521'])

def tri(v):
    if isinstance(v,tuple) and len(v)==3:
        est,mn,mx=v; d={'valor':est,'min':mn,'max':mx}
        if est is not None and mn is not None and mx is not None: d['margen_error']=round(max(mx-est,est-mn),1)
        return d
    if isinstance(v,dict): return {k:tri(x) for k,x in v.items()}
    return v
room['elementos']={k:{kk:tri(vv) for kk,vv in v.items()} for k,v in E.items()}

# ---------- análisis de espacios ----------
G=np.zeros((LY+1,LX+1),bool)  # [y,x] 1 cm
def fill(poly,arr=G):
    xs=[p[0] for p in poly]; ys=[p[1] for p in poly]
    arr[int(round(min(ys))):int(round(max(ys))),int(round(min(xs))):int(round(max(xs)))]=True
fixed=['escritorio','estanteria','mesa_de_noche','cabecera','cama','closet_fijo','televisor','cama_perro','papelera','mochila']
for k in fixed:
    if k=='televisor': continue  # a 115 cm de altura, no ocupa suelo
    fill(E[k]['huella'])
occ_nochair=G.copy()
chair=np.zeros_like(G); fill(E['silla']['huella'],chair)
door=np.zeros_like(G)
yy,xx=np.mgrid[0:LY+1,0:LX+1]
hx,hy=LX,75; R=68
door|=((xx-hx)**2+(yy-hy)**2<=R**2)&(xx<=hx)&(yy>=hy)
total=LX*LY/1e4
occ_furn=occ_nochair.sum()/1e4
free=~(occ_nochair|chair)
free_nodoor=free&~door
# espacio transitable: cabe un círculo de 60 cm (persona de pie/ caminando de lado)
def passable(mask,diam):
    r=diam//2; st=np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r
    return ndimage.binary_opening(mask,structure=st)
walk60=passable(free_nodoor,60)
walk45=passable(free_nodoor,45)
def gap_along(x0,x1,y_from,dir_mask=None):
    pass
res={'superficie_total_m2':round(total,2),
     'ocupada_por_muebles_fijos_m2':round(occ_furn,2),
     'ocupada_por_silla_m2':round(chair.sum()/1e4,2),
     'barrido_puerta_m2':round((door&~occ_nochair).sum()/1e4,2),
     'libre_bruto_m2':round(free.sum()/1e4,2),
     'libre_sin_barrido_puerta_m2':round(free_nodoor.sum()/1e4,2),
     'libre_transitable_ancho60_m2':round(walk60.sum()/1e4,2),
     'libre_transitable_ancho45_m2':round(walk45.sum()/1e4,2),
     'libre_no_aprovechable_m2':round((free_nodoor&~walk45).sum()/1e4,2)}
# distancias clave
D={
 'escritorio_frente_a_lateral_estanteria':{'valor':45.5,'min':42,'max':54,'nota':'solo en la franja x=0-30 (fondo de la estantería)'},
 'detras_silla_hasta_estanteria_actual':{'valor':0,'min':0,'max':3,'nota':'respaldo en contacto con la esquina (30, 89,5); patas traseras a 8-15 cm'},
 'recorrido_silla_hacia_atras_por_franja':{
     'x_0_30 (franja de la estantería)':{'hasta_obstaculo_desde_borde_escritorio':45.5},
     'x_30_46 (frente a la mesa de noche)':{'hasta_obstaculo_desde_borde_escritorio':101.5},
     'x_46_107 (frente a la cama)':{'hasta_obstaculo_desde_borde_escritorio':167}},
 'solape_lateral_silla_con_estanteria':{'valor':15,'min':8,'max':20,'nota':'la silla (x=15-82) invade 15 cm la franja de la estantería (x<30)'},
 'cama_lateral_a_escritorio':{'valor':167,'min':158,'max':176},
 'cama_lateral_a_frente_closet':{'valor':151,'min':140,'max':162,'nota':'tramo x=107-203'},
 'cama_lateral_a_cama_perro':{'valor':5,'min':0,'max':15},
 'pie_cama_a_pared_TV':{'valor':33,'min':25,'max':42,'nota':'ocupado por papelera y mochila; no es pasillo'},
 'mesa_noche_frente_a_cama_x':{'nota':'la mesa de noche (x=0-46) queda junto a la cabecera; separación lateral a la cabecera 9 cm (y=202→211)'},
 'estanteria_a_mesa_noche':{'valor':2,'min':0,'max':6},
 'puerta_barrido_a_cama_perro':{'valor':8,'min':0,'max':15,'nota':'el barrido llega hasta y=143; la cama del perro empieza en y≈151'},
 'paso_puerta_a_zona_central':{'valor':'el radio de la puerta deja libre la franja y=143-151 (8 cm) y la zona x<168','nota':'la entrada real ocurre por el hueco libre y=75-137 hacia x<168'},
}
ERG={'espacio_minimo_detras_escritorio_para_sentarse':{'valor':75,'rango':[70,80],'fuente':'práctica ergonómica habitual (silla + piernas)'},
     'espacio_para_levantarse_y_retroceder':{'valor':100,'rango':[90,110]},
     'diametro_de_giro_silla_ISO':{'valor':79,'nota':'diagonal de 56×56 cm'},
     'veredicto':'En la franja x=0-30 solo hay 45,5 cm (insuficiente). La silla se usa centrada en x≈49 porque el hueco para las piernas del escritorio va de x=2 a x=78; su mitad izquierda (x=15-30) queda dentro de la franja de la estantería y por eso choca. En x≥46 hay 167 cm libres (suficiente).'}
room['analisis_espacios']={'areas':res,'distancias':D,'requisitos_ergonomicos':ERG,
  'restricciones':[
   'Barrido de la puerta: cuarto de círculo de radio 68 cm con centro en la bisagra (236,75); abierta tapa los últimos ~68 cm del closet (x=168-236)',
   'La parte derecha del closet solo se usa con la puerta cerrada o entornada',
   'Los cajones/estantes del closet necesitan ~45-60 cm libres delante (y=60→105-120)',
   'La estantería (x=0-30, y=89,5-143,5) limita el retroceso de la silla en el extremo izquierdo del escritorio',
   'La ventana (alféizar a 92 cm) queda sobre el escritorio; no limita el suelo',
   'El TV (115-179 cm de altura) no ocupa suelo; la cama del perro y la papelera están debajo de él'],
  'espacios_no_aprovechables':[
   {'zona':'hueco pie de cama - pared TV','rect':rect(203,211,236,322),'motivo':'33 cm de ancho, solo para guardar cosas'},
   {'zona':'detrás de la hoja abierta','rect':rect(168,60,236,75),'motivo':'franja de 15 cm entre el closet y la hoja abierta'},
   {'zona':'rendija cama perro - cama','motivo':'≈5 cm'},
   {'zona':'franja estantería-escritorio','rect':rect(0,44,30,89.5),'motivo':'45,5 cm: no cabe la silla'}]}
json.dump(room,open('habitacion.json','w'),ensure_ascii=False,indent=1)
json.dump(res,open('analisis_espacios.json','w'),ensure_ascii=False,indent=1)
print(json.dumps(res,indent=1,ensure_ascii=False))

# ---------- SVG ----------
S=2.6; M=95
W=int(LX*S+2*M+410); Hh=int(LY*S+2*M+40)
def P(x,y): return (M+x*S, M+y*S)  # vista cenital real: pared de la ventana ARRIBA (mirando a la ventana, la pared A queda a la izquierda)
def poly(pts,fill,stroke='#333',sw=1.2,op=1,dash=None):
    s=' '.join(f'{P(*p)[0]:.1f},{P(*p)[1]:.1f}' for p in pts)
    d=f' stroke-dasharray="{dash}"' if dash else ''
    return f'<polygon points="{s}" fill="{fill}" fill-opacity="{op}" stroke="{stroke}" stroke-width="{sw}"{d}/>'
def text(x,y,t,size=11,anchor='middle',color='#111',weight='normal'):
    X,Y=P(x,y); return f'<text x="{X:.1f}" y="{Y:.1f}" font-size="{size}" text-anchor="{anchor}" fill="{color}" font-family="Helvetica,Arial,sans-serif" font-weight="{weight}">{t}</text>'
out=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{Hh}" viewBox="0 0 {W} {Hh}">','<rect width="100%" height="100%" fill="#fff"/>']
# grid 10 cm
for gx in range(0,LX+1,10):
    out.append(f'<line x1="{P(gx,0)[0]}" y1="{P(gx,0)[1]}" x2="{P(gx,LY)[0]}" y2="{P(gx,LY)[1]}" stroke="#eee" stroke-width="{1.2 if gx%50==0 else 0.5}"/>')
for gy in range(0,LY+1,10):
    out.append(f'<line x1="{P(0,gy)[0]}" y1="{P(0,gy)[1]}" x2="{P(LX,gy)[0]}" y2="{P(LX,gy)[1]}" stroke="#eee" stroke-width="{1.2 if gy%50==0 else 0.5}"/>')
# libre transitable sombreado
for y in range(0,LY,2):
    row=walk60[y]; x=0
    while x<LX:
        if row[x]:
            x0=x
            while x<LX and row[x]: x+=1
            X0,Y0=P(x0,y); out.append(f'<rect x="{X0:.1f}" y="{Y0:.1f}" width="{(x-x0)*S:.1f}" height="{2*S:.1f}" fill="#d9f2d9"/>')
        x+=1
# walls
wt=10
out.append(poly([[-wt/2,-wt/2],[LX+wt/2,-wt/2],[LX+wt/2,LY+wt/2],[-wt/2,LY+wt/2]],'none','#000',sw=wt*S/2.2))
# window
x0,x1=2,99; a,b=P(x0,-wt/2),P(x1,-wt/2)
out.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="#4aa3ff" stroke-width="10"/>')
out.append(text(50,-14,'VENTANA 97 cm (alféizar 92)',10,color='#1565c0'))
# door opening (erase wall), leaf, swing
a,b=P(LX,137),P(LX+wt+1,75)
out.append(f'<rect x="{a[0]}" y="{a[1]}" width="{b[0]-a[0]}" height="{b[1]-a[1]}" fill="#fff"/>')
hx,hy=P(LX,75)
lx,ly=P(LX-68,75)
out.append(f'<path d="M {hx} {hy} L {lx} {ly} A {68*S} {68*S} 0 0 0 {P(LX,143)[0]} {P(LX,143)[1]} Z" fill="#fff3cd" fill-opacity="0.7" stroke="#c9a227" stroke-dasharray="5,3"/>')
out.append(f'<line x1="{hx}" y1="{hy}" x2="{lx}" y2="{ly}" stroke="#8d5524" stroke-width="4"/>')
out.append(text(LX-34,70,'hoja abierta 68',9,color='#8d5524'))
out.append(text(LX+8,106,'PUERTA',10,'start','#8d5524','bold'))
out.append(text(LX+8,96,'hueco 62 cm',9,'start','#8d5524'))
# switch
sx,sy=P(LX,162); out.append(f'<rect x="{sx-3}" y="{sy-5}" width="6" height="10" fill="#555"/>'); out.append(text(LX+8,160,'interruptor (88 cm)',9,'start','#555'))
cols={'escritorio':'#e8d2a6','estanteria':'#c9b8a3','mesa_de_noche':'#e6c99a','cabecera':'#444','cama':'#a9bfdc','closet_fijo':'#c27a45','cama_perro':'#777','papelera':'#ddd','mochila':'#333','paquete_suelo':'#999','televisor':'#111'}
labels={'escritorio':'ESCRITORIO 107×44 h66','estanteria':'ESTANTERÍA 54×30 h173','mesa_de_noche':'MESA NOCHE 57×46 h40','cama':'CAMA 197×111 (+cabecera 6)','closet_fijo':'CLÓSET FIJO ~129×60 (prof. sin verificar)','cama_perro':'cama perro','papelera':'','mochila':'','paquete_suelo':'paquete','televisor':''}
for k in ['closet_fijo','escritorio','estanteria','mesa_de_noche','cama','cabecera','cama_perro','papelera','mochila','paquete_suelo','televisor']:
    e=E[k]; dash='4,3' if e.get('movible') or k=='closet_fijo' else None
    if k=='cama_perro':
        cx,cy=P(*e['centro']); out.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{67/2*S}" ry="{55/2*S}" fill="#777" fill-opacity="0.55" stroke="#333"/>')
    else:
        out.append(poly(e['huella'],cols[k],op=0.85 if k not in('paquete_suelo',) else 0.4,dash=dash))
    xs=[p[0] for p in e['huella']]; ys=[p[1] for p in e['huella']]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2
    if labels.get(k):
        if k=='estanteria': out.append(f'<text transform="translate({P(cx,cy)[0]+4},{P(cx,cy)[1]}) rotate(-90)" font-size="10" text-anchor="middle" font-family="Helvetica,Arial" fill="#111">{labels[k]}</text>')
        elif k=='mesa_de_noche': out.append(text(cx,cy,'MESA NOCHE',9)+text(cx,cy-5,'57×46 h40',8))
        else: out.append(text(cx,cy,labels[k],10 if k!='cama_perro' else 9))
# cajonera
out.append(poly(E['escritorio']['detalle']['cajonera']['huella'],'none','#8a6d3b',dash='3,2'))
out.append(text(92.5,30,'cajonera',8,color='#6b5530'))
# TV label
X,Y=P(LX-12,237); out.append(f'<text transform="translate({X},{Y}) rotate(-90)" font-size="9" text-anchor="middle" font-family="Helvetica,Arial" fill="#fff">TV 50" h115-179</text>')
# mirror
a,b=P(98,LY),P(145,LY); out.append(f'<line x1="{a[0]}" y1="{a[1]-3}" x2="{b[0]}" y2="{b[1]-3}" stroke="#7fd3ff" stroke-width="5"/>'); out.append(text(121.5,LY+12,'espejo (h93-149)',9,color='#1565c0'))
# chair
c=E['silla']; out.append(poly(c['huella'],'#222',op=0.25,dash='3,2'))
for nm,(x,y) in c['patas_suelo'].items():
    X,Y=P(x,y); out.append(f'<circle cx="{X}" cy="{Y}" r="3.5" fill="#000"/>')
out.append(text(48.5,63,'SILLA',10,weight='bold')); out.append(text(48.5,70,'~56×56',8))
# collision marker
X,Y=P(30,89.5); out.append(f'<circle cx="{X}" cy="{Y}" r="9" fill="none" stroke="#d00" stroke-width="2.5"/>')
out.append(text(36,97,'choque silla-estantería',9,'start','#d00','bold'))
# dimension lines
def dim(x0,y0,x1,y1,t,off=0,horizontal=True,color='#d00'):
    A,B=P(x0,y0),P(x1,y1)
    s=f'<line x1="{A[0]}" y1="{A[1]}" x2="{B[0]}" y2="{B[1]}" stroke="{color}" stroke-width="1" marker-start="url(#a)" marker-end="url(#a)"/>'
    return s+text((x0+x1)/2+(0 if horizontal else 2),(y0+y1)/2+(2 if horizontal else 0),t,9,'middle' if horizontal else 'start',color)
out.insert(1,'<defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,2 L10,5 L0,8 z" fill="#d00"/></marker></defs>')
out.append(dim(15,44,15,89.5,'45,5',horizontal=False))
out.append(dim(95,44,95,211,'167',horizontal=False))
out.append(dim(203,270,236,270,'33',color='#d00'))
# overall dims
out.append(text(LX/2,LY+28,f'pared espejo (B): {Lx[0]} cm [{Lx[1]}–{Lx[2]}]',12,weight='bold'))
out.append(text(LX/2,-30,f'pared ventana (D): {Lx[0]} cm [{Lx[1]}–{Lx[2]}]',12,weight='bold'))
X,Y=P(-24,LY/2); out.append(f'<text transform="translate({X},{Y}) rotate(-90)" font-size="12" font-weight="bold" text-anchor="middle" font-family="Helvetica,Arial">pared estantería/cabecera (A): {Ly[0]} cm [{Ly[1]}–{Ly[2]}]</text>')
X,Y=P(LX+52,LY/2+40); out.append(f'<text transform="translate({X},{Y}) rotate(90)" font-size="12" font-weight="bold" text-anchor="middle" font-family="Helvetica,Arial">pared TV/puerta (C): {Ly[0]} cm</text>')
# origin
X,Y=P(0,0); out.append(f'<circle cx="{X}" cy="{Y}" r="5" fill="#d00"/>'); out.append(f'<text x="{X-48}" y="{Y-14}" font-size="11" fill="#d00" font-family="Helvetica">(0,0)</text>')
# legend
lx0=M+LX*S+175; ly0=M
leg=[('#d9f2d9','suelo libre transitable (cabe Ø60 cm)'),('#fff3cd','barrido de la puerta (r=68)'),('#222','silla (huella, posición de IMG_8525)'),('#c27a45','clóset fijo'),('none','— — objeto movible / poco seguro')]
out.append(f'<text x="{lx0}" y="{ly0}" font-size="14" font-weight="bold" font-family="Helvetica">Plano cenital – estado ACTUAL</text>')
out.append(f'<text x="{lx0}" y="{ly0+18}" font-size="11" font-family="Helvetica">Escala 1:{round(100/S*37.8/10)} aprox. · cuadrícula 10 cm</text>')
for i,(c_,t) in enumerate(leg):
    yy_=ly0+45+i*22
    out.append(f'<rect x="{lx0}" y="{yy_-11}" width="16" height="14" fill="{c_}" fill-opacity="{0.35 if c_=="#222" else 1}" stroke="#555"/>')
    out.append(f'<text x="{lx0+24}" y="{yy_}" font-size="11" font-family="Helvetica">{t}</text>')
notes=[f'Habitación {Lx[0]}×{Ly[0]} cm · altura {Hc[0]} cm',f'Superficie {total:.2f} m² (±0,4)',f'Libre transitable: {res["libre_transitable_ancho60_m2"]} m²',
 'Origen: esquina ventana–estantería','x → hacia la pared TV/puerta','y → hacia la pared del espejo','Medidas en cm; rangos en habitacion.json']
for i,t in enumerate(notes):
    out.append(f'<text x="{lx0}" y="{ly0+175+i*17}" font-size="11" font-family="Helvetica">{t}</text>')
out.append('</svg>')
open('plano_cenital.svg','w').write('\n'.join(out))
print('svg ok',W,Hh)
