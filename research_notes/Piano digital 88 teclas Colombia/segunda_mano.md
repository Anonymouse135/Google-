# Mercado de segunda mano en Colombia: pianos digitales de 88 teclas con acción contrapesada (dic. 2026)

**Nota de método (importante para quien escriba el informe):**
- La API pública de Mercado Libre (`https://api.mercadolibre.com/sites/MCO/search?q=yamaha%20p45&condition=used`) devolvió **HTTP 403 "forbidden"** desde este entorno. No fue posible usarla.
- Las páginas `listado.mercadolibre.com.co/...` redirigen a una página de **verificación de cuenta / "suspicious traffic"** (curl) o devuelven **403** (WebFetch). **No pude abrir ninguna publicación individual de Mercado Libre.**
- Facebook Marketplace solo muestra pantalla de inicio de sesión (verificado con WebFetch en https://www.facebook.com/marketplace/item/1030574655344443/).
- Por tanto, **todos los precios de Mercado Libre abajo provienen de fragmentos del buscador web (search snippets) sobre las páginas de listado**, sin fecha, sin ciudad en la mayoría de los casos y sin URL de la publicación individual. Pueden estar desactualizados o ya vendidos. Varios montos aparecen junto a textos de cuotas ("36 cuotas de…"), por lo que el precio de contado puede variar. Deben presentarse como "precios publicados observados", no como ofertas confirmadas.

## 1. ¿Qué pianos usados de 88 teclas contrapesadas hay en Mercado Libre Colombia y a qué precio?

### Takeaway
En los listados de usados de Mercado Libre Colombia **no apareció ningún piano de 88 teclas con acción contrapesada confirmada por 700.000–1.000.000 COP**. Lo más barato observado con acción contrapesada fue un Casio Privia CDP-100 a 1.200.000 COP y un Casio PX-160 a 1.350.000 COP; lo normal para Yamaha P-45/P-115/P-125, Casio CDP-S100/CDP-130 y Roland es de **1,65 a 3,8 millones COP**, a menudo cerca del precio nuevo.

### Cited Findings (fragmentos del buscador sobre páginas de listado de ML; sin URL de publicación individual)
**Yamaha**
- Yamaha P-45 usado: una publicación "piano digital P-45 negro" a **$1.650.000** (36x $45.833, "Usado"); otras a $2.400.000, $2.450.000 (P-45 + atril, banca, adaptador, estuche), $2.500.000 (con fuente, pedal, base y forro) y $2.900.000. Filtros de retiro en Bogotá D.C., Antioquia y Valle del Cauca. — [ML: Yamaha P45 usado](https://listado.mercadolibre.com.co/yamaha-p45-usado); [ML: Piano Yamaha P45 usado](https://listado.mercadolibre.com.co/piano-yamaha-p45-usado); [ML: Piano Yamaha P45](https://listado.mercadolibre.com.co/piano-yamaha-p45)
- "Stage Piano Yamaha P-45 de 88 teclas / Único en venta" a **$2.850.000** — [ML: Piano usado 88 teclas](https://listado.mercadolibre.com.co/piano-usado-88-teclas)
- Yamaha P-125 usado: aprox. **$2.500.000 a $3.800.000**; un combo usado P-125 + stand doble + sustain a **$3.600.000** — [ML: Piano Yamaha P 125 usado](https://listado.mercadolibre.com.co/piano-yamaha-p-125-usado)
- Yamaha P-115 usado: **$3.499.900** ("en perfecto estado"), **$2.700.000** y **$2.500.000** — [ML: Piano Yamaha P 115 usado](https://listado.mercadolibre.com.co/piano-yamaha-p-115-usado)
- Yamaha P-71: aparece a ~$2.857.900–$3.539.000 pero **no marcado como usado** (probablemente nuevo, importado) — [ML: Yamaha P 125 / P71 resultados](https://listado.mercadolibre.com.co/yamaha-p-125)
- Yamaha P-145B usado: **$3.600.000** — [ML: Piano 88 teclas usado](https://listado.mercadolibre.com.co/piano-88-teclas-usado)
- No encontré ningún Yamaha P-35 usado en Colombia en los resultados.

**Casio**
- Casio Privia CDP-100 usado: **$1.200.000** (3 cuotas de $400.000, envío gratis, "Usado"); otro CDP-100 a $2.850.000 — [ML: Piano digital Casio CDP 100](https://listado.mercadolibre.com.co/piano-digital-casio-cdp-100); [ML: Casio CDP 100](https://listado.mercadolibre.com.co/casio-cdp-100). Existe también una página de listado titulada "Piano Casio Cdp 100 Tecla Pesada Como Nuevo" — [ML](https://listado.mercadolibre.com.co/piano-casio-cdp-100-tecla-pesada-como-nuevo-teclados). Un resumen del buscador mencionó un CDP-100 a 600.000 COP, pero una búsqueda de verificación **no lo confirmó** → tratar como no verificado.
- Casio PX-160 usado: **$1.350.000** (36 cuotas) y otro a **$1.900.000**; otro PX-160 a $3.400.000 — [ML: Piano tecla pesada de segunda / Piano digital usado](https://listado.mercadolibre.com.co/piano-tecla-pesada-de-segunda); [ML: Piano usado 88 teclas](https://listado.mercadolibre.com.co/piano-usado-88-teclas)
- Casio CDP-S100 usado: **$2.000.000** (único usado de ese modelo en resultados) — [ML: CDP S100 usado](https://listado.mercadolibre.com.co/instrumentos-musicales/usado/cdp-s100)
- Casio CDP-130 usado: **$2.320.000** y **$2.200.000** — [ML: Casio CDP 130](https://listado.mercadolibre.com.co/teclados-pianos/casio-cdp-130); [ML: Casio CDP 135 usado](https://listado.mercadolibre.com.co/teclados-pianos/usado/casio-cdp-135)
- Casio CDP-S160 ("tecla semipesada", según el anuncio) usado: $1.900.000 — [ML: Piano digital usado](https://listado.mercadolibre.com.co/piano-digital-usado)

**Roland / Kurzweil / Korg**
- Roland FP-30X usado: **$2.500.000** — [ML: Piano 88 teclas usado](https://listado.mercadolibre.com.co/piano-88-teclas-usado)
- Roland FP-10: ~$4.100.000–$4.150.000 en la página de "usado 88 teclas" (precio superior al de un nuevo típico; puede ser error del listado o publicación nueva mezclada) — [ML: Piano usado 88 teclas](https://listado.mercadolibre.com.co/piano-usado-88-teclas)
- Kurzweil KA90 (88 teclas pesadas + accesorios): **$2.800.000** — [ML: Piano usado 88 teclas](https://listado.mercadolibre.com.co/piano-usado-88-teclas)
- Korg LP-180 con pedal: **$3.000.000** — misma fuente.
- No encontré Kawai ES110 ni Korg B1/B2 usados en Colombia en los resultados.

**Alesis**
- Alesis Recital Grand (88 teclas "contrapesadas", envío gratis): **$1.500.000** — [ML: Teclados y pianos usados en Bogotá D.C.](https://listado.mercadolibre.com.co/instrumentos-musicales/teclados-pianos/usado-en-bogota-dc/)
- Alesis Recital 88 (semipesado) usado: $1.950.000 con accesorios; otros "Piano Recital 88" a $1.600.000 y $1.400.000; Alesis Recital de 88 teclas semipesadas a $2.000.000 — [ML: Alesis usado teclados](https://listado.mercadolibre.com.co/alesis-usado-teclados); [ML: Piano Alesis Recital](https://listado.mercadolibre.com.co/teclados-pianos/piano-alesis-recital)
- Alesis Recital Pro usado: $2.500.000 (el fragmento lo describió como "semipesado", lo cual parece un error del resumen/anuncio; ver Inferencias) — [ML: Piano Alesis Recital Pro](https://listado.mercadolibre.com.co/piano-alesis-recital-pro-teclados)
- Como referencia, Recital (88) **nuevo** ~$1.691.900 y Recital Pro **nuevo** ~$2.868.990 en el mismo sitio — mismas fuentes.

**Rango 680.000–1.000.000 COP**
- Solo aparecieron un "Casio" a $680.000 y un "Yamaha digital" a $900.000 **sin modelo ni número/tipo de teclas indicados**; ninguno confirma 88 teclas contrapesadas — [ML: Piano usado 88 teclas](https://listado.mercadolibre.com.co/piano-usado-88-teclas); [ML: Pianos digitales usado](https://listado.mercadolibre.com.co/instrumentos-musicales/teclados-pianos/pianos-digitales/usado/)

### Inferences
- El mercado usado colombiano está **caro respecto al presupuesto**: los usados de modelos de acción contrapesada se publican típicamente al 60–90 % del precio nuevo local (p. ej. P-145 usado $3,6 M vs nuevo ~$2,63–3,1 M; CDP-S100 usado $2,0 M vs kit nuevo $2,49–2,89 M). Esto refleja que los pianos nuevos en Colombia ya cuestan más que en EE. UU. (aranceles/importación).
- Con 700.000–1.000.000 COP, **no es realista** conseguir un usado contrapesado de marca reconocida en Mercado Libre según lo observado; el piso visible es ~1,2–1,5 M COP (CDP-100, PX-160, Alesis Recital Grand). Un precio por debajo de 1 M solo aparecería por negociación, venta urgente o en Facebook Marketplace (no verificable aquí).
- Alesis Recital (estándar) = teclas semipesadas, **no** contrapesadas. El Recital Pro y el Recital Grand se comercializan con acción tipo martillo (hammer action) según el fabricante, por lo que la etiqueta "semipesado" del fragmento sobre el Recital Pro probablemente es errónea; esto **no se verificó** en la web de Alesis en esta sesión.
- Casio CDP-100 es un modelo antiguo (≈2008); a $1,2 M su relación precio/riesgo es dudosa frente a un CDP-S100/S110 nuevo con garantía.
- La opción usada con mejor perspectiva dentro de "cerca del presupuesto" sería: Casio PX-160 a ~1,35 M o Yamaha P-45 a ~1,65 M, ambos con acción contrapesada (Casio Tri-Sensor Scaled Hammer Action II / Yamaha GHS — especificaciones conocidas de los modelos, no re-verificadas aquí). Ambos superan el presupuesto de 190 USD en ~80–120 %.

### Gaps
- No se pudo abrir ninguna publicación individual de ML (bloqueo 403/verificación), por lo que **no hay URL directa, ciudad confirmada, fecha ni estado detallado** de cada anuncio. La API pública de ML también devolvió 403.
- No se confirmó el CDP-100 a 600.000 COP mencionado en un resumen; descartado.
- No hay datos de Kawai ES110, Korg B1/B2, Yamaha P-35, Casio CDP-S110/PX-S1000/PX-S1100 usados en Colombia.

## 2. Facebook Marketplace, OLX y otros clasificados en Colombia

### Takeaway
Facebook Marketplace es probablemente donde están los usados más baratos, pero **no es accesible sin iniciar sesión**; solo se identificó un anuncio de Casio CDP-130 en Bogotá sin precio visible. OLX Colombia no arrojó resultados; un clasificado (Colombia Move) mostró un CDP-S110 **nuevo** en caja.

### Cited Findings
- Anuncio en Facebook Marketplace: "Piano Casio CDP-130 con atril, pedal y soporte – en la caja – Bogotá, Colombia"; el buscador indicó precio "negociable" sin cifra clara; al abrirlo con WebFetch solo aparece la pantalla de login (no verificable) — [Facebook Marketplace item 1030574655344443](https://www.facebook.com/marketplace/item/1030574655344443/)
- Colombia Move (clasificado de Bogotá): Casio CDP-S110 a **2.250.000 COP**, marcado como **nuevo en caja**, no usado — [Colombia Move](https://colombiamove.com/anuncio/piano-casio-cdp-s110-nuevo-en-caja-4f14b5aa)
- Usados de gama superior vistos en ML: Yamaha DGX-670 usado $4.200.000; Yamaha YDP-144R Arius usado $5.800.000 — [ML: Pianos Yamaha](https://listado.mercadolibre.com.co/pianos-yamaha)

### Inferences
- Para el usuario, la búsqueda manual en Facebook Marketplace (filtrando por su ciudad y términos "P-45", "CDP-S100", "PX-160", "tecla pesada") es el único canal con posibilidad real de encontrar algo cercano a 1 M COP; debe hacerse con sesión iniciada.

### Gaps
- No se encontraron tiendas colombianas especializadas en instrumentos usados con catálogo web, ni cuentas de Instagram verificables.
- OLX Colombia no devolvió resultados relevantes en las búsquedas.

## 3. Precio NUEVO en Colombia de modelos equivalentes (para medir el ahorro)

### Takeaway
El Yamaha P-145 nuevo cuesta en Colombia entre **~2,63 y ~3,14 millones COP**; el Casio CDP-S100 nuevo en kit ~2,49–2,89 M; el Alesis Recital (88, semipesado) nuevo ~1,69 M. Esto deja los usados observados (1,2–3,8 M) con ahorros modestos o nulos.

### Cited Findings
- Yamaha P-145 con adaptador: **$2.629.999**; combo con base K&M **$2.824.999** — [Incolmotos Yamaha (tienda oficial)](https://tienda.incolmotos-yamaha.com.co/piano-digital-yamaha-p-145-con-adaptadorp45a/p)
- Yamaha P-145: $2.630.000 (agotado) — [WM Instrumentos](https://wminstrumentos.com/products/yamaha-p145-piano-digital); $2.680.000 con envío gratis — [LSC Producciones](https://www.lscproducciones.com/product-page/yamaha-p-145); $2.799.000 kit con base y silla — [Tienda Musical](https://www.tiendamusical.com.co/productos/piano-digital-yamaha-p145/); $2.920.000 — [Musicheadstore](https://musicheadstore.com/producto/yamaha-p-145-digital-piano/); $2.962.785 con 12 meses de garantía — [Mercado Libre](https://www.mercadolibre.com.co/piano-digital-electrico-yamaha-p-145-con-pedal-de-sustain-p145-color-negro-110-v/p/MCO27035784); $3.135.000 — [Duosonic](https://duosonic.co/productos/piano-digital-yamaha-p-145/); $3.010.000 paquete con base (agotado) — [Undermusic](https://undermusic.com.co/products/piano-digital-yamaha-p-145-88-teclas-adaptador-base)
- Yamaha P-145 nuevo en ML (otro listado): $2.980.000 — [ML: Pianos Yamaha](https://listado.mercadolibre.com.co/pianos-yamaha)
- Casio CDP-S100 nuevo con base, silla y pedal: ~$2.889.000; en otras búsquedas $2.489.000 — [ML: Casio CDP S100](https://listado.mercadolibre.com.co/casio-cdp-s100)
- Casio CDP-S110 nuevo en caja (clasificado): 2.250.000 COP — [Colombia Move](https://colombiamove.com/anuncio/piano-casio-cdp-s110-nuevo-en-caja-4f14b5aa)
- Alesis Recital (88) nuevo ~$1.691.900; Recital Pro nuevo ~$2.868.990 — [ML: Piano Alesis Recital](https://listado.mercadolibre.com.co/teclados-pianos/piano-alesis-recital)
- Yamaha P-45 nuevo en kit/mueble: ~3,2–3,9 M COP — [ML: Piano Yamaha P45](https://listado.mercadolibre.com.co/piano-yamaha-p45)

### Inferences
- Un P-45 usado a 1,65 M frente a un P-145 nuevo a 2,63 M ahorra ~1 M COP (~37 %), pero sin garantía. Un CDP-S100 usado a 2,0 M frente a un CDP-S110 nuevo a 2,25 M ahorra muy poco: no compensa.
- Ninguna opción contrapesada, nueva o usada, observada en Colombia cabe en 700.000–1.000.000 COP. Para el informe final: el usado **no** resuelve el problema de presupuesto; solo lo acerca si el usuario puede subir a ~1,3–1,7 M COP.

### Gaps
- No se verificó la tasa de cambio COP/USD en esta sesión (la cubre otro investigador).
- Precios nuevos de Roland FP-10, Casio PX-S1100 y Kawai ES120 en tiendas colombianas no se buscaron en esta sesión.

## 4. Riesgos típicos y lista de inspección para un piano digital usado

### Takeaway
Los fallos más comunes son teclas muertas, ruidosas o que suenan siempre fuerte (contactos de goma sucios o gastados), fuente de poder no original, conectores flojos y desgaste por almacenamiento. Hay que probar cada una de las 88 teclas a varias intensidades, con altavoces y con audífonos, y el pedal.

### Cited Findings
- Tocar **cada tecla** y comprobar volumen uniforme en todo el teclado; teclas que traquetean o hacen clic indican fieltro amortiguador gastado; las teclas graves deben sentirse más pesadas que las agudas (acción graduada) — [Rimmers Music, guía de pianos digitales usados](https://www.rimmersmusic.co.uk/blogs/blog/rimmers-music-used-digital-piano-buyers-guide)
- Verificar que todas las teclas estén **niveladas**; teclas amarillentas sugieren uso intenso — [Rimmers Music](https://www.rimmersmusic.co.uk/blogs/blog/rimmers-music-used-digital-piano-buyers-guide)
- Revisar altavoces a volumen bajo y alto (distorsión), llevar **audífonos** para probar la salida, revisar puertos y pantalla; señales de alarma: conector de la fuente flojo, rejillas abolladas — [Rimmers Music](https://www.rimmersmusic.co.uk/blogs/blog/rimmers-music-used-digital-piano-buyers-guide)
- Preguntar si incluye la **fuente de poder original**; buscar el número de serie para estimar la edad; preferible un equipo de ~3–7 años; preguntar por almacenamiento, mudanzas y reparaciones; vendedor particular = sin garantía ni devolución — [Rimmers Music](https://www.rimmersmusic.co.uk/blogs/blog/rimmers-music-used-digital-piano-buyers-guide) (nota: guía de un minorista que vende usados)
- Revisar olor a humedad o madera hinchada (almacenamiento húmedo) y decoloración por sol/calor — [Rimmers Music](https://www.rimmersmusic.co.uk/blogs/blog/rimmers-music-used-digital-piano-buyers-guide)
- Comprobar teclas atascadas, lentas o sin sonido; no limitarse a tocar unos acordes — [Merriam Music](https://www.merriammusic.com/pianos/how-to-buy-a-used-piano/); [Total Piano Care](https://www.total-piano-care.com/how-to-buy-a-used-piano-checklist.html)
- Los pianos digitales no requieren afinación pero su mecanismo se desgasta — [Simply (guía de compra de piano usado)](https://www.hellosimply.com/blog/?p=10097)
- Mecanismo de los fallos de velocidad: los teclados miden la velocidad por el tiempo entre dos (o tres) contactos bajo cada tecla; un contacto sucio cierra tarde y la tecla suena **demasiado fuerte**; causas reportadas: suciedad, líquidos derramados, contactos de goma mal asentados o desgastados (evidencia anecdótica de foros) — [Nord User Forum](https://www.norduserforum.com/viewtopic.php?p=150785); [Native Instruments community](https://community.native-instruments.com/discussion/comment/13999); [Yamaha Musicians forum](https://yamahamusicians.com/forum/viewtopic.php?p=114808)
- Caso reportado de teclas con fallos en un Yamaha P-45 — [iFixit: Glitchy keys on a Yamaha P-45](https://ts.ifixit.com/Answers/View/789430/Glitchy+keys+on+a+Yamaha+P-45+digital+piano)
- Pianos de Facebook Marketplace: guía para padres sobre compra de teclados por Marketplace — [Guía (Squarespace)](https://trumpet-raspberry-g48w.squarespace.com/parent-guides/purchasing-a-piano-or-keyboard-on-facebook-marketplace) (no se abrió el contenido completo)

### Inferences (lista práctica sugerida para el informe)
1. Confirmar modelo exacto y que sea acción contrapesada (GHS/GHC, Scaled Hammer Action, PHA-4, etc.), no "semipesada" ni "touch sensitive" solamente.
2. Probar las 88 teclas una por una en pianissimo y fortissimo: buscar teclas mudas, que suenan siempre fuerte, que duplican nota o que hacen ruido/clic.
3. Escala cromática lenta y rápida; repetir notas rápidas en todo el registro.
4. Probar pedal de sustain (y que el piano reconozca su polaridad), entrada de audífonos, USB-MIDI con un celular/computador si es posible.
5. Verificar fuente de poder original (voltaje/amperaje correctos); evitar adaptadores genéricos de baja calidad.
6. Revisar humedad, golpes, teclas desniveladas o amarillentas, número de serie/edad.
7. Comprar preferiblemente en persona (o vía Mercado Libre con Compra Protegida si es envío) y nunca transferir dinero antes de probar.

### Gaps
- No se encontró una guía de inspección específica de una fuente colombiana ni datos de talleres de reparación de pianos digitales en Colombia.
- No se verificaron costos locales de reparación (cambio de contactos de goma/teclas).
