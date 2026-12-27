"""El control desde Discord. Solo obedece a una persona en un servidor.

    python -m bot.discord_bot
"""
from __future__ import annotations

import asyncio
import io
import os
from pathlib import Path

import discord
import yaml
from discord import app_commands

from juego.adb import Adb
from juego.motor import Motor

RAIZ = Path(__file__).resolve().parents[1]


def leer_env(ruta: Path) -> None:
    if ruta.is_file():
        for linea in ruta.read_text(encoding="utf-8-sig").splitlines():
            clave, sep, valor = linea.partition("=")
            if sep and not clave.lstrip().startswith("#"):
                os.environ.setdefault(clave.strip(), valor.strip().strip('"'))


def crear(dueno: int, servidor: int, motor: Motor, adb: Adb) -> discord.Client:
    guild = discord.Object(id=servidor)

    class SoloYo(app_commands.CommandTree):
        async def interaction_check(self, i: discord.Interaction) -> bool:
            if i.user.id == dueno and i.guild_id == servidor:
                return True
            await i.response.send_message("Este bot es privado.", ephemeral=True)
            return False

    class Cliente(discord.Client):
        async def setup_hook(self):
            await arbol.sync(guild=guild)

    cliente = Cliente(intents=discord.Intents.default())
    arbol = SoloYo(cliente)
    candado = asyncio.Lock()

    def comando(nombre, descripcion):
        return arbol.command(name=nombre, description=descripcion, guild=guild)

    async def hacer(i: discord.Interaction, funcion, *args, foto: bool = False):
        """Corre algo lento sin bloquear Discord y responde con el resultado o el error."""
        await i.response.defer()
        try:
            async with candado:
                r = await asyncio.to_thread(funcion, *args)
                if foto:
                    png = await asyncio.to_thread(adb.captura)
                    await i.followup.send(r or "", file=discord.File(io.BytesIO(png), "pantalla.png"))
                else:
                    await i.followup.send(r or "Listo.")
        except Exception as e:
            await i.followup.send(f"Falló: {type(e).__name__}: {e}"[:1900])

    @comando("estado", "¿Qué está haciendo el bot?")
    async def estado(i: discord.Interaction):
        await i.response.send_message(motor.resumen())

    @comando("jugar", "Enciende el bot: juega la partida que tú empieces (no busca rivales)")
    async def jugar(i: discord.Interaction):
        def f():
            motor.encender(buscar_partidas=False)
            return "Encendido. Empieza una partida de **entrenamiento** (usa /captura y /tocar)."
        await hacer(i, f)

    @comando("batalla", "Busca partidas solo, contra personas reales (riesgo de baneo)")
    @app_commands.describe(confirmar="Escribe SI para aceptar el riesgo de que baneen la cuenta")
    async def batalla(i: discord.Interaction, confirmar: str):
        if confirmar.strip().upper() != "SI":
            await i.response.send_message("No encendí nada. Supercell prohíbe los bots; si aceptas, pon confirmar: SI")
            return

        def f():
            motor.encender(buscar_partidas=True)
            return "Encendido, buscando partida. Usa /parar para detenerlo."
        await hacer(i, f)

    @comando("parar", "Apaga el bot")
    async def parar(i: discord.Interaction):
        def f():
            motor.apagar()
            return motor.resumen()
        await hacer(i, f)

    @comando("captura", "Foto de la pantalla del juego")
    async def captura(i: discord.Interaction):
        await hacer(i, lambda: None, foto=True)

    @comando("tocar", "Toca la pantalla en los números de la cuadrícula (0-100)")
    async def tocar(i: discord.Interaction, x: app_commands.Range[float, 0, 100], y: app_commands.Range[float, 0, 100]):
        def f():
            adb.tocar(x, y)
            import time
            time.sleep(1.5)
            return f"Toqué ({x:g}, {y:g})."
        await hacer(i, f, foto=True)

    @comando("agresividad", "Del 1 (paciente) al 9 (muy agresivo); 5 es lo normal")
    async def agresividad(i: discord.Interaction, nivel: app_commands.Range[int, 1, 9]):
        motor.ajustar(round(0.30 * (1.25 ** (5 - nivel)), 3))
        await i.response.send_message(f"Agresividad {nivel}.")

    return cliente


def main():
    leer_env(RAIZ / ".env")
    faltan = [k for k in ("DISCORD_TOKEN", "DISCORD_DUENO_ID", "DISCORD_SERVIDOR_ID") if not os.environ.get(k)]
    if faltan:
        raise SystemExit(f"Faltan en el archivo .env: {', '.join(faltan)} (mira .env.ejemplo)")
    ajustes = yaml.safe_load((RAIZ / "ajustes.yaml").read_text(encoding="utf-8"))
    serial = ajustes["dispositivo"]
    motor = Motor(ajustes["mazo"], serial)
    cliente = crear(int(os.environ["DISCORD_DUENO_ID"]), int(os.environ["DISCORD_SERVIDOR_ID"]), motor, Adb(serial))
    try:
        cliente.run(os.environ["DISCORD_TOKEN"])
    finally:
        motor.apagar()


if __name__ == "__main__":
    main()
