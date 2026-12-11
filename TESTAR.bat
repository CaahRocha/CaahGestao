@echo off
title Testes Automatizados - Caah Gestao
color 0B
echo.
echo  ==========================================
echo    Caah Gestao - Testes Automatizados
echo  ==========================================
echo.
echo  ATENCAO: O sistema precisa estar rodando!
echo  Execute o INICIAR.bat em outra janela antes.
echo.
pause

cd /d "%~dp0testes"

echo  Instalando Playwright (primeira vez)...
call npm install
call npx playwright install chromium

echo.
echo  Rodando testes...
echo.
call npx playwright test

echo.
echo  Abrindo relatorio...
call npx playwright show-report
pause
