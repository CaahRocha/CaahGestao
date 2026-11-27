@echo off
title Corrigir Licenca
color 0A
echo.
echo  Corrigindo licenca...
echo.
cd /d "%~dp0backend"
node corrigir-licenca.js
echo.
pause
