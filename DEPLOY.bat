@echo off
title HSK Master - Deploy to Netlify
color 0A
cls

echo.
echo  ================================================
echo   汉  HSK Master - Auto Deploy Tool
echo  ================================================
echo.

:: Check if netlify CLI is installed
where netlify >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Chua co Netlify CLI. Dang cai dat...
    npm install -g netlify-cli
    if %errorlevel% neq 0 (
        echo.
        echo [!] Khong the cai npm. Hay dung phuong an thu cong:
        echo     1. Vao: https://netlify.com/drop
        echo     2. Keo thi muc D:\CHINA vao trang do
        echo     3. Lay link va su dung!
        pause
        exit /b 1
    )
)

echo [OK] Netlify CLI san sang!
echo.
echo [>>] Bat dau deploy len Netlify...
echo      (Lan dau se can dang nhap - trinh duyet se mo tu dong)
echo.

netlify deploy --dir . --prod

echo.
echo  ================================================
echo   DEPLOY THANH CONG!
echo   Link cua ban o phia tren (https://....netlify.app)
echo  ================================================
echo.
pause
