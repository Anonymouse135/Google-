@echo off
rem Windows. Antes: instalar Python 3.12 y Git.
cd /d "%~dp0"
py -3.12 -m venv .venv || goto :error
.venv\Scripts\python -m pip install --upgrade pip || goto :error
.venv\Scripts\python -m pip install -r requirements.txt || goto :error
.venv\Scripts\clashroyalebuildabot install || goto :error
if not exist .env copy .env.ejemplo .env
echo.
echo Listo. Ahora rellena el archivo .env y ejecuta iniciar.bat
pause
exit /b 0
:error
echo Algo fallo. Copia el mensaje de arriba.
pause
exit /b 1
