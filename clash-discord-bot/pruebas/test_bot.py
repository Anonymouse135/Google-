"""Pruebas sin celular y sin Discord: el framework real con un dispositivo falso."""
import asyncio

import numpy as np
import pytest
from clashroyalebuildabot.actions import actions_for_deck
from clashroyalebuildabot.bot.bot import Bot
from clashroyalebuildabot.bot.plays import Play, check
from clashroyalebuildabot.config import load_config
from clashroyalebuildabot.game.cards import Cards
from clashroyalebuildabot.game.screens import ScreenName
from clashroyalebuildabot.game.state import State
from clashroyalebuildabot.game.timer import Timer
from clashroyalebuildabot.game.towers import Towers
from clashroyalebuildabot.game.units import Position, UnitDetection, Units

from cerebro import features as F
from juego.politica import PoliticaCerebro

MAZO = ["hog_rider", "musketeer", "ice_golem", "cannon", "fireball", "the_log", "skeletons", "ice_spirit"]


def estado(elixir=10, quedan=150, mano=("hog_rider", "musketeer", "fireball", "skeletons"), rivales=()):
    cartas = [getattr(Cards, n.upper()) for n in ("cannon", *mano)]
    return State(allies=[], enemies=list(rivales), elixir=elixir, towers=Towers(), timer=Timer(time_left=quedan),
                 cards=cartas, ready=[0, 1, 2, 3], screen=ScreenName.IN_GAME)


def test_todas_las_cartas_del_juego_se_reconocen():
    assert all(F.carta_id(n) for n in F.CARTAS)
    assert F.carta_id("the-log") == F.carta_id("the_log") != 0
    assert F.carta_id("mini-pekka") == F.carta_id("minipekka") != 0


def test_elige_una_jugada_legal():
    p = PoliticaCerebro(MAZO, umbral=0.0, reloj=lambda: 100.0)
    s = estado()
    jugada = p.choose(s)
    assert isinstance(jugada, Play)
    check(s, jugada)                      # lanza si las reglas del framework no la permiten


def test_no_juega_sin_elixir():
    p = PoliticaCerebro(MAZO, umbral=0.0, reloj=lambda: 100.0)
    assert p.choose(estado(elixir=0)) is None


def test_la_jugada_entra_al_historial_solo_cuando_la_carta_sale():
    p = PoliticaCerebro(MAZO, umbral=0.0, reloj=lambda: 100.0)
    s = estado()
    jugada = p.choose(s)
    assert p.jugadas == 0
    carta = s.cards[jugada.hand_index + 1].name
    mano = tuple("ice_golem" if c.name == carta else c.name for c in s.cards[1:])
    p.choose(estado(elixir=5, quedan=149, mano=mano))
    assert p.jugadas == 1 and p.eventos[-1][2] is True


def test_anota_tropas_rivales_y_reinicia_en_otra_partida():
    p = PoliticaCerebro(MAZO, umbral=1.1, reloj=lambda: 100.0)
    caballero = UnitDetection(Units.KNIGHT, Position(0.9, 4, 20))
    p.choose(estado(elixir=3, quedan=150, rivales=[caballero]))
    p.choose(estado(elixir=3, quedan=149, rivales=[caballero]))
    assert [(e[1], e[2]) for e in p.eventos] == [(F.carta_id("knight"), False)]
    p.choose(estado(elixir=5, quedan=30))
    p.choose(estado(elixir=5, quedan=179))
    assert p.eventos == []


def test_con_el_bot_real_toca_la_carta_y_luego_la_casilla():
    toques = []

    class Celular:
        def take_screenshot(self):
            return np.zeros((652, 368, 3), np.uint8)

        def click(self, x, y):
            toques.append((x, y))

        def tap_sequence(self, puntos):
            toques.extend(puntos)

        def swipe(self, *a, **k):
            pass

        def load_deck(self, cartas):
            pass

        def close(self):
            pass

    class Lector:
        def run(self, imagen):
            return estado()

        def record_play(self, *a):
            pass

        def close(self):
            pass

    class SinDibujo:
        def run(self, *a):
            pass

    bot = Bot(actions_for_deck(MAZO), load_config(), policy=PoliticaCerebro(MAZO, umbral=0.0),
              device=Celular(), state_reader=Lector(), visualizer=SinDibujo())
    bot.step(None)
    assert len(toques) == 2
    (xc, yc), (xt, yt) = toques
    assert yc > 1000 and 0 < xc < 720                    # la mano está abajo de la pantalla
    assert 0 < xt < 720 and 150 < yt < 1000              # la casilla está en el tablero


def test_discord_registra_los_comandos():
    from bot.discord_bot import crear

    class Falso:
        pass

    async def correr():
        cliente = crear(1, 2, Falso(), Falso())
        arbol = cliente._connection._command_tree
        import discord
        return {c.name for c in arbol.get_commands(guild=discord.Object(id=2))}

    nombres = asyncio.run(correr())
    assert nombres == {"estado", "jugar", "batalla", "parar", "captura", "tocar", "agresividad"}


def test_la_captura_se_puede_dibujar_y_tocar_valida(monkeypatch):
    import io

    from PIL import Image

    from juego.adb import Adb

    png = io.BytesIO()
    Image.new("RGB", (720, 1280)).save(png, "PNG")
    llamadas = []

    def correr(self, *args, **k):
        llamadas.append(args)
        return png.getvalue() if "screencap" in args else b"Physical size: 1080x2400\nOverride size: 720x1280\n"

    monkeypatch.setattr(Adb, "_correr", correr)
    a = Adb("x", ruta="adb")
    assert a.captura()[:4] == b"\x89PNG"
    a.tocar(50, 25)
    assert llamadas[-1] == ("shell", "input", "tap", "360", "320")
    with pytest.raises(ValueError):
        a.tocar(101, 0)


def test_sin_batalla_no_vuelve_a_jugar_solo():
    from juego.motor import clase_bot

    toques = []

    class Celular:
        def click(self, x, y):
            toques.append((x, y))

        def close(self):
            pass

    class Nada:
        def run(self, *a):
            return None

        def close(self):
            pass

    config = load_config()
    config.bot.auto_start_game = False
    bot = clase_bot()(actions_for_deck(MAZO), config, policy=PoliticaCerebro(MAZO), device=Celular(),
                      state_reader=Nada(), visualizer=Nada())
    bot._click_screen(ScreenName.END_OF_GAME)
    assert toques == []
    bot.auto_start = True
    bot._click_screen(ScreenName.END_OF_GAME)
    assert len(toques) == 1


def test_una_tropa_que_parpadea_no_cuenta_dos_veces():
    ahora = [0.0]
    p = PoliticaCerebro(MAZO, umbral=1.1, reloj=lambda: ahora[0])
    caballero = UnitDetection(Units.KNIGHT, Position(0.9, 4, 20))
    for seg in range(20):                     # se ve, se pierde un segundo de cada tres, se vuelve a ver
        rivales = [] if seg % 3 == 2 else [caballero]
        p.choose(estado(elixir=3, quedan=150 - seg, rivales=rivales))
    assert [e[1] for e in p.eventos] == [F.carta_id("knight")]


def test_con_tropas_en_mi_lado_defienden_las_reglas():
    from clashroyalebuildabot.bot.policy import ScoringPolicy

    p = PoliticaCerebro(MAZO, umbral=1.1, reloj=lambda: 100.0, reglas=ScoringPolicy(actions_for_deck(MAZO)))
    hog = UnitDetection(Units.HOG_RIDER, Position(0.9, 3, 11))
    s = estado(mano=("cannon", "musketeer", "fireball", "skeletons"), rivales=[hog])
    jugada = p.choose(s)
    check(s, jugada)
    assert jugada.tile_y <= 14 and p.pendiente is not None
