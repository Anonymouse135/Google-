# Reconstrucción geométrica y medición de la habitación a partir de fotografías

**Estado:** layout ACTUAL. No incluye propuestas de reorganización.
**Unidades:** centímetros, salvo que se indique otra unidad.
**Archivos:**

| Archivo | Contenido |
|---|---|
| `informe.md` | Este informe técnico |
| `habitacion.json` | Datos completos para otra IA: dimensiones, coordenadas, orientación, rangos |
| `plano_cenital.svg` / `plano_cenital.png` | Plano cenital a escala, generado por programa |
| `analisis_espacios.json` | Áreas libres y ocupadas, calculadas por rasterizado a 1 cm |
| `scripts/` | Código reproducible: detección de líneas, puntos de fuga, calibración, modelo |

---

## 1. Metodología

### 1.1 Material

13 fotografías de 1512 × 2016 px tras corregir la orientación EXIF. Los EXIF no traen distancia focal porque la mensajería los eliminó, así que la focal se ha **estimado geométricamente** foto a foto.

| Serie | Fotos | Lente | f estimada | Altura de cámara deducida |
|---|---|---|---|---|
| 1 | IMG_8519 – IMG_8524 | Gran angular 0,5× | 791 – 829 px | 137,6 cm (3 fotos: 137,5 / 137,8 / 137,7) |
| 2 | IMG_8525 – IMG_8531 | 1× | 1388 – 1461 px | ≈ 126 cm (127,2 / 125,5) |

Que tres fotos independientes den la misma altura de cámara (±0,2 cm) confirma que la cadena de escala es coherente.

### 1.2 Calibración por puntos de fuga

1. **Detección de segmentos.** Se usa LSD de OpenCV (`cv2.createLineSegmentDetector`) y se descartan los segmentos de menos de 40 px.
2. **Tres puntos de fuga ortogonales.** Se estiman por RANSAC (hipótesis Manhattan: paredes perpendiculares y vertical) con 4000 iteraciones y umbral angular de 1,5°. Después se refinan por mínimos cuadrados (`scipy.optimize.least_squares`) sobre la rotación (Rodrigues) y la focal.
3. **Focal.** Sale de la ortogonalidad: f² = −(v₁ − c)·(v₂ − c), con el punto principal en el centro de la imagen.
4. **Distorsión del gran angular.** El residuo de rectitud es de 0,5 – 0,7° (rms) incluso cerca de los bordes, así que el modelo pinhole es suficiente en la zona central. Los puntos a menos de ~150 px del borde de las fotos 0,5× se han ponderado a la baja o descartado; es el caso de la estantería en IMG_8524.
5. **Ortogonalidad.** Queda verificada: la habitación se trata como un **rectángulo**.

### 1.3 Medición métrica

Con R (rotación) y f conocidas, cada píxel define un rayo 3D.

- **Puntos del suelo o de un plano horizontal de altura conocida:** se obtienen intersecando el rayo con ese plano.
- **Alturas:** se toma el punto de suelo y la vertical que pasa por él, y se interseca con el rayo del punto superior.
- **Puntos sobre una pared:** se interseca el rayo con el plano vertical de esa pared.

### 1.4 Cadena de escala

1. **Referencia primaria: el portátil HP EliteBook x360 1040 G8 14″.** Medidas oficiales: **31,93 × 20,24 × 1,69 cm** (12,57 × 7,97 × 0,67 in). En IMG_8521 se mide el borde frontal de la base: **31,9 cm**. Con eso, la cámara queda **71,5 cm sobre el tablero**.
   - Comprobación: la altura de la tapa da 18,2 cm frente a los ~19 esperables, un error menor del 5 %.
2. **Escritorio.** La altura cámara–suelo menos la altura cámara–tablero da un escritorio de **66 cm**, confirmado con la vertical de la cajonera: 65,3 – 67,9 cm.
3. **Resto de fotos.** La escala se propaga mediante objetos comunes a varias fotos:
   - altura de la estantería (173),
   - altura de la mesa de noche (40,5),
   - fondo del escritorio (44),
   - altura del cabecero (82),
   - altura de cámara constante en cada serie.
4. **Comprobación independiente: el TV.** Se mide en 110 × 64 cm, diagonal 127 cm. Eso corresponde a un **50″**, cuyo tamaño estándar es 110,7 × 62,3 cm. Encaja con la escala y no se ha usado como entrada.
5. **Puerta.** Se usa la relación ancho/alto de la hoja, que no depende de la escala (8531: 0,326; 8522: 0,347), junto con la altura de cámara de la serie 2.
6. **Referencias rechazadas:**
   - **Caja Funko:** da 15,1 cm frente a los 11,4 cm de la caja estándar. El formato de caja es desconocido, así que no es fiable.
   - **Placa del interruptor:** tamaño desconocido; no se ha usado como referencia.

### 1.5 Fuentes de las dimensiones del portátil

- HP, ficha técnica (QuickSpecs/brochure): https://content.etilize.com/Manufacturer-Brochure/1067101965.pdf
- https://www.productindetail.com/pn/hp-elitebook-x360-1040-g8-notebook
- https://nanoreview.net/en/laptop/hp-elitebook-x360-1040-g8

---

## 2. Sistema de coordenadas

```
            pared B (espejo)  y = 322
      ┌──────────────────────────────┐
      │ cabecera ── CAMA ──          │ TV
 pared│ mesa noche          cama perro│ pared C
  A   │ estantería          ╲ puerta  │ (TV/puerta)
 x=0  │ silla                ╲        │ x = 236
      │ ESCRITORIO  │ CLÓSET          │
      └──────────────────────────────┘
   (0,0)    pared D (ventana)  y = 0
```

- **Origen (0,0,0):** esquina a nivel del suelo entre la pared de la ventana (D) y la pared de la estantería y la cabecera (A).
- **x:** a lo largo de la pared de la ventana, hacia la pared del TV y la puerta (C).
- **y:** a lo largo de la pared de la estantería, hacia la pared del espejo (B).
- **z:** altura sobre el suelo.

Convención de orientación: 0° significa que el frente útil mira hacia +y (se aleja de la ventana). 90° significa que mira hacia +x (se aleja de la pared A).

---

## 3. Tabla completa de dimensiones

**Leyenda de confianza:**

- **A (alta):** varias fotos o métodos coinciden.
- **M (media):** una medición directa buena, o varias con dispersión.
- **B (baja):** deducida o parcialmente ocluida.

### 3.1 Habitación

| Elemento | Valor | Mín | Máx | ± | Conf. | Método | Fotos |
|---|---|---|---|---|---|---|---|
| Largo x: paredes D y B (ventana / espejo) | **236** | 224 | 248 | 12 | M | Suma: cabecera + cama + hueco al pie (8519); posición de las paredes A y C desde la misma cámara | 8519, 8523, 8527 |
| Ancho y: paredes A y C (estantería / TV-puerta) | **322** | 312 | 332 | 10 | M | Cadena 8520 + ancho de cabecera; la esquina A/B coincide con el extremo de la cabecera (8519) | 8520, 8519, 8523 |
| Altura libre (suelo a techo) | **223** | 219 | 227 | 4 | M-A | Vertical suelo–techo en 4 fotos: 222,7–225,8 / 221,9–223,3 / 223,0 / 215 (débil) | 8520, 8519, 8521, 8523 |
| Superficie | **7,60 m²** | 6,99 | 8,23 | 0,4 | M | Lx × Ly | — |
| Pared A (estantería / cabecera) | 322 | 312 | 332 | 10 | M | = Ly | |
| Pared B (espejo) | 236 | 224 | 248 | 12 | M | = Lx | |
| Pared C (TV / puerta) | 322 | 312 | 332 | 10 | M | = Ly | |
| Pared D (ventana) | 236 | 224 | 248 | 12 | M | = Lx | |

**Comprobación cruzada en la pared D.** Escritorio (107) + clóset (129) = 236, igual a Lx. Sin embargo, el ancho del clóset se ha *deducido* de Lx, así que esto no es una verificación independiente.

**Comprobación cruzada en la pared C.** Las posiciones medidas en distintas fotos encajan dentro de 322 ± 10:

- puerta de y = 75 a 143,
- interruptor en y = 162,
- cama del perro de y = 151 a 206,
- TV de y = 182 a 292,
- esquina B/C a 30 cm del borde del TV (8523).

### 3.2 Aberturas y elementos fijos

| Elemento | Valor | Mín | Máx | ± | Conf. | Método | Fotos |
|---|---|---|---|---|---|---|---|
| **Ventana:** posición en la pared D | x = 2 → 99 | | | 5 | M | Rayos intersecados con el plano de la pared D | 8521, 8524, 8525 |
| Ventana: ancho | **97** | 92 | 102 | 5 | M | | |
| Ventana: altura del alféizar | **92** | 89 | 95 | 3 | M | | |
| Ventana: borde superior del vano | **no medible** | ≥200 | 215 | — | — | Lo oculta el cajón de la persiana; el cajón termina a 221 | |
| **Puerta:** pared C, hueco libre | y = 75 → 137 | | | 6 | M | | 8531, 8522, 8523 |
| Puerta: ancho del hueco libre | **62** | 57 | 67 | 5 | M | Escala de cámara a 125 cm (8522) | 8522 |
| Puerta: hoja (ancho × alto) | **68 × 201** | 63×195 | 73×206 | 5 / 6 | M | Relación ancho/alto 0,326–0,347 y altura de cámara de la serie 2 | 8531, 8522 |
| Puerta: altura libre del hueco | 204 | 198 | 210 | 6 | M | | 8522 |
| Puerta: bisagra | (236, 75), lado del clóset | | | 6 | M | Visible en 8531 | 8531 |
| Puerta: sentido de apertura | **hacia dentro**; abierta 90° queda paralela a la pared D, delante del clóset | | | | A | 8531 la muestra abierta | 8531 |
| Puerta: radio de barrido | **68** | 63 | 73 | 5 | M | = ancho de la hoja | |
| Puerta: marco del lado de la cerradura | hasta y ≈ 143 | | | 6 | M | 179 cm desde la pared B (8523) | 8523 |
| **Interruptor** | (236, 162), centro a 88 de altura | | | 4 / 3 | M | A 25 cm del marco (8523: 25,2; 8522: 26,7) | 8522, 8523 |
| **Clóset fijo:** posición | pared D, x = 107 → 236 | | | 13 | B | Ancho = Lx − escritorio | 8531, 8522, 8521 |
| Clóset: ancho | **129** | 115 | 141 | 13 | B | | |
| Clóset: profundidad | **60 (no verificada)** | 52 | 68 | 8 | **B** | **No medible en las fotos.** Cota superior: < 75, distancia de la bisagra a la pared D | |
| Clóset: altura | 223 (hasta el techo) | 215 | 224 | | M | | 8531 |
| Clóset: composición | estantes abiertos ~70–75 a la izquierda, panel central, sección derecha oculta por la puerta abierta | | | | M | | 8531 |
| **TV:** pared C | y = 182 → 292 | | | 5 | M-A | Bordes a 6,4 / 116,2 del eje de la pared, con la esquina B/C a 146,7 (8523) | 8523, 8529 |
| TV: ancho × alto | **110 × 64** (50″) | 106×61 | 114×67 | 4 / 3 | M-A | Diagonal 127 ≈ 50″ | |
| TV: altura del borde inferior / superior | **115 / 179** | 111 / 175 | 119 / 183 | 4 | M | | 8523, 8527 |
| TV: saliente desde la pared | 8 | 6 | 12 | 3 | B | Soporte de pared | 8523 |
| **Espejo** | pared B, x = 98 → 145, z = 93 → 149 | | | 5 | M | Plano de la pared B | 8519 |

### 3.3 Muebles

| Mueble | Ancho (x) | Prof. (y) | Alto | Huella [x₀–x₁] × [y₀–y₁] | Orientación | Conf. | Fotos |
|---|---|---|---|---|---|---|---|
| **Escritorio** | **107** (103–112) | **44** (41–47) | **66** (64–69) | [0–107] × [0–44] | 0°: fondo contra la ventana, extremo izquierdo contra la pared A | M-A | 8521, 8520, 8524, 8525 |
| └ Cajonera | 29 (26–33) | 44 | bajo el tablero | [78–107] × [0–44] | — | M | 8521, 8525 |
| └ Hueco para las piernas | 76 libres | | ~63 | x = 2 → 78 | — | M | 8521 |
| **Estantería alta (LEGO)** | **30** de fondo (28–35) | **54** de frente (50–58) | **173** (168–180) | [0–30] × [89,5–143,5] | 90°: fondo contra la pared A | Posición A, ancho M | 8521, 8520, 8525 (8524 descartada) |
| **Mesa de noche** | **46** de fondo (40–53) | **57** de frente (53–61) | **40,5** (38–43) | [0–46] × [145,5–202] | 90°: contra la pared A | M (fondo: B-M) | 8520, 8519 |
| **Cabecera** | 6 de grosor (3–9; **no medido**) | **111** (106–116) | **82** (78–86) | [0–6] × [211–322] | Contra la pared A | M | 8519, 8520 |
| **Cama** (sin cabecera) | **197** de largo (189–205) | **111** (106–116) | colchón ~55 (50–60) | [6–203] × [211–322] | 90°: lateral contra la pared B, pie hacia la pared C | M | 8519, 8523, 8527, 8528 |
| **Silla** de visita tipo ISO, en la posición actual | **56** total (52–60) | **56** total (50–62) | **80** total (74–84) | rectángulo envolvente [15–82] × [44–90] | Ligeramente girada; el respaldo mira hacia +y | Posición M, dimensiones M-B | 8525, 8526, 8530 |
| **Cama del perro** | 67 (58–75) | 55 (48–64) | ~18 (14–24) | elipse con centro (202, 178); caja [169–236] × [151–206] | — | B-M | 8523, 8522, 8519 |
| Papelera | 17 | 20 | 30 | [219–236] × [201–221] | Movible | B | 8523, 8527 |
| Mochila | 25 | 30 | ~45 | [211–236] × [292–322] | Movible, en el hueco entre el pie de la cama y la pared C | B | 8527, 8528 |
| Paquete en el suelo | ~38 | ~32 | — | ~[48–86] × [128–160] | Objeto temporal | B | 8520, 8521 |

**Detalle de la silla** (IMG_8525, fondo de patas proyectado al suelo):

- **Puntas de las patas (x, y):**
  - trasera izquierda (18, 74)
  - trasera derecha (68, 81)
  - delantera izquierda (48, 56)
  - delantera derecha (80, 48)
- **Separación de las patas traseras:** 50 (46–55).
- **Asiento:** 44 de ancho (41–48), a **46** de altura (44–50).
- **Apoyabrazos:** a **64** de altura (60–67).
- **Respaldo:** la parte superior está en x 28–35, y 88–90, y ya **toca la esquina frontal de la estantería (30, 89,5)**.
- **Huella real:** ≈ 0,31 m² (0,26–0,37).
- **Diámetro de giro:** ≈ 79 (la diagonal de 56 × 56).

---

## 4. Coordenadas de los muebles

Esquinas de la huella en planta, en sentido antihorario desde la esquina más próxima al origen. Todas están también en `habitacion.json` → `elementos.*.huella`.

| Elemento | (x₀,y₀) | (x₁,y₀) | (x₁,y₁) | (x₀,y₁) |
|---|---|---|---|---|
| Escritorio | (0, 0) | (107, 0) | (107, 44) | (0, 44) |
| Cajonera | (78, 0) | (107, 0) | (107, 44) | (78, 44) |
| Clóset | (107, 0) | (236, 0) | (236, 60) | (107, 60) |
| Estantería | (0, 89,5) | (30, 89,5) | (30, 143,5) | (0, 143,5) |
| Mesa de noche | (0, 145,5) | (46, 145,5) | (46, 202) | (0, 202) |
| Cabecera | (0, 211) | (6, 211) | (6, 322) | (0, 322) |
| Cama | (6, 211) | (203, 211) | (203, 322) | (6, 322) |
| Silla (envolvente) | (15, 44) | (82, 44) | (82, 90) | (15, 90) |
| Cama del perro (caja) | (169, 151) | (236, 151) | (236, 206) | (169, 206) |
| TV (huella saliente) | (228, 182) | (236, 182) | (236, 292) | (228, 292) |
| Papelera | (219, 201) | (236, 201) | (236, 221) | (219, 221) |
| Mochila | (211, 292) | (236, 292) | (236, 322) | (211, 322) |

**Puerta:**

- **Bisagra:** (236, 75).
- **Hoja abierta 90°:** de (168, 75) a (236, 75).
- **Arco de barrido:** cuarto de círculo de radio 68 entre (168, 75) y (236, 143).

---

## 5. Análisis de espacio libre y restricciones

Las áreas se calculan rasterizando el plano a 1 cm (`scripts/modelo.py`).

| Concepto | m² |
|---|---|
| Superficie total | 7,60 |
| Ocupado por muebles fijos y objetos de suelo (sin el TV, que está colgado) | 4,39 |
| Ocupado por la silla | 0,31 |
| Barrido de la puerta (zona libre que debe quedar despejada) | 0,37 |
| Libre bruto | 2,96 |
| Libre fuera del barrido de la puerta | 2,59 |
| **Libre transitable** (cabe un círculo de Ø 60 cm, el ancho de una persona) | **1,77** |
| Libre pero no aprovechable (rendijas de menos de 45 cm) | 0,76 |

Incertidumbre de las áreas: ±0,3 m², por la que arrastran Lx, Ly y la profundidad del clóset.

### 5.1 Escritorio, silla y estantería: el problema detectado

- **Distancia libre entre el frente del escritorio (y = 44) y el lateral de la estantería (y = 89,5): 45,5 cm** (rango 42–54). Ese hueco existe **solo en la franja x = 0–30**, delante del fondo de la estantería.
- **Por qué choca la silla.** El hueco de piernas del escritorio va de x = 2 a 78, así que la silla se usa centrada en x ≈ 49. Con 56 de ancho ocupa x ≈ 15–82, y **su lado izquierdo (x = 15–30) invade unos 15 cm (8–20) la franja de la estantería**. En la foto el respaldo ya está en y ≈ 88–90, tocando la esquina (30, 89,5). Las patas traseras están en y = 74–81.
- **Recorrido disponible para retroceder** desde el borde del escritorio, según la franja x:

| Franja x | Delante de | Hasta el primer obstáculo |
|---|---|---|
| 0 – 30 | estantería | **45,5 cm** |
| 30 – 46 | mesa de noche | 101,5 cm |
| 46 – 107 | cama | **167 cm** |

- **Necesidades ergonómicas habituales** (orientativas, no medidas):

| Acción | Espacio detrás del borde del escritorio |
|---|---|
| Sentarse | ~75 cm (70–80) |
| Levantarse y retroceder | ~100 cm (90–110) |
| Girar la silla | Ø ≈ 80 cm |

- **Conclusión.** La silla no cabe en la franja x < 30 por profundidad: 45,5 < 75. Choca porque su ancho se solapa con esa franja. A partir de x ≥ 46 sobra recorrido: 167 cm. Que la silla tope o no depende de cuánto se desplace la silla en x, no de que falte espacio delante del escritorio.

### 5.2 Otras distancias

| Distancia | Valor | Rango | Nota |
|---|---|---|---|
| Lateral de la cama (y = 211) al frente del escritorio (y = 44) | 167 | 158–176 | Pasillo principal |
| Lateral de la cama al frente del clóset (y = 60) | 151 | 140–162 | Tramo x = 107–203 |
| Lateral de la cama a la cama del perro | ~5 | 0–15 | Prácticamente tocan |
| Pie de la cama a la pared C (TV) | 33 | 25–42 | Lo ocupan la mochila y la papelera; **no es pasillo** |
| Estantería a mesa de noche | 2 | 0–6 | Contiguas |
| Mesa de noche a cabecera | 9 | 5–14 | |
| Final del barrido de la puerta (y = 143) a la cama del perro (y = 151) | 8 | 0–15 | La puerta abre sin tocarla, con muy poco margen |
| Hueco libre de la puerta | 62 | 57–67 | Entrada por y = 75–137, hacia la zona central |

### 5.3 Restricciones

1. **Barrido de la puerta.** Cuarto de círculo de radio 68 con centro en (236, 75). Tiene que quedar libre.
2. **La puerta abierta tapa el clóset.** La hoja abierta queda en y = 75, delante del clóset, y cubre su tramo derecho (x = 168–236). Esa sección **solo es accesible con la puerta cerrada o entornada**.
3. **Frente del clóset.** Los cajones y estantes necesitan ~45–60 cm libres delante (de y = 60 a ~110). Esa zona coincide con parte del barrido de la puerta.
4. **Estantería.** Limita el retroceso de la silla en el extremo izquierdo del escritorio (ver 5.1).
5. **Ventana.** Alféizar a 92 cm, por encima del escritorio de 66. No limita el suelo; sí limita la altura de cualquier mueble que se ponga delante.
6. **TV.** Está a 115–179 cm de altura, así que no ocupa suelo. Debajo están la cama del perro y la papelera.
7. **Interruptor.** En (236, 162), a 88 cm de altura. Debe quedar accesible.

### 5.4 Zonas no aprovechables

| Zona | Rectángulo | Motivo |
|---|---|---|
| Hueco entre el pie de la cama y la pared del TV | [203–236] × [211–322] | 33 cm: solo sirve para almacenar |
| Detrás de la hoja abierta | [168–236] × [60–75] | Franja de 15 cm entre el clóset y la hoja |
| Entre la estantería y el escritorio | [0–30] × [44–89,5] | 45,5 cm: no cabe la silla |
| Entre la cama y la cama del perro | — | ~5 cm |

---

## 6. Consistencia interna y limitaciones

**Altura de cámara.** Es estable dentro de cada serie: ±0,2 cm en la serie 1 y ±1 cm en la serie 2.

**Posición de la estantería.** El lado frontal queda a 89,5 / 89,1 / 89,0 cm de la pared D en tres fotos con lentes distintas. Es el dato más robusto del estudio. IMG_8524 da 98,5; se descarta porque la esquina está ocluida en el borde del gran angular.

**Fondo del escritorio.** Cuatro mediciones: 41,5 / 42,7 / 43,9 / 46,8. Se adopta 44 ± 3.

**Mediciones poco fiables o no disponibles:**

- Profundidad del clóset y ancho real de su sección oculta.
- Grosor de la cabecera y largo exacto del somier (la colcha lo oculta).
- Borde superior del vano de la ventana.
- Dimensiones exactas de la silla, que se han deducido de 2 fotos y del tipo de silla.

**Dimensiones de referencia que no se han usado como entrada.** Los tamaños estándar de una cama de 105/110 o de una silla ISO se mencionan solo como comprobación de verosimilitud. Ninguna medida de este informe se ha sustituido por un valor estándar.

**Precisión de los valores.** Se redondean a 1 cm (0,5 cm donde varias fotos coinciden). No se da precisión milimétrica: el error típico de cada medida es de 2–8 cm, y en Lx y Ly es de 10–12 cm.

**Calibración débil.** IMG_8526 e IMG_8527 tienen una calibración vertical dudosa y solo se han usado como apoyo, con peso bajo.

---

## 7. Mediciones manuales que más reducirían la incertidumbre

Ordenadas por impacto. Cada una se puede tomar con un metro en menos de un minuto.

| # | Medición | Por qué |
|---|---|---|
| 1 | **Largo de la pared de la ventana (D), de esquina a esquina**, a ras de suelo | Fija Lx (hoy ±12) y, con él, el ancho del clóset y el hueco al pie de la cama |
| 2 | **Largo de la pared de la estantería (A), de esquina a esquina** | Fija Ly (hoy ±10) y todas las posiciones a lo largo de la pared C |
| 3 | **Profundidad del clóset** (de la pared al frente de las puertas o estantes) y su **ancho total** | Es la única medida casi sin dato fotográfico: hoy 60 ± 8 y 129 ± 13 |
| 4 | **Distancia de la pared de la ventana al lateral de la estantería** y **ancho del frente de la estantería** | Confirma el hueco crítico de 45,5 cm y el ancho de 54 |
| 5 | **Ancho de la hoja de la puerta** y **distancia de la bisagra a la pared de la ventana** | Fija el radio de barrido y la invasión sobre el clóset |
| 6 | **Ancho, fondo y alto total de la silla**, incluidos apoyabrazos y patas | Es el objeto del conflicto; hoy 56 × 56 ± 4–6 |
| 7 | **Ancho del escritorio** y **ancho de la cajonera** | Confirma 107 y 29, y por tanto el hueco para las piernas |
| 8 | **Largo total de la cama con cabecera** y **distancia del pie de la cama a la pared del TV** | Cierra la cadena del eje x |
| 9 | Fondo de la mesa de noche | Hoy 46 ± 6 |
| 10 | Altura del borde superior del vano de la ventana, con la persiana subida | No es visible en ninguna foto |

Con las medidas 1 a 4, la incertidumbre de la superficie bajaría de ±0,4 m² a ±0,05 m², y la de las distancias críticas de la silla bajaría a ±2 cm.

---

## 8. Distribución reorganizada por el usuario (vídeo IMG_8532)

**Archivos:** `plano_reorganizado.svg` / `.png`, `distribucion_reorganizada.json` y `scripts/plano_reorganizado.py`.

**Método.** Las posiciones se han leído del vídeo de forma cualitativa: contra qué pared está cada mueble y qué muebles se tocan. A eso se le aplican las dimensiones de los muebles ya medidas en las secciones 3 y 4, que no cambian. No hay medición fotogramétrica nueva, así que la tolerancia de las posiciones es de ±10 cm aproximadamente.

**Corrección del plano anterior.** La primera versión de `plano_cenital.svg` estaba dibujada en espejo (con la ventana abajo, la pared A quedaba a la izquierda). Ahora los dos planos se dibujan como vista cenital real, con la ventana arriba. Las coordenadas del JSON y de las tablas eran correctas y no han cambiado.

### 8.1 Posición de cada mueble

| Mueble | Nueva posición | Huella |
|---|---|---|
| Cama + cabecera | Cabecera contra la pared del espejo (B); lateral contra la pared A; pie hacia el escritorio | [0–111] × [119–322] |
| Mesa de noche | Junto a la cabecera, lado de la habitación | [111–168] × [276–322] |
| Estantería | Esquina entre la pared del espejo y la pared del TV, justo al lado del TV | [182–236] × [292–322] |
| Cama del perro | Delante de la estantería, debajo del TV | ≈ [167–225] × [236–290] |
| Papelera | Contra la pared del TV | ≈ [219–236] × [212–232] |
| Escritorio, clóset, puerta, TV | Sin cambios | — |
| Silla | Frente al hueco para las piernas, con el respaldo a ~10 cm del pie de la cama | — |

### 8.2 Comparación con la distribución anterior

| Indicador | Antes | Ahora |
|---|---|---|
| Suelo libre transitable (cabe Ø 60) | 1,77 m² | **1,93 m²** |
| Recorrido de la silla hacia atrás, medido desde el escritorio | 45,5 (franja de la estantería) / 167 (frente a la cama) | **75 (64–86) en todo el ancho** |
| Obstáculo detrás de la silla | Esquina rígida de la estantería | Pie de la cama |
| Holgura del barrido de la puerta | 8 cm hasta la cama del perro | **≥ 57 cm**, nada en el barrido |
| Paso entre la zona de escritorio y el centro | Amplio | **≈ 59 cm** (48–70), entre la esquina del clóset y la esquina del pie de la cama |
| TV visto desde la cama (sentado en la cabecera) | De frente, ~200 cm | **De lado, ~73°**, ~185 cm |
| Acceso a la cama | Un lateral libre | Un lateral libre (125 cm hasta la pared del TV) |
