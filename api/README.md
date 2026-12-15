# API

Laravel 13 + Sanctum untuk Portal Kabinet Aksara. API publik dan admin, otentikasi berbasis
token, serta proxy ke layanan presensi Go.

```powershell
Copy-Item .env.example .env
C:\xampp\php\php.exe artisan key:generate
C:\xampp\php\php.exe artisan migrate --seed
C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8123
```

Daftar endpoint ada di `routes/api.php`; panduan lengkap dan akun demo ada di `../README.md`.
