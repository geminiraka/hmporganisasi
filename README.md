# Portal Kabinet Aksara

Portal organisasi sekolah untuk OSIS SMA Negeri 1 Wirakarya, periode 2026/2027. Situs publik
memuat profil, kepengurusan, seksi bidang, program kerja, agenda, kabar, dan kotak aspirasi.
Pengurus masuk ke dasbor anggota untuk melihat kode presensi dan riwayat kehadiran; admin
mengelola data lewat panel yang sama.

Isi dan nama organisasi di repositori ini adalah data demo. Semua angka, nama, program, dan
agenda berasal dari seeder, bukan data sekolah sungguhan.

## Tumpukan

| Bagian | Teknologi | Port |
| --- | --- | --- |
| `api/` | Laravel 13, Sanctum, SQLite, PHP 8.3+ | 8123 |
| `presensi/` | Go 1.24, standard library, JSON file | 8081 |
| `web/` | React 19, Vite 8, Tailwind 4, React Router 7 | 5173 |

Laravel adalah sumber data dan otentikasi. Go menangani roster presensi, pencatatan kehadiran,
statistik per divisi, dan ekspor CSV; Laravel mem-proxy permintaan presensi dan mencerminkan
kehadiran ke basis data agar dasbor anggota tetap konsisten. Vite mem-proxy `/api` ke Laravel
sehingga frontend tidak perlu konfigurasi CORS saat pengembangan.

## Menjalankan di Windows

Prasyarat: PHP 8.3+, Composer, Node.js 22+, dan Go 1.24+. Di mesin ini PHP berada di
`C:\xampp\php\php.exe` dan Composer di `C:\xampp\php\composer.phar`; gunakan `npm.cmd` jika
PowerShell memblokir `npm.ps1`.

Cara cepat:

```powershell
.\start.ps1
```

Skrip memeriksa port, menyalakan ketiga layanan, dan menunggu API siap. Buka
<http://localhost:5173>.

Cara manual, dari tiga terminal:

```powershell
# terminal 1 - API
cd api
C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8123

# terminal 2 - presensi
cd presensi
$env:PRESENSI_TOKEN = "aksara-dev-token"
go run .

# terminal 3 - web
cd web
npm.cmd run dev
```

### Pertama kali

Jika `api/.env` belum ada:

```powershell
cd api
Copy-Item .env.example .env
C:\xampp\php\php.exe artisan key:generate
C:\xampp\php\php.exe artisan migrate --seed
```

Seeder membuat basis data demo, 39 anggota, 8 divisi, 12 program, 7 agenda, 6 kabar, dan 6
aspirasi. Tanggal agenda dihitung relatif terhadap waktu seed, jadi jalankan
`php artisan migrate:fresh --seed` bila demo sudah lama dan agenda terlihat kosong.

Jika dependensi belum terpasang:

```powershell
cd api
C:\xampp\php\composer.phar install

cd ..\web
npm.cmd install

cd ..\presensi
go mod download
```

## Supabase

Proyek Supabase: <https://uevmgutbavvkfviitufd.supabase.co>. URL dan publishable key
sudah tersedia di `api/.env`, `api/.env.example`, `web/.env.example`, serta `web/.env.local`
(untuk pengembangan lokal). Publishable key aman dipakai di browser, tetapi **tidak bisa**
membuka PostgreSQL langsung atau melewati Row Level Security.

Langkah memindahkan basis data dari SQLite ke PostgreSQL Supabase:

1. Buka Dashboard Supabase → **Connect** dan salin host, port, nama basis data, serta kata sandi
   database (atau connection string **Session pooler** bila jaringan tidak mendukung IPv6).
2. Isi variabel berikut di `api/.env`, lalu jalankan `php artisan config:clear`:

   ```dotenv
   DB_CONNECTION=pgsql
   DB_HOST=db.uevmgutbavvkfviitufd.supabase.co
   DB_PORT=5432
   DB_DATABASE=postgres
   DB_USERNAME=postgres
   DB_PASSWORD=...
   DB_SSLMODE=require
   ```

3. Jalankan `php artisan migrate --seed` untuk membuat skema dan data demo di Supabase.
4. Bila memakai Data API atau Supabase Storage dari server, tambahkan **service role key** hanya di
   `.env` server (jangan pernah di `VITE_*` atau repositori).

Konfigurasi proyek tersedia lewat `config('supabase.url')` dan
`config('supabase.publishable_key')`. Situs saat ini masih memakai SQLite sampai kredensial
database Supabase diisi.

## Akun demo

Kata sandi keempatnya `aksara2026`.

| Peran | Surel | Akses |
| --- | --- | --- |
| Superadmin | `superadmin@kabinetaksara.sch.id` | Panel superadmin, tema situs, pengguna, seluruh CRUD |
| Admin | `admin@kabinetaksara.sch.id` | Panel admin, CRUD, aspirasi, presensi |
| Pengurus | `ketua@kabinetaksara.sch.id` | Dasbor anggota dan presensi |
| Anggota | `anggota@kabinetaksara.sch.id` | Dasbor anggota dan presensi |

## Panel superadmin

Masuk sebagai superadmin untuk membuka `/superadmin`. Panel ini mengatur warna, font, ikon logo,
identitas, konten beranda, dan bilah pengumuman. Selain itu tersedia CRUD pengguna, divisi, periode,
serta akses ke seluruh data organisasi (anggota, program, agenda, presensi, kabar, aspirasi).
Perubahan tema langsung diterapkan ke portal publik setelah disimpan.

## Alur yang bisa dicoba

1. Buka beranda, lalu telusuri profil, pengurus, divisi, program, agenda, dan kabar.
2. Kirim aspirasi dari `/aspirasi` tanpa login. Simpan nomor referensi yang muncul.
3. Masuk sebagai admin, buka **Aspirasi**, ubah status dan tulis jawaban. Aspirasi yang selesai
   muncul di daftar publik.
4. Buka **Presensi**, pilih agenda, lalu **Aktifkan presensi** untuk mengirim roster ke Go.
5. Catat kode anggota, misalnya `ARK-109`, lalu batalkan bila ingin mengulang. Unduh CSV untuk
   rekap.
6. Masuk sebagai anggota untuk melihat kode anggota, agenda mendatang, dan riwayat kehadiran.

Kode presensi juga tampil di kartu anggota pada dasbor. Presensi bersifat idempoten: kode yang
sudah tercatat ditolak sebagai duplikat, bukan dihitung dua kali.

## Struktur penting

```text
api/
  app/Http/Controllers/Api/        endpoint publik dan admin
  app/Http/Controllers/Api/Admin/  CRUD, aspirasi, proxy presensi
  app/Services/PresensiClient.php  klien HTTP ke layanan Go
  database/seeders/                seluruh isi demo
  routes/api.php                   daftar endpoint
presensi/
  main.go                          server presensi, token layanan, CSV
  main_test.go                     tes handler dan penyimpanan
web/
  src/pages/                       halaman publik, dasbor, admin
  src/components/                  header, footer, komponen UI
  src/admin/                       mesin CRUD generik
  src/index.css                    token desain dan komponen
start.ps1                          launcher tiga layanan
```

## Endpoint utama

Semua endpoint berada di bawah `/api`.

- Publik: `/overview`, `/members`, `/divisions`, `/divisions/{slug}`, `/programs`, `/events`,
  `/posts`, `/posts/{slug}`, `/aspirations` (POST), `/aspirations/answered`.
- Auth: `/auth/login`, `/auth/logout`, `/me`, `/me/presensi`.
- Admin: `/admin/overview`, `/admin/members`, `/admin/programs`, `/admin/events`, `/admin/posts`,
  `/admin/aspirations`, serta `/admin/events/{event}/presensi/*`.

Layanan Go memakai header `X-Service-Token` dan hanya dipanggil dari Laravel.

## Sebelum dipakai sungguhan

- Ganti `ORG_*`, alamat, surel, telepon, dan Instagram lewat panel superadmin (`/superadmin/pengaturan`).
  Nilai awal tetap dibaca dari `api/config/organisasi.php` atau `.env`; `web/src/content/site.js` hanya
  menjadi cadangan bila API belum bisa dihubungi.
- Atur zona waktu lewat `APP_TIMEZONE` (bawaan `Asia/Jakarta`) agar jadwal agenda tampil sesuai WIB.
- Ganti kata sandi akun demo dan `PRESENSI_TOKEN`; jangan pakai token contoh.
- Set `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_KEY` yang baru.
- Pindah dari SQLite ke MySQL/PostgreSQL bila trafik dan jumlah penulis bertambah.
- Jalankan `npm.cmd run build` lalu sajikan `web/dist` dari web server. Atur proxy `/api` ke
  Laravel dan pertahankan HTTPS.
- Batasi panel admin dengan aturan peran yang sudah ada, tambahkan backup basis data, dan pantau
  log Laravel serta layanan presensi.
- Ganti data demo dengan data sekolah yang sebenarnya, termasuk anggota, divisi, program, agenda,
  kabar, dan aspirasi.
