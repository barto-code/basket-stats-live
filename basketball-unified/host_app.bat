@echo off
TITLE Basket Stats Live - Servidor Local
echo ======================================================
echo          BASKET STATS LIVE - HOSTING HELPER
echo ======================================================
echo.

:: Get Local IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP: =%

echo Tu direccion IP local es: %IP%
echo.
echo ------------------------------------------------------
echo PASOS PARA TU TABLET:
echo ------------------------------------------------------
echo 1. Asegurate que la tablet y este PC esten en la misma Wi-Fi.
echo 2. Abre el navegador en la tablet y escribe:
echo    http://%IP%:8000/index4.html
echo.
echo 3. Una vez abierto, busca "Instalar aplicacion" o 
echo    "Agregar a pantalla de inicio" en el menu del navegador.
echo ------------------------------------------------------
echo.

echo Iniciando servidor en el puerto 8000...
echo (Presiona Ctrl+C para detener el servidor)
echo.

:: Try Python if available, otherwise suggest fallback
python -m http.server 8000
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] No se encontro Python. 
    echo Intenta abrir el folder en VS Code y usar "Live Server"
    echo o instala Python desde python.org
    pause
)
