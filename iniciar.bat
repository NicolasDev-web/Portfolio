@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   Portfolio de Dados - Iniciando aplicacao
echo ============================================

if not exist "node_modules" (
    echo [1/2] Instalando dependencias...
    call npm install
    if errorlevel 1 (
        echo Falha ao instalar dependencias.
        pause
        exit /b 1
    )
) else (
    echo [1/2] Dependencias ja instaladas, pulando npm install.
)

echo [2/2] Iniciando servidor de desenvolvimento...
call npm run dev

pause
