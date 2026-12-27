"""Ver y tocar la pantalla del celular o emulador aunque el bot no esté jugando."""
from __future__ import annotations

import io
import os
import shutil
import subprocess


class Adb:
    def __init__(self, serial: str, ruta: str | None = None):
        self.serial = serial
        self.ruta = ruta or _adb_del_framework()   # el mismo adb que usa el motor, para que no se pisen

    def _serial_real(self) -> str:
        """Igual que el motor: si el serial de ajustes.yaml no está, usa el primer dispositivo conectado."""
        r = subprocess.run([self.ruta, "devices"], capture_output=True, text=True, timeout=20)
        vivos = [p[0] for p in (l.split() for l in r.stdout.splitlines()[1:]) if len(p) == 2 and p[1] == "device"]
        return self.serial if self.serial in vivos or not vivos else vivos[0]

    def _correr(self, *args: str, timeout: float = 20) -> bytes:
        r = subprocess.run([self.ruta, "-s", self._serial_real(), *args], capture_output=True, timeout=timeout)
        if r.returncode != 0:
            raise RuntimeError(r.stderr.decode(errors="replace").strip() or "adb falló")
        return r.stdout

    def captura(self, cuadricula: bool = True) -> bytes:
        """PNG de la pantalla, con líneas cada 10 % para saber dónde tocar."""
        png = self._correr("exec-out", "screencap", "-p")
        if not cuadricula:
            return png
        from PIL import Image, ImageDraw

        img = Image.open(io.BytesIO(png)).convert("RGB")
        img.thumbnail((720, 1600))
        d = ImageDraw.Draw(img)
        for i in range(1, 10):
            x, y = img.width * i // 10, img.height * i // 10
            d.line([(x, 0), (x, img.height)], fill=(255, 0, 255), width=1)
            d.line([(0, y), (img.width, y)], fill=(255, 0, 255), width=1)
            d.text((x + 2, 2), str(i * 10), fill=(255, 255, 0))
            d.text((2, y + 2), str(i * 10), fill=(255, 255, 0))
        salida = io.BytesIO()
        img.save(salida, "PNG")
        return salida.getvalue()

    def tamano(self) -> tuple[int, int]:
        texto = self._correr("shell", "wm", "size").decode()
        ancho, alto = texto.strip().splitlines()[-1].split(":")[1].strip().split("x")
        return int(ancho), int(alto)

    def tocar(self, x_pct: float, y_pct: float) -> None:
        """Toca en porcentajes de la pantalla (0-100), los de la cuadrícula."""
        if not (0 <= x_pct <= 100 and 0 <= y_pct <= 100):
            raise ValueError("x e y van de 0 a 100")
        ancho, alto = self.tamano()
        self._correr("shell", "input", "tap", str(round(ancho * x_pct / 100)), str(round(alto * y_pct / 100)))


def _adb_del_framework() -> str:
    try:
        from clashroyalebuildabot.constants.paths import ADB_PATH
        if os.path.isfile(ADB_PATH):
            return ADB_PATH
    except ImportError:
        pass
    return shutil.which("adb") or "adb"
