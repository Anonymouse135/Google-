"""Entrena el cerebro imitando a los profesionales y lo compara con estrategias tontas.

    python -I entrenar.py --train train.npz --test test.npz --minutos 10 --salida ../modelo/cerebro.pt
"""
from __future__ import annotations

import argparse
import json
import math
import sys
import time
from pathlib import Path

import numpy as np
import torch
from torch.nn import functional as Fn

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from cerebro import features as F  # noqa: E402
from cerebro.modelo import CASILLAS, Cerebro  # noqa: E402

HECHIZO = np.zeros(F.N_CARTAS, bool)
for _n, _c in F.CARTAS.items():
    HECHIZO[F.carta_id(_n)] = _c["tipo"] == "spell"


def cargar(ruta):
    z = np.load(ruta)
    return {k: torch.from_numpy(z[k]) for k in z.files}


def lote(d, i, aumentar, g):
    b = {k: v[i] for k, v in d.items()}
    h_ids, h_feat = b["h_ids"].long(), b["h_feat"].float()
    casilla = b["y_casilla"].long()
    if aumentar:
        n = len(i)
        # el juego es simétrico izquierda-derecha
        v = torch.rand(n, generator=g) < 0.5
        x = h_feat[..., 1]
        h_feat[..., 1] = torch.where(v[:, None] & (h_feat[..., 4] > 0), 1 - x, x)
        cx, cy = casilla % F.W, casilla // F.W
        casilla = cy * F.W + torch.where(v, F.W - 1 - cx, cx)
        # jugando de verdad no siempre se ve lo del rival (y los hechizos casi nunca)
        suya = (h_feat[..., 0] == 0) & (h_feat[..., 4] > 0)
        sin_rival = (torch.rand(n, generator=g) < 0.2)[:, None]
        sin_hechizo = torch.from_numpy(HECHIZO)[h_ids] & (torch.rand(n, generator=g) < 0.5)[:, None]
        borrar = suya & (sin_rival | sin_hechizo)
        h_ids = torch.where(borrar, 0, h_ids)
        h_feat = h_feat * (~borrar)[..., None]
    return (h_ids, h_feat, b["esc"].float(), b["mazo"].long(), b["mascara"], b["y_carta"].long(),
            casilla, b["momento"] == 1, b["y_jugo"].float())


def perdidas(m, batch):
    h_ids, h_feat, esc, mazo, mascara, y_carta, y_casilla, momento, y_jugo = batch
    c = m.contexto(h_ids, h_feat, esc, mazo, mascara)
    j = ~momento
    carta_real = mazo[j].gather(1, y_carta[j, None]).squeeze(1)
    l_carta = Fn.cross_entropy(m.cartas(c[j], esc[j], mazo[j], mascara[j]), y_carta[j])
    l_casilla = Fn.cross_entropy(m.casillas(c[j], carta_real), y_casilla[j])
    l_momento = Fn.binary_cross_entropy_with_logits(m.momento(c[momento]), y_jugo[momento])
    return l_carta, l_casilla, l_momento


@torch.no_grad()
def evaluar(m, test, n=200_000):
    m.eval()
    g = torch.Generator().manual_seed(0)
    idx = torch.randperm(len(test["momento"]), generator=g)[:n]
    ac = dict(carta1=0, carta2=0, casilla1=0, cerca=0, jugadas=0)
    probs, reales = [], []
    for i in idx.split(4096):
        h_ids, h_feat, esc, mazo, mascara, y_carta, y_casilla, momento, y_jugo = lote(test, i, False, g)
        c = m.contexto(h_ids, h_feat, esc, mazo, mascara)
        j = ~momento
        s = m.cartas(c[j], esc[j], mazo[j], mascara[j])
        top = s.topk(2, 1).indices
        ac["carta1"] += int((top[:, 0] == y_carta[j]).sum())
        ac["carta2"] += int((top == y_carta[j, None]).any(1).sum())
        real = mazo[j].gather(1, y_carta[j, None]).squeeze(1)
        p = m.casillas(c[j], real).argmax(1)
        y = y_casilla[j]
        ac["casilla1"] += int((p == y).sum())
        ac["cerca"] += int((torch.maximum((p % F.W - y % F.W).abs(), (p // F.W - y // F.W).abs()) <= 2).sum())
        ac["jugadas"] += int(j.sum())
        probs.append(torch.sigmoid(m.momento(c[momento])))
        reales.append(y_jugo[momento])
    p, y = torch.cat(probs).numpy(), torch.cat(reales).numpy()
    orden = np.argsort(p)
    rangos = np.empty(len(p))
    rangos[orden] = np.arange(1, len(p) + 1)
    pos = y.sum()
    auc = (rangos[y == 1].sum() - pos * (pos + 1) / 2) / (pos * (len(y) - pos))
    m.train()
    nj = ac.pop("jugadas")
    return {**{k: round(100 * v / nj, 1) for k, v in ac.items()}, "auc_cuando": round(float(auc), 3)}


def tontas(train, test):
    """Sin red: la carta más jugada de la mano y la casilla más común de cada carta."""
    def filas(d):
        j = d["momento"] == 0
        real = d["mazo"][j].long().gather(1, d["y_carta"][j].long()[:, None]).squeeze(1)
        return j, real, d["y_casilla"][j].long()

    _, real, casilla = filas(train)
    veces = torch.bincount(real, minlength=F.N_CARTAS).float()
    en_mazo = torch.bincount(train["mazo"][train["momento"] == 0].flatten().long(), minlength=F.N_CARTAS).float()
    tasa = veces / en_mazo.clamp(min=1)
    tabla = torch.bincount(real * CASILLAS + casilla, minlength=F.N_CARTAS * CASILLAS).reshape(F.N_CARTAS, CASILLAS)
    moda = tabla.argmax(1)
    j, real, y = filas(test)
    mazo, mascara = test["mazo"][j].long(), test["mascara"][j]
    elegida = torch.where(mascara, tasa[mazo], -1.0).argmax(1)
    p = moda[real]
    cerca = torch.maximum((p % F.W - y % F.W).abs(), (p // F.W - y // F.W).abs()) <= 2
    return {"carta1": round(100 * float((elegida == test["y_carta"][j]).float().mean()), 1),
            "casilla1": round(100 * float((p == y).float().mean()), 1),
            "cerca": round(100 * float(cerca.float().mean()), 1), "auc_cuando": 0.5}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--train", required=True)
    ap.add_argument("--test", required=True)
    ap.add_argument("--salida", required=True)
    ap.add_argument("--minutos", type=float, default=10)
    ap.add_argument("--lote", type=int, default=1024)
    ap.add_argument("--continuar", help="checkpoint del que seguir")
    ap.add_argument("--lr", type=float, default=3e-3, help="pico de la tasa de aprendizaje")
    a = ap.parse_args()
    torch.manual_seed(1)
    g = torch.Generator().manual_seed(1)
    train, test = cargar(a.train), cargar(a.test)
    n = len(train["momento"])
    base = tontas(train, test)
    print("sin red (referencia):", base, flush=True)
    m = Cerebro()
    if a.continuar:
        m.load_state_dict(torch.load(a.continuar, weights_only=True)["modelo"])
    print(f"parámetros: {sum(p.numel() for p in m.parameters()):,}  ejemplos: {n:,}", flush=True)
    opt = torch.optim.AdamW(m.parameters(), lr=2e-3, weight_decay=0.01)
    Path(a.salida).parent.mkdir(parents=True, exist_ok=True)
    t0, vistos, paso, proximo, orden, k = time.time(), 0, 0, 0.0, torch.randperm(n, generator=g), 0
    dur = a.minutos * 60
    while (t := time.time() - t0) < dur:
        for grupo in opt.param_groups:                         # sube rápido y baja en coseno
            grupo["lr"] = a.lr * min(1.0, (paso + 1) / 200) * (0.05 + 0.475 * (1 + math.cos(math.pi * t / dur)))
        if k + a.lote > n:
            orden, k = torch.randperm(n, generator=g), 0
        l = perdidas(m, lote(train, orden[k:k + a.lote], True, g))
        opt.zero_grad(set_to_none=True)
        (l[0] + 0.5 * l[1] + l[2]).backward()
        torch.nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        opt.step()
        k += a.lote
        paso += 1
        vistos += a.lote
        if t >= proximo or t >= dur - 1:
            r = evaluar(m, test, 40_000)
            print(f"{t / 60:5.1f} min  {vistos / 1e6:6.1f} M ejemplos  pérdidas "
                  f"{l[0].item():.3f} {l[1].item():.3f} {l[2].item():.3f}  {r}", flush=True)
            torch.save({"modelo": m.state_dict()}, a.salida)
            proximo += 90
    final = evaluar(m, test, 1_000_000)
    torch.save({"modelo": m.state_dict()}, a.salida)
    resumen = {"modelo": final, "sin_red": base, "ejemplos_vistos": vistos, "minutos": a.minutos}
    Path(a.salida).with_suffix(".json").write_text(json.dumps(resumen, indent=2), encoding="utf-8")
    print("FINAL", json.dumps(resumen), flush=True)


if __name__ == "__main__":
    main()
