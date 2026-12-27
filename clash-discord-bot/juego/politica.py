"""El puente entre lo que ve ClashRoyaleBuildABot y el cerebro entrenado."""
from __future__ import annotations

import time
from collections import Counter
from pathlib import Path

import numpy as np
import torch
from clashroyalebuildabot.bot.plays import Play, affordable_hand, tiles_for
from clashroyalebuildabot.game.cards import Cards

from cerebro import features as F
from cerebro.modelo import Cerebro

RAIZ = Path(__file__).resolve().parents[1]
CADA = 0.5            # segundos entre decisiones
PAUSA = 1.0           # descanso tras jugar
MITAD = 14            # última fila de mi lado


def cargar_cerebro(ruta: Path = RAIZ / "modelo" / "cerebro.pt") -> Cerebro:
    m = Cerebro()
    m.load_state_dict(torch.load(ruta, map_location="cpu", weights_only=True)["modelo"])
    return m.eval()


def _carta_de_cada_tropa() -> dict[str, int]:
    """Qué carta delata cada tropa. Las que salen de varias cartas y no tienen una con su nombre se ignoran."""
    duenas: dict[str, set[int]] = {}
    for nombre in F.CARTAS:
        carta = getattr(Cards, nombre.upper(), None)
        for u in carta.units if carta else ():
            duenas.setdefault(F.normal(u.name), set()).add(F.carta_id(nombre))
    mapa = {}
    for tropa, ids in duenas.items():
        directa = F.ID.get(tropa) or F.ID.get(tropa + "s")
        if directa:
            mapa[tropa] = directa
        elif len(ids) == 1:
            mapa[tropa] = next(iter(ids))
    mapa.pop("brawler", None)          # sale de la jaula al romperse: no es una jugada nueva
    return mapa


TROPA_A_CARTA = _carta_de_cada_tropa()
CRIA_ESQUELETOS = {"witch", "tombstone", "nightwitch"}
MEMORIA_VISTA = 4.0   # el detector pierde tropas a ratos; no es una jugada nueva si vuelve pronto


class PoliticaCerebro:
    """Cumple la interfaz ``Policy`` del framework: ``choose(state) -> Play | None``."""

    def __init__(self, mazo: list[str], cerebro: Cerebro | None = None, umbral: float = 0.38, reloj=time.monotonic,
                 reglas=None):
        self.mazo = sorted(F.carta_id(c) for c in mazo)
        if len(self.mazo) != 8 or 0 in self.mazo:
            raise ValueError(f"el mazo debe tener 8 cartas conocidas: {mazo}")
        self.cerebro = cerebro or cargar_cerebro()
        self.umbral = umbral          # más bajo = más agresivo
        self.reloj = reloj
        self.reglas = reglas          # política que defiende: la red no ve dónde están las tropas
        self.jugadas = 0              # total desde que arrancó (para el informe)
        self._nueva_partida()

    def _nueva_partida(self):
        self.eventos: list[tuple[float, int, bool, int, int]] = []
        self.inicio = None
        self.t = 0.0
        self.ultima_decision = -9.0
        self.pausa_hasta = -9.0
        self.vistas: dict[int, list[tuple[float, int]]] = {}   # carta -> [(segundo, cuántas)]
        self.pendiente = None         # (id, x, y, elixir_antes, t)

    def segundo_de_partida(self, state) -> float:
        ahora = self.reloj()
        quedan, extra = state.timer.time_left, state.timer.overtime
        if 0 <= quedan <= 180:
            t = (300.0 - quedan) if extra else (180.0 - quedan)
        else:
            t = ahora - (self.inicio or ahora)
        if self.inicio is None or t < self.t - 20:       # el reloj retrocedió: empezó otra partida
            self._nueva_partida()
            self.inicio = ahora - t
        self.t = t
        return t

    def _ver_rival(self, state, t):
        """Una tropa rival nueva cuenta como que jugó esa carta. Los hechizos no se ven."""
        ahora: Counter = Counter()
        sitio = {}
        nombres = {F.normal(d.unit.name) for d in state.enemies}
        for d in state.enemies:
            nombre = F.normal(d.unit.name)
            if nombre == "skeleton" and nombres & CRIA_ESQUELETOS:
                continue
            cid = TROPA_A_CARTA.get(nombre)
            if cid:
                ahora[cid] += 1
                sitio[cid] = (d.position.tile_x, d.position.tile_y)
        for cid, n in ahora.items():
            antes = [(tv, nv) for tv, nv in self.vistas.get(cid, []) if t - tv < MEMORIA_VISTA]
            reciente = any(c == cid and not mia and t - te < 6 for te, c, mia, _, _ in self.eventos)
            if n > max((nv for _, nv in antes), default=0) and not reciente:
                x, y = sitio[cid]
                self.eventos.append((t, cid, False, int(np.clip(x, 0, F.W - 1)), int(np.clip(y, 0, F.H - 1))))
            self.vistas[cid] = [*antes, (t, n)]

    def _confirmar(self, state, t):
        """Mi carta solo entra al historial cuando la pantalla muestra que salió."""
        if self.pendiente is None:
            return
        cid, x, y, antes, tp = self.pendiente
        en_mano = {F.carta_id(c.name) for c in state.cards[1:] if c is not None}
        if cid not in en_mano or state.elixir < antes:
            self.eventos.append((tp, cid, True, x, y))
            self.jugadas += 1
            self.pendiente = None
        elif t - tp > 2.0:
            self.pendiente = None

    @torch.no_grad()
    def choose(self, state) -> Play | None:
        t = self.segundo_de_partida(state)
        self._ver_rival(state, t)
        self._confirmar(state, t)
        if self.pendiente is not None or t < self.pausa_hasta or t - self.ultima_decision < CADA:
            return None
        self.ultima_decision = t
        if self.reglas is not None and any(d.position.tile_y <= MITAD for d in state.enemies):
            jugada = self.reglas.choose(state)
            if jugada is not None:
                carta = state.cards[jugada.hand_index + 1]
                return self._apuntar(F.carta_id(carta.name), jugada, state, t)
            if state.elixir < 10:
                return None
        disponibles = {F.carta_id(c.name): (i, c) for i, c in affordable_hand(state)}
        mascara = np.array([c in disponibles for c in self.mazo])
        if not mascara.any():
            return None
        ult_mia = next((e[0] for e in reversed(self.eventos) if e[2]), None)
        ult_suya = next((e[0] for e in reversed(self.eventos) if not e[2]), None)
        h_ids, h_feat = F.historial(self.eventos, t)
        esc = torch.tensor([F.escalares(t, float(state.elixir), ult_mia, ult_suya)], dtype=torch.float32)
        mazo = torch.tensor([self.mazo])
        en_mano = {F.carta_id(c.name) for c in state.cards[1:] if c is not None}
        mano = torch.tensor([[c in en_mano for c in self.mazo]])
        c = self.cerebro.contexto(torch.from_numpy(h_ids).long()[None], torch.from_numpy(h_feat)[None], esc, mazo, mano)
        ganas = float(torch.sigmoid(self.cerebro.momento(c))[0])
        if ganas < self.umbral and state.elixir < 10:
            return None
        puede = torch.from_numpy(mascara)[None]
        indice = int(self.cerebro.cartas(c, esc, mazo, puede).argmax())
        cid = self.mazo[indice]
        posicion, carta = disponibles[cid]
        logits = self.cerebro.casillas(c, torch.tensor([cid]))[0]
        legales = torch.full_like(logits, float("-inf"))
        for x, y in tiles_for(carta, state):
            legales[y * F.W + x] = 0.0
        casilla = int((logits + legales).argmax())
        x, y = casilla % F.W, casilla // F.W
        return self._apuntar(cid, Play(posicion, x, y), state, t)

    def _apuntar(self, cid, jugada, state, t):
        self.pendiente = (cid, jugada.tile_x, jugada.tile_y, state.elixir, t)
        self.pausa_hasta = t + PAUSA
        return jugada
