@echo off
title Licenca Desenvolvedor
color 0B
echo.
echo  ==========================================
echo    Ativando modo desenvolvedor...
echo  ==========================================
echo.
cd /d "%~dp0backend"
node dev-licenca.js
pause
