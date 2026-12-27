"""Lo que el modelo "ve". El mismo código se usa al entrenar y al jugar.

Coordenadas: casillas de 18 (x) por 32 (y), con MI lado abajo (y = 0 es mi fondo).
El modelo solo recibe cosas que también se pueden saber jugando de verdad:
reloj, mi elixir, mis cartas y las últimas jugadas de ambos lados.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np

CARTAS = json.loads((Path(__file__).parent / "cartas.json").read_text(encoding="utf-8"))
NOMBRES = sorted(CARTAS)


def normal(nombre: str) -> str:
    """'the-log', 'the_log' y 'The Log' son la misma carta."""
    return "".join(c for c in nombre.lower() if c.isalnum())


ID = {normal(n): i + 1 for i, n in enumerate(NOMBRES)}   # 0 = desconocida / vacía
N_CARTAS = len(NOMBRES) + 1
COSTO = np.zeros(N_CARTAS, np.float32)
for _n, _c in CARTAS.items():
    COSTO[ID[normal(_n)]] = _c["costo"]

K_HIST = 8            # jugadas recordadas
N_HIST = 5            # [es_mía, x, y, hace_cuánto, válida]
N_ESC = 6             # reloj, x2, x3, elixir, desde mi última jugada, desde la suya
W, H = 18, 32


def carta_id(nombre: str) -> int:
    return ID.get(normal(nombre), 0)


def regen(t: float) -> float:
    """Elixir por segundo en el segundo t de la partida."""
    return (1.0 if t < 120 else 2.0 if t < 240 else 3.0) / 2.8


def elixir_tras(e: float, t0: float, t1: float) -> float:
    """Elixir en t1 si en t0 había e y no se jugó nada."""
    for corte in (120.0, 240.0):
        if t0 < corte < t1:
            e = min(10.0, e + (corte - t0) * regen(t0))
            t0 = corte
    return min(10.0, e + max(0.0, t1 - t0) * regen(t0))


def escalares(t: float, elixir: float, ult_mia: float | None, ult_suya: float | None) -> list[float]:
    return [
        t / 300.0,
        float(t >= 120),
        float(t >= 240),
        elixir / 10.0,
        min(t - ult_mia, 30.0) / 30.0 if ult_mia is not None else 1.0,
        min(t - ult_suya, 30.0) / 30.0 if ult_suya is not None else 1.0,
    ]


def historial(eventos: list[tuple[float, int, bool, float, float]], t: float):
    """``eventos``: (segundo, id_carta, es_mía, x, y) en orden. Devuelve las K últimas, la más reciente primero."""
    ids = np.zeros(K_HIST, np.int16)
    feat = np.zeros((K_HIST, N_HIST), np.float32)
    for i, (te, cid, mia, x, y) in enumerate(reversed(eventos[-K_HIST:])):
        ids[i] = cid
        feat[i] = (float(mia), x / (W - 1), y / (H - 1), min(t - te, 30.0) / 30.0, 1.0)
    return ids, feat
