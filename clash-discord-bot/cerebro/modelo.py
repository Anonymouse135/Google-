"""Red pequeña con tres salidas: QUÉ carta, DÓNDE ponerla y CUÁNDO jugar. Corre en un PC sin tarjeta gráfica."""
from __future__ import annotations

import torch
from torch import nn

from . import features as F

D = 32
CASILLAS = F.W * F.H


def bloque(a, b):
    return nn.Sequential(nn.Linear(a, b), nn.LayerNorm(b), nn.GELU())


class Cerebro(nn.Module):
    def __init__(self, ancho: int = 256):
        super().__init__()
        self.emb = nn.Embedding(F.N_CARTAS, D, padding_idx=0)
        self.evento = nn.Sequential(nn.Linear(D + F.N_HIST, D), nn.GELU())
        self.tronco = nn.Sequential(bloque(F.K_HIST * D + D + D + F.N_ESC + 2, ancho),
                                    bloque(ancho, ancho), bloque(ancho, ancho))
        self.para_carta = nn.Linear(ancho, 64)
        self.carta = nn.Sequential(nn.Linear(64 + D + 3, 64), nn.GELU(), nn.Linear(64, 1))
        self.casilla = nn.Sequential(nn.Linear(ancho + D, ancho), nn.GELU(), nn.Linear(ancho, CASILLAS))
        self.cuando = nn.Sequential(nn.Linear(ancho, 64), nn.GELU(), nn.Linear(64, 1))
        self.register_buffer("costo", torch.from_numpy(F.COSTO.copy()))

    def contexto(self, h_ids, h_feat, esc, mazo, mascara):
        ev = self.evento(torch.cat([self.emb(h_ids), h_feat], -1)) * h_feat[..., 4:5]
        em = self.emb(mazo)                                                    # [B, 8, D]
        m = mascara.float()
        mano = (em * m.unsqueeze(-1)).sum(1) / m.sum(1, keepdim=True).clamp(min=1)
        sobra = esc[:, 3:4] * 10 - self.costo[mazo]                            # elixir que sobraría
        puede = ((sobra >= 0) & mascara).float().sum(1, keepdim=True) / 4
        barata = torch.where(mascara, self.costo[mazo], 99.0).min(1, keepdim=True).values
        extra = torch.cat([puede, (esc[:, 3:4] * 10 - barata).clamp(-10, 10) / 10], 1)
        return self.tronco(torch.cat([ev.flatten(1), em.mean(1), mano, esc, extra], 1))

    def cartas(self, c, esc, mazo, mascara):
        """Puntuación de cada una de las 8 cartas del mazo; las que no están en la mano quedan en -inf."""
        costo = self.costo[mazo]
        sobra = esc[:, 3:4] * 10 - costo
        rasgos = torch.stack([costo / 10, sobra / 10, (sobra >= 0).float()], -1)
        q = self.para_carta(c).unsqueeze(1).expand(-1, 8, -1)
        s = self.carta(torch.cat([q, self.emb(mazo), rasgos], -1)).squeeze(-1)
        return s.masked_fill(~mascara, -1e9)

    def casillas(self, c, carta_id):
        return self.casilla(torch.cat([c, self.emb(carta_id)], 1))

    def momento(self, c):
        return self.cuando(c).squeeze(-1)
