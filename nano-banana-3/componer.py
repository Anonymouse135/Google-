"""Monta un resultado de Nano Banana sobre la foto original y lo iguala a ella.

Del resultado solo se toma la zona editada; el resto queda con los píxeles originales.
Luego oscurece esa zona y le añade grano para que coincida con la foto.

Uso:
  python3 componer.py original.jpg resultado.jpg salida.jpg --desde 0.52 [--hasta 1.0]
      [--ganancia 0.65] [--rodilla 40] [--pendiente 0.45] [--ruido 2.3]

--desde/--hasta: franja vertical editada, como fracción de la altura (0 = arriba, 1 = abajo).
Además se incluye automáticamente lo que cambió justo por encima de la franja (cabezas, bordes).
--ganancia: brillo de la zona añadida (1 = sin cambio). --rodilla/--pendiente: comprime las luces altas.
--ruido: intensidad del grano (0 = sin grano).
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter

p = argparse.ArgumentParser()
p.add_argument("original"); p.add_argument("resultado"); p.add_argument("salida")
p.add_argument("--desde", type=float, required=True); p.add_argument("--hasta", type=float, default=1.0)
p.add_argument("--ganancia", type=float, default=0.65); p.add_argument("--rodilla", type=float, default=40)
p.add_argument("--pendiente", type=float, default=0.45); p.add_argument("--ruido", type=float, default=2.3)
a = p.parse_args()

O = Image.open(a.original).convert("RGB")
R = Image.open(a.resultado).convert("RGB").resize(O.size, Image.LANCZOS)
W, H = O.size
o, r = np.asarray(O, float), np.asarray(R, float)
f = max(1, round(H / 200))  # suavizado proporcional al tamaño

y = np.arange(H)[:, None]
y0, y1 = a.desde * H, a.hasta * H
band = (np.clip((y - y0) / (2 * f), 0, 1) * np.clip((y1 - y) / (2 * f) + (a.hasta >= 1) * 1e9, 0, 1)) * np.ones((1, W))
diff = np.abs(o - r).mean(2)
near = (diff > 14) & (y > y0 - 6 * f) & (y < y0 + 4 * f)
near = np.asarray(Image.fromarray((near * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * (f // 2) + 1 + 4))
                  .filter(ImageFilter.GaussianBlur(f)), float) / 255
mask = np.maximum(band, near)
mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(f / 2)), float) / 255

L = r.mean(2, keepdims=True) + 1e-3
Lg = L * a.ganancia
Lt = np.where(Lg < a.rodilla, Lg, a.rodilla + (Lg - a.rodilla) * a.pendiente)
rt = r * (Lt / L)
if a.ruido > 0:
    rng = np.random.default_rng(7)
    sig = a.ruido * np.sqrt(np.clip(Lt, 0, 120) / 90)
    rt = rt + rng.normal(0, 1, (H, W, 1)) * sig + rng.normal(0, 0.6, (H, W, 3)) * sig
out = o * (1 - mask[..., None]) + np.clip(rt, 0, 255) * mask[..., None]
Image.fromarray(out.round().astype(np.uint8)).save(a.salida, quality=92, subsampling=0)
print("Guardado:", a.salida, O.size)
