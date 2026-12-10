# Nano Banana 3: editar fotos reales sin alterar el original

Guía de trabajo basada en documentación oficial de Google (8 dic 2026) y en las primeras pruebas independientes.
Marcas: **[G]** viene de Google · **[T]** viene de pruebas de terceros · **[I]** es una inferencia mía, sin verificar.

## 1. Cómo funciona realmente

- Modelo `gemini-nano-banana-3`, adaptado de Gemini 3.6 Flash. Está en la app Gemini, AI Studio/API, Adobe y Figma. [G]
- **Una edición no es un retoque de píxeles: es una imagen nueva generada.** Por eso la zona "intacta" puede variar un poco. Google lo reconoce: si las zonas sin tocar deben quedar idénticas byte a byte, conserva el original y mezcla las dos imágenes. [G]
- Es mucho más local que Nano Banana 2.1. Deriva media fuera de la zona editada: 0,57/255 en NB3, 1,36 en Pro y 2,75 en 2.1. En otra prueba cambió el 1,1 % de los píxeles, frente al 34,6 % de 2.1. Son pruebas con imágenes sintéticas, no con fotos reales. [T]
- La salida suele ser JPEG cuando no hay transparencia (recompresión). Tamaños: 1K, 2K, 4K u 8K. 4K y 8K son reescalados que **repintan el detalle y suben algo la saturación y el brillo**. [G/T]
- Encadenar ediciones degrada la imagen: tras 10 ediciones seguidas apareció textura arenosa y exceso de nitidez. [T]
- Limitaciones oficiales: confunde izquierda y derecha, sigue a medias las instrucciones con máscara o garabatos, a veces conserva la pose de entrada, y la consistencia de personajes no es perfecta. [G]
- Fallos observados: ignora peticiones de desenfoque óptico (f/1.4), añade cosas que nadie pidió (logos, personas, productos) y coloca objetos cerca del punto señalado pero no exactamente en él. [T]
- Al separar en capas se pierden las sombras proyectadas y los resplandores, que no pertenecen a ningún objeto. [T]

## 2. Herramientas según la fidelidad necesaria

| Opción | Dónde | Fidelidad |
|---|---|---|
| **Máscara dura** (PNG binario: blanco se edita, negro se preserva; umbral 127; mismas dimensiones que la base) | Solo API (`v1beta`, `reference_type` base_image + mask) | La más alta [G] |
| Seleccionar el objeto con un toque o un garabato y escribir la instrucción | App Gemini | Media-alta [G] |
| Solo prompt de texto | App y API | Media |
| **Composición final con máscara en un editor** (Photoshop, GIMP, Photopea) | Fuera del modelo | **100 %**: es la única garantía real |

**Flujo recomendado para la máxima fidelidad:**
1. Edita siempre partiendo de la foto **original**, nunca de un resultado anterior. Si hay varias cosas que añadir, ponlas en un solo prompt o compón cada resultado por separado.
2. En la API, pasa el `aspect_ratio` de la foto original. Usa `image_size` 1K o 2K y nunca reescales con el modelo.
3. Lleva el resultado a un editor, ponlo como capa encima del original con el mismo tamaño y alineado, y descubre con una máscara **solo** el elemento añadido, su sombra y su reflejo. Todo lo demás vuelve a ser el píxel original.
4. Si el elemento añadido sale más limpio que la foto, iguálalo en el editor: añade ruido o grano y desenfoque. El modelo no es fiable degradando a propósito. [T/I]

## 3. Reglas de prompting que funcionan

1. **Abre con el patrón oficial:** "Using the provided image, change only… Keep everything else exactly the same, preserving the original style, lighting and composition." [G]
2. **Nombra lo que debe preservarse.** Los prompts que mejor funcionaron enumeran cosas concretas: "the window light, the shadow and the plaster wall", "the light and the film grain". [T]
3. **Describe los "defectos" como características que hay que igualar, no como problemas:** "match the existing low exposure, sensor noise, motion blur and color cast". Así el elemento nuevo se adapta a la foto en vez de que la foto se adapte al elemento. [I]
4. **Evita palabras que invitan a embellecer** cuando la foto no es así: "high quality", "4K", "sharp", "detailed", "professional", "photorealistic", "beautiful", "cinematic". [I: el modelo sigue las instrucciones al pie de la letra y estas palabras describen otra imagen]
5. **Sitúa con puntos de referencia de la propia foto**, no solo con izquierda o derecha: "between the lamppost and the red car, on the sidewalk". Si la posición es crítica, marca la zona con un recuadro rojo en una copia y envía la foto limpia como Imagen 1 y la copia marcada como Imagen 2. [G]
6. **Prohíbe lo que no se pidió:** "Do not add any other objects, people, text or logos." [T]
7. **Integración física explícita:** fuente y dirección de la luz, sombra de contacto y sombra proyectada con la misma dirección y dureza que las que ya hay, escala relativa a algo conocido de la escena, misma perspectiva y altura de cámara, y el mismo nivel de foco que los objetos situados a esa distancia.
8. **Una sola acción principal por prompt.** En las ediciones con varias partes se pierden los detalles secundarios. [T]
9. **Redacta en inglés y en frases, no como lista de palabras clave.** Google recomienda describir la escena de forma narrativa. [G]

## 4. Plantilla base (inglés)

```
Using the provided photo, add [ELEMENT: exact description] [EXACT POSITION, using landmarks in the photo], [orientation/pose], at a scale consistent with [scene reference].

Integrate it as if it had been captured in the same exposure by the same camera: match the existing [light source and direction], [color temperature/cast], [exposure level], [contrast], [noise/grain], [blur/focus level for that depth], [compression/softness]. Cast a [direction/hardness] shadow consistent with the existing shadows, with a contact shadow where it meets [surface]. [Reflections if relevant.]

Change nothing else. Keep every other pixel of the photo exactly as it is: same framing, same exposure and darkness, same colors and white balance, same noise and grain, same blur and focus, same shadows, same background. Do not sharpen, denoise, brighten, relight, recolor, upscale, restore or retouch the image. Do not add any other objects, people, text or logos.
```

## 5. Datos que hay que reunir antes de cada prompt

- **De la foto (análisis):** fuente, dirección y dureza de la luz; temperatura de color; nivel de exposición; ruido o grano; desenfoque (de foco, de movimiento o de cámara); profundidad de campo; altura y ángulo de cámara; punto de fuga y horizonte; sombras que ya existen; resolución y relación de aspecto.
- **Del usuario:** qué añadir exactamente (apariencia, ropa, raza, color, tamaño); posición exacta; orientación y pose; distancia a la cámara; interacción con la escena (sentado, apoyado, sujetando algo); si debe ir nítido o seguir el desenfoque de la escena; plataforma (app o API, con o sin máscara).

## 6. Lecciones de casos reales

- **Foto oscura de una cama con una persona añadida.** El primer prompt era largo y pedía muchas cosas. Gemini aclaró toda la foto, cambió la cama por una tendida y no tapó a la persona. El segundo prompt funcionó: era más corto, la cobija iba como parte central de la acción ("The blanket is ON TOP of the person… hips and thighs hidden") y se fijaba la oscuridad ("exactly as dark as Image 1", "bottom third stays nearly black", "do not replace them with a neatly made bed").
- **Ni con un buen prompt se iguala la oscuridad.** Aun así, Gemini dejó la parte añadida más clara (hasta 129/255, cuando la escena no pasaba de 40), con la mitad de grano y a menor resolución (756×1344). La solución fue `componer.py`: monta el resultado sobre el original, oscurece la zona añadida y le añade grano.
- **No pedir cosas que chocan entre sí.** "Cabeza junto al escritorio" y "de espaldas a la cámara" chocaban desde el punto de vista de la cámara. Describe la pose tal como se verá desde la cámara.

```
python3 componer.py original.jpg resultado.jpg salida.jpg --desde 0.52
```
(`--desde` es la fracción de la altura donde empieza la zona editada. Con `--ganancia` y `--ruido` se ajustan el brillo y el grano.)

## Fuentes

- Google: [AI Studio, modelo](https://aistudio.google.com/docs/models/gemini-nano-banana-3) · [Generación de imágenes](https://aistudio.google.com/docs/image-generation) · [Model card](https://deepmind.google/models/model-cards/nano-banana-3/) · [Blog de lanzamiento](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/) · [Blog de la app Gemini](https://blog.google/innovation-and-ai/products/gemini-app/nano-banana-3-gemini-app/) · [Guía de prompting](https://developers.googleblog.com/en/how-to-prompt-gemini-2-5-flash-image-generation-for-the-best-results/)
- Pruebas: [i10x](https://i10x.ai/news/nano-banana-3-test-edit-drift-transparent-png-speed-cost) · [Renoise](https://renoise.ai/blog/nano-banana-3-review) · [Promptslove](https://promptslove.com/blog/nano-banana-3-review/) · [Fuser](https://fuser.studio/articles/nano-banana-prompt-guide) · [Stork](https://www.stork.ai/blog/nano-banana-3-keeps-image-edits-more-local) · [MindStudio](https://www.mindstudio.ai/blog/nano-banana-3-image-editing-tested)
