# Bot de Clash Royale controlado desde Discord

Todo corre en tu PC y es gratis. No usa APIs de pago. Desde el celular solo abres Discord.

```
Tú (Discord en el celular) -> bot de Discord (tu PC) -> motor -> Android con Clash Royale
                                                        |-- ojos y manos: ClashRoyaleBuildABot (MIT)
                                                        |-- ataque y ciclo: red entrenada con partidas de profesionales
                                                        `-- defensa: reglas del framework
```

## Antes de empezar: el riesgo

Supercell prohíbe los bots. La sanción es el baneo permanente de la cuenta, y en este momento paga a jugadores
por reportarlos. Usa una cuenta nueva que no te importe perder, nunca la principal.
El modo seguro para los demás es el **campo de entrenamiento** (contra la máquina). `/batalla` juega contra
personas reales y pide que escribas SI.

## Qué necesitas

* Un PC con Windows (o Linux), encendido mientras uses el bot. No necesita tarjeta gráfica.
* Un celular Android 14 o superior (lo más sencillo) **o** el emulador de Android Studio.
* [Python 3.12](https://www.python.org/downloads/) y [Git](https://git-scm.com/downloads).
* Una cuenta de Discord y una cuenta de Clash Royale de prueba.

## Paso 1: el Android

Sigue la [guía del framework](https://pbatch.github.io/ClashRoyaleBuildABot/emulator-setup/). Importante:
Android 14 o superior, pantalla vertical y **Clash Royale en inglés**. Termina el tutorial e inicia sesión tú
mismo en la cuenta de prueba. **No le pases tu contraseña a nadie**, tampoco al bot.

## Paso 2: el bot de Discord (gratis)

1. Crea un servidor en Discord solo para ti.
2. Entra a <https://discord.com/developers/applications>, pulsa *New Application* y ponle nombre.
3. En *Bot*, pulsa *Reset Token* y copia el token. Desactiva *Public Bot*
   (si no te deja, en *Installation* pon *Install Link* en *None* y vuelve a intentarlo).
4. En *OAuth2 > URL Generator* marca `bot` y `applications.commands`; en permisos, *Send Messages* y
   *Attach Files*. Abre la dirección que sale e invita el bot a tu servidor.
5. En Discord: *Ajustes > Avanzado > Modo desarrollador*. Luego clic derecho en tu nombre > *Copiar ID*, y en
   el servidor > *Copiar ID*.

## Paso 3: instalar

En Windows, doble clic en `instalar.bat`. En Linux:

```
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/clashroyalebuildabot install
cp .env.ejemplo .env
```

Rellena `.env` con el token y los dos ID. **El token es como una contraseña**: no lo pegues en chats ni lo
subas a internet (`.env` ya está excluido de git).

En `ajustes.yaml` pon las 8 cartas del mazo de la cuenta y el serial del dispositivo
(`.venv\Scripts\clashroyalebuildabot adb devices`).

## Paso 4: usarlo

Ejecuta `iniciar.bat` (Linux: `.venv/bin/python -m bot.discord_bot`) y escribe en tu servidor:

| Comando | Qué hace |
| --- | --- |
| `/captura` | Foto de la pantalla con una cuadrícula numerada |
| `/tocar x y` | Toca en esos números (así navegas los menús desde el celular) |
| `/jugar` | Enciende el cerebro: juega la partida que empieces |
| `/batalla SI` | Busca partidas solo, contra personas reales |
| `/agresividad 1-9` | Qué tan seguido tira cartas |
| `/estado`, `/parar` | Ver qué hace y apagarlo |

Para no tocar el PC: pon el programa en el inicio de Windows (tecla Windows + R, `shell:startup`, y deja ahí un
acceso directo a `iniciar.bat`) y desactiva la suspensión.

## El cerebro

Aprendió imitando partidas del conjunto público
[IL_Replay](https://huggingface.co/datasets/VanguardX101/IL_Replay) (no indica licencia; úsalo solo para ti).
Sabe el reloj, tu elixir, tu mano y las últimas jugadas de ambos lados. **No ve** la vida de las torres ni
dónde están las tropas ahora, y los hechizos del rival no los detecta. Juega "como se suele responder", no
calcula. Por eso, cuando hay tropas rivales en tu mitad, deciden las reglas del framework y no la red. Las cifras medidas están en `modelo/cerebro.json`; aciertos al imitar no son victorias.

Volver a entrenar (baja ~1 GB; unos 20 minutos en 4 núcleos, y conviene tener 8 GB de RAM libres):

```
python -I entrenamiento/preparar.py --datos datos --partes 0-19 --salida datos/train.npz
python -I entrenamiento/preparar.py --datos datos --partes 20-23 --salida datos/test.npz
python -I entrenamiento/entrenar.py --train datos/train.npz --test datos/test.npz --minutos 15 --salida modelo/cerebro.pt
```

`datos/` debe tener las carpetas `replays/` y `actions/` del conjunto. Para entrenar hace falta además
`pip install polars numpy`.

## Cerrar bien

Antes de cerrar la ventana usa `/parar`: mientras juega, el framework pone la pantalla del Android a 720x1280 y solo
la devuelve al apagarse. Si quedó rara: `.venv\Scripts\clashroyalebuildabot adb shell wm size reset`. Ese cambio recarga
el juego, así que no uses `/jugar` ni `/parar` a mitad de partida (o deja el dispositivo siempre en 720x1280).

## Qué falta probar

Nunca se ha conectado a un Android con el juego. Las pruebas (`pip install pytest` y luego `python -m pytest pruebas`) usan el framework real
con un celular falso. Lo primero en tu PC: `/captura`, luego `/jugar` en el campo de entrenamiento.

ClashAI de vegetableleaf sirvió de referencia para la idea (imitar repeticiones). No se copió su código, porque
no tiene licencia, y no trae la parte que ve y toca la pantalla.
