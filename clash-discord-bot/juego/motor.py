"""Enciende y apaga el bot que juega, en un hilo aparte para que Discord siga respondiendo."""
from __future__ import annotations

import threading

from juego.politica import PoliticaCerebro


def clase_bot():
    """El ``Bot`` del framework pulsa "jugar otra vez" al terminar aunque no deba buscar rivales. Aquí no."""
    from clashroyalebuildabot.bot.bot import Bot
    from clashroyalebuildabot.game import ScreenName

    class BotSinRepetir(Bot):
        def _click_screen(self, name, state=None):
            if name == ScreenName.END_OF_GAME and not self.auto_start:
                return
            super()._click_screen(name, state)

    return BotSinRepetir


class Motor:
    def __init__(self, mazo: list[str], serial: str, umbral: float = 0.38):
        self.mazo, self.serial, self.umbral = mazo, serial, umbral
        self.bot = None
        self.hilo: threading.Thread | None = None
        self.politica: PoliticaCerebro | None = None
        self.error: str | None = None

    @property
    def encendido(self) -> bool:
        return self.hilo is not None and self.hilo.is_alive()

    def encender(self, buscar_partidas: bool = False) -> None:
        """``buscar_partidas``: toca el botón Batalla solo (juega contra personas reales)."""
        if self.encendido:
            raise RuntimeError("ya está encendido")
        from clashroyalebuildabot.actions import actions_for_deck
        from clashroyalebuildabot.bot.policy import ScoringPolicy
        from clashroyalebuildabot.config import load_config

        config = load_config()
        config.adb.device_serial = self.serial
        config.bot.auto_start_game = buscar_partidas
        config.bot.load_deck = False
        config.bot.log_level = "INFO"
        acciones = actions_for_deck(self.mazo)
        self.politica = PoliticaCerebro(self.mazo, umbral=self.umbral, reglas=ScoringPolicy(acciones))
        self.bot = clase_bot()(acciones, config, policy=self.politica)
        self.error = None

        def correr():
            try:
                self.bot.run()
            except Exception as e:  # que Discord pueda contar qué pasó
                self.error = f"{type(e).__name__}: {e}"

        self.hilo = threading.Thread(target=correr, daemon=True)
        self.hilo.start()

    def apagar(self) -> None:
        if self.bot is not None:
            self.bot.stop()
        if self.hilo is not None:
            self.hilo.join(timeout=20)
        if not self.encendido:
            self.bot = None

    def ajustar(self, umbral: float) -> None:
        self.umbral = umbral
        if self.politica is not None:
            self.politica.umbral = umbral

    def resumen(self) -> str:
        if not self.encendido:
            return "Apagado." + (f" Último error: {self.error}" if self.error else "")
        obs = self.bot.observation
        pantalla = obs.state.screen if obs else "iniciando"
        extra = f", elixir {obs.state.elixir}" if obs and obs.state.cards else ""
        return f"Encendido. Pantalla: {pantalla}{extra}. Cartas jugadas: {self.politica.jugadas}."
