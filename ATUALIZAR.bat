@echo off
title Atualizando Sistema Distribuidoras
color 0A
echo.
echo  ==========================================
echo    Atualizando o Sistema Distribuidoras
echo  ==========================================
echo.

:: === PASSO 1: Backend ===
echo  [1/3] Instalando dependencias do backend...
echo.
cd /d "%~dp0backend"
call npm install
if %errorlevel% neq 0 (
  color 0C
  echo.
  echo  ERRO no passo 1 - Dependencias do backend.
  echo  Verifique a conexao com internet e tente novamente.
  goto FIM
)
echo.
echo  OK - Backend atualizado!
echo.

:: === PASSO 2: Frontend ===
echo  [2/3] Instalando dependencias do frontend...
echo.
cd /d "%~dp0frontend"
call npm install
if %errorlevel% neq 0 (
  color 0C
  echo.
  echo  ERRO no passo 2 - Dependencias do frontend.
  goto FIM
)
echo.
echo  OK - Frontend atualizado!
echo.

:: === PASSO 3: Build ===
echo  [3/3] Gerando build do frontend...
echo.
call npm run build
if %errorlevel% neq 0 (
  color 0C
  echo.
  echo  ERRO no passo 3 - Build do frontend.
  goto FIM
)

:: === SUCESSO ===
color 0A
echo.
echo  ==========================================
echo    Sistema atualizado com sucesso!
echo    Execute INICIAR.bat para rodar.
echo  ==========================================

:FIM
echo.
pause
