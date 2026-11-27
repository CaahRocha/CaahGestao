@echo off
title Sistema Distribuidoras
color 0A
echo.
echo  ==========================================
echo    Sistema Distribuidoras - Iniciando...
echo  ==========================================
echo.

cd /d "%~dp0backend"

:: Verificar se a licença está ativa antes de abrir o navegador
node -e "try{const db=require('./src/models/db');const c=db.prepare(\"SELECT valor FROM configuracoes WHERE chave='licenca_expira'\").get();if(c&&new Date(c.valor+'T23:59:59')>new Date()){process.exit(0)}else{process.exit(2)}}catch(e){process.exit(0)}" 2>nul
if %errorlevel% == 2 (
  color 0C
  echo.
  echo  ==========================================
  echo  ^^!  LICENCA EXPIRADA^^!
  echo     Execute RENOVAR.bat para reativar.
  echo     Contato: ^(11^) 98507-9997
  echo  ==========================================
  echo.
) else (
  :: Licença OK - abrir navegador após 3 segundos
  start "" cmd /c "timeout /t 3 /nobreak > nul && start http://localhost:3001"
)

npm start
pause
