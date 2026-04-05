@echo off
title HSK Master - Local Server
color 0B
cls

echo.
echo  ================================================
echo   汉  HSK Master - Chay Local (Offline)
echo  ================================================
echo.

:: Try Python first (usually pre-installed on Windows)
where python >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Dung Python de chay server...
    echo.
    echo [>>] Mo trinh duyet: http://localhost:8080
    echo      Nhan Ctrl+C de dung server
    echo.
    start "" "http://localhost:8080"
    python -m http.server 8080
    goto :end
)

:: Try Python3
where python3 >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Dung Python3...
    start "" "http://localhost:8080"
    python3 -m http.server 8080
    goto :end
)

:: Try Node/npx
where npx >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Dung Node.js http-server...
    start "" "http://localhost:8080"
    npx -y http-server . -p 8080 -o
    goto :end
)

:: Fallback: just open the file directly
echo [!] Khong tim thay Python hay Node.
echo [>>] Mo truc tiep file HTML...
start "" "%~dp0index.html"

:end
pause
