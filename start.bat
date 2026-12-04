@echo off
setlocal
cd /d "%~dp0"
title Payal Birthday Site

echo ==========================================
echo    Payal Birthday Site
echo ==========================================
echo.

where bun >nul 2>nul
if not errorlevel 1 goto :usebun
where npm >nul 2>nul
if not errorlevel 1 goto :usenpm

echo  Bun ya Node.js install nahi hai.
echo.
echo    Bun  : https://bun.sh
echo    Node : https://nodejs.org
echo.
echo  Install karne ke baad ye file dobara chalao.
echo.
pause
exit /b 1

:usebun
if not exist "node_modules" (
  echo  Pehli baar dependencies install ho rahi hain...
  call bun install
  if errorlevel 1 goto :fail
)
echo  Server start ho raha hai... (band karne ke liye ye window band karo)
echo.
call bunx vite --host 127.0.0.1 --port 5173 --open
goto :done

:usenpm
if not exist "node_modules" (
  echo  Pehli baar dependencies install ho rahi hain...
  call npm install
  if errorlevel 1 goto :fail
)
echo  Server start ho raha hai... (band karne ke liye ye window band karo)
echo.
call npx vite --host 127.0.0.1 --port 5173 --open
goto :done

:fail
echo.
echo  Install fail ho gaya. Internet check karke dobara try karo.
echo.
pause
exit /b 1

:done
echo.
echo  Server band ho gaya.
pause
