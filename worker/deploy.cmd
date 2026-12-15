@echo off
setlocal
cd /d "%~dp0"

echo === 1/3 Memasang dependensi ===
call npm.cmd install
if errorlevel 1 goto :error

echo.
echo === 2/3 Login Cloudflare (browser akan terbuka) ===
echo Setujui akses untuk akun Cloudflare Anda.
call npx.cmd wrangler login
if errorlevel 1 goto :error

echo.
echo === 3/3 Deploy worker ===
call npm.cmd run deploy
if errorlevel 1 goto :error

echo.
echo Selesai. Buka URL workers.dev yang tampil di atas untuk mengecek status.
pause
exit /b 0

:error
echo.
echo Proses gagal. Periksa pesan di atas, lalu jalankan lagi.
pause
exit /b 1
