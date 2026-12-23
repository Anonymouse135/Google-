# Decisiones del guion (mandan sobre el encargo inicial)

- **Sin fechas ni días.** El viaje fue un día de diciembre. No se menciona 24, 25, Nochebuena ni "Feliz Navidad". La decoración de temporada sí puede verse.
- **Duración:** mínimo 1:50; el máximo lo decide el ritmo.
- **Actuación:** ninguna animación se repite. Cada persona tiene su manera de caminar, su situación y sus reacciones al lugar y a los demás (`src/act.js` y `src/scenes/*_act.js`).
- **Público:** cantidad creíble según el lugar y la hora: familias, parejas y gente sola, con diseño y equipaje propios.
- **Personajes:** protagonista sin lunares, buzo gris claro ancho y sweatpants; papá con candado y canas; novio sin barba.

## Recorrido real en El Dorado (contado por el protagonista)

1. **Mostradores:** va con su papá. No está solo todavía.
2. **Entrada a Salidas internacionales:** hasta aquí llega el papá. Aquí van el dinero, el abrazo y la mirada del perro. El perro va siempre con la correa en la mano izquierda del papá, desde que entran al aeropuerto; se queda con él.
3. **Solo:** torniquetes, fila de seguridad (maletas y chaquetas en bandejas por la banda) y después Migración.
4. Tiendas, sala y abordaje.

Referencia: fotos de prensa de la entrada. Pórtico negro con pantallas y el letrero "Salidas internacionales / International departures", torniquetes de acero con flechas verdes o rojas, avisos azules A y B, techo oscuro con claraboyas. El orden seguridad y luego migración viene de guías de viaje, no de una fuente oficial.

## Cómo actúa el protagonista

- Primera vez viajando: mira a todos lados, se le van los ojos a los techos, avisos y gente.
- Muy tímido: prefiere no hablar. Se encoge cuando alguien se le acerca, baja la mirada si se la cruzan, responde con gestos pequeños y se agarra de la tira de la mochila.
- Habla buen inglés para lo que sabía. En el control de Montreal entiende todo y contesta corto; el chiste es la timidez y el sándwich, nunca que no entienda.

## Sin textos: todo se entiende mirando

Nada de títulos, letreros narrativos, globos ni subtítulos. Solo quedan los avisos reales que pertenecen al lugar. Cómo se cuenta lo que antes decían los textos:

| Antes (texto) | Ahora (imagen y sonido) |
|---|---|
| Primera vez solo | Lo chiquito que se ve frente al pórtico; se voltea dos veces |
| Nadie lloró / él casi | Papá sereno; el perro sentado, orejas caídas, un gemido corto |
| Todo en orden | El sello, silencio, y él suelta todo el aire que tenía guardado |
| Dinero de papá | La billetera se adelgaza billete a billete hasta quedar vacía |
| Ya no hay vuelta atrás | La ventana, las luces de la ciudad cayendo y la mano apretando el apoyabrazos |
| Diálogo del control | El agente señala la mochila; él se congela; saca el sándwich con dos dedos; el agente niega despacio con la cabeza y señala la caneca |
| Descansa en paz | Cámara lenta, la tapa de la caneca se balancea sola, él baja la cabeza |
| Nadie me avisó del frío | Se abren las puertas y se le empañan las gafas de golpe |

## Sonido

Todo hecho por código y a la medida de la imagen: pisadas en el momento exacto en que apoya cada pie, ruedas que golpean cada junta del piso, murmullo con voces sintéticas sin palabras, eco propio de cada lugar. Música con cuerdas pulsadas y maderas modeladas físicamente. Nada de tonos puros ni timbres de sintetizador básico.

## Regla permanente de actuación (vale para cada escena y cada revisión)

- Cada animación se escribe para su escena. Nada de bibliotecas, ciclos predeterminados ni secuencias repetidas.
- Cada personaje actúa como una persona: lenguaje corporal propio, gestos, pausas, reacciones y movimientos sutiles. Si dos hacen algo parecido, lo hacen distinto.
- Cuidar fluidez, continuidad, transiciones, anticipación, aceleración, frenado y sincronía entre personajes.
- No se sacrifica por rapidez. `node tools/render.mjs unicos` compara todas las actuaciones y falla si dos se repiten.

## En el carro

- El perro va dormido en las piernas de YO (no saca la cabeza por la ventana).
