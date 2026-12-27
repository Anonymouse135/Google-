@echo off
rem Deja esta ventana abierta: mientras siga, el bot responde en Discord.
cd /d "%~dp0"
:otra
.venv\Scripts\python -m bot.discord_bot
echo El bot se cerro. Reintento en 30 segundos (cierra la ventana para parar).
timeout /t 30
goto otra
