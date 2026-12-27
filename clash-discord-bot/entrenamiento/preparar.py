"""Convierte repeticiones de profesionales (parquet de IL_Replay) en ejemplos de entrenamiento.

Cada partida se mira desde los dos lados. Se crean dos clases de ejemplo:
  * jugada: el instante de una carta jugada -> qué carta y en qué casilla;
  * momento: un instante al azar -> ¿jugó en el siguiente 1,5 s? (para saber CUÁNDO jugar).

    python -I preparar.py --datos <carpeta con replays/ y actions/> --partes 0-19 --salida train.npz
"""
from __future__ import annotations

import argparse
import json
import random
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import polars as pl

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from cerebro import features as F  # noqa: E402

VENTANA = 1.5


def lado(eventos, mazo, yo, fin, rng, filas):
    """eventos: (t, id, quien, x, y). ``yo`` es 'team' o 'opponent'."""
    ev = []
    for t, cid, quien, x, y in eventos:
        if yo == "opponent":                     # girar el tablero 180 grados
            x, y = F.W - 1 - x, F.H - 1 - y
        ev.append((t, cid, quien == yo, x, y))
    mios = [i for i, e in enumerate(ev) if e[2]]
    if len(mios) < 5:
        return

    def ejemplo(t, k, y_carta, y_casilla, momento, y_jugo):
        """k = cuántos eventos ya pasaron."""
        antes = ev[:k]
        elixir, reloj, ult_mia, ult_suya, jugadas = 6.0, 0.0, None, None, []
        for te, cid, mia, _, _ in antes:
            if mia:
                elixir = max(0.0, F.elixir_tras(elixir, reloj, te) - float(F.COSTO[cid]))
                reloj = te
                ult_mia = te
                jugadas.append(cid)
            else:
                ult_suya = te
        elixir = F.elixir_tras(elixir, reloj, t)
        cola = set(jugadas[-4:])                  # las 4 últimas jugadas no pueden estar en la mano
        mascara = [c not in cola for c in mazo]
        if not momento and not mascara[y_carta]:
            return                                # campeón/espejo: ciclo especial, se salta
        h_ids, h_feat = F.historial(antes, t)
        filas.append((h_ids, h_feat, F.escalares(t, elixir, ult_mia, ult_suya), mazo, mascara,
                      y_carta, y_casilla, momento, y_jugo))

    for i in mios:
        t, cid, _, x, y = ev[i]
        if cid in mazo:
            ejemplo(t, i, mazo.index(cid), y * F.W + x, 0, 0)

    tiempos_mios = [ev[i][0] for i in mios]
    k = 0
    for t in sorted(rng.uniform(1.0, fin) for _ in range(len(mios))):
        while k < len(ev) and ev[k][0] < t:
            k += 1
        jugo = any(t <= tm < t + VENTANA for tm in tiempos_mios)
        ejemplo(t, k, 0, 0, 1, int(jugo))


def parte(args):
    datos, n = args
    nombre = f"part-{n:06d}.parquet"
    rep = pl.read_parquet(f"{datos}/replays/{nombre}", columns=["replay_tag", "payload_json"])
    act = pl.read_parquet(f"{datos}/actions/{nombre}",
                          columns=["replay_tag", "event_index", "kind", "side", "card_key",
                                   "replay_tick_20hz", "native_x", "native_y"])
    act = act.filter((pl.col("kind") == "play_card") & pl.col("native_x").is_not_null()).sort("replay_tag", "event_index")
    por_partida: dict = {}
    for tag, _, _, quien, carta, tick, x, y in act.iter_rows():
        por_partida.setdefault(tag, []).append(
            (tick / 20.0, F.carta_id(carta), quien, min(max(x // 1000, 0), F.W - 1), min(max(y // 1000, 0), F.H - 1)))
    rng, filas = random.Random(n), []
    for tag, payload in rep.iter_rows():
        ev = por_partida.get(tag)
        if not ev:
            continue
        meta = json.loads(payload)["replay"]
        fin = float(meta["duration"].get("timeline_seconds") or ev[-1][0])
        for yo in ("team", "opponent"):
            mazo = sorted(F.carta_id(c) for c in meta["card_counts"].get(yo, {}))
            if len(mazo) == 8 and 0 not in mazo:
                lado(ev, mazo, yo, max(fin, 2.0), rng, filas)
    cols = list(zip(*filas))
    tipos = [np.int16, np.float16, np.float16, np.int16, bool, np.int8, np.int16, np.int8, np.int8]
    return [np.asarray(np.stack(c) if i < 2 else c, dtype=t) for i, (c, t) in enumerate(zip(cols, tipos))]


NOMBRES = ["h_ids", "h_feat", "esc", "mazo", "mascara", "y_carta", "y_casilla", "momento", "y_jugo"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--datos", required=True)
    ap.add_argument("--partes", default="0-3", help="rango, p. ej. 0-19")
    ap.add_argument("--salida", required=True)
    ap.add_argument("--procesos", type=int, default=4)
    a = ap.parse_args()
    ini, fin = map(int, a.partes.split("-"))
    with Pool(a.procesos) as pool:
        trozos = pool.map(parte, [(a.datos, n) for n in range(ini, fin + 1)])
    out = {nom: np.concatenate([t[i] for t in trozos]) for i, nom in enumerate(NOMBRES)}
    np.savez(a.salida, **out)
    n = len(out["momento"])
    print(f"ejemplos: {n:,}  jugadas: {int((out['momento'] == 0).sum()):,}  "
          f"momentos: {int(out['momento'].sum()):,} (jugó en {out['y_jugo'][out['momento'] == 1].mean():.1%})")


if __name__ == "__main__":
    main()
