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
| `worker/` | Cloudflare Worker, cron keep-alive Supabase | — |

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
# isi SEED_ACCOUNT_PASSWORD di .env untuk kata sandi akun awal
C:\xampp\php\php.exe artisan migrate --seed
```

Seeder membuat basis data demo, 39 anggota, 8 divisi, 12 program, 7 agenda, 6 kabar, dan 6
aspirasi, serta lima akun awal (superadmin, sekretariat, ketua, dosen, anggota). Tanggal agenda
dihitung relatif terhadap waktu seed, jadi jalankan `php artisan migrate:fresh --seed` bila demo
sudah lama dan agenda terlihat kosong.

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

Situs memakai PostgreSQL Supabase: <https://uevmgutbavvkfviitufd.supabase.co>. Skema Laravel dan
data demo sudah dimigrasikan, dan seluruh tabel `public` memakai Row Level Security sehingga
publishable key tidak dapat membaca data lewat Data API.

- Connection memakai **Session pooler** region `ap-southeast-2`:
  `aws-0-ap-southeast-2.pooler.supabase.com:5432`, user `postgres.uevmgutbavvkfviitufd`.
- Kredensial database hanya ada di `api/.env` (tidak di-commit). Contoh variabel ada di
  `api/.env.example`.
- Publishable key untuk klien tersedia di `api/.env.example`, `web/.env.example`, dan
  `web/.env.local`; kunci ini **tidak bisa** membuka PostgreSQL langsung.
- `config('supabase.url')` dan `config('supabase.publishable_key')` tersedia untuk integrasi
  berikutnya (Storage/Data API). Untuk akses server dengan hak tinggi, gunakan service role key
  hanya di `.env` server.

### Kinerja dan cache

Query ke region Sydney dari jaringan lokal memakan sekitar 0,8 detik per query, sehingga:

- `/api/overview` dan `/api/settings` di-cache di file selama 1 jam dan otomatis dibersihkan saat
  data atau pengaturan berubah. Permintaan pertama setelah perubahan membangun ulang cache
  (sekitar 10-13 detik); permintaan berikutnya sekitar 40-100 ms.
- Sesi dan cache memakai driver `file` (bukan database) agar tidak menambah query per request.
  Untuk beberapa server API, ganti ke Redis/`database` dengan cache bersama.
- Setiap request terautentikasi tetap memeriksa token dan pengguna (sekitar 4 detik). Untuk
  produksi, jalankan API di region yang sama dengan Supabase (Sydney) agar latensi turun drastis.

### Keep-alive dengan Cloudflare Worker

Supabase Free mempause proyek setelah sekitar 7 hari tanpa aktivitas. Folder `worker/` berisi
Cloudflare Worker yang berjalan lewat **Cron Trigger setiap 3 jam** dan memanggil endpoint
Supabase (`/auth/v1/health` dan `/storage/v1/bucket`), sehingga proyek tetap menerima request.
Worker juga menyediakan URL untuk pengecekan manual dan dapat diarahkan ke `/api/health` Laravel
yang menjalankan `select 1` ke database.

Panduan deploy ada di [`worker/README.md`](worker/README.md). Di Windows, klik dua kali
`worker/deploy.cmd` untuk memasang dependensi, login Cloudflare, dan men-deploy sekaligus.
Ringkasan manualnya:

```powershell
cd worker
npm.cmd install
npx wrangler login
npm.cmd run deploy
```

### Memindahkan database lain

1. Buka Dashboard Supabase → **Connect**, salin connection string **Session pooler**.
2. Isi `DB_*` di `api/.env` (atau `.env` produksi), lalu `php artisan config:clear`.
3. Jalankan `php artisan migrate --seed`. Migrasi terakhir mengaktifkan RLS untuk semua tabel
   `public`; aktifkan RLS juga bila menambah tabel baru.
4. Untuk pengembangan offline, `DB_CONNECTION=sqlite` masih bisa dipakai dengan
   `api/database/database.sqlite`.

## Akun awal

Akun dibuat oleh `AccountSeeder`. Kata sandi diambil dari `SEED_ACCOUNT_PASSWORD` di `api/.env`
(tidak di-commit); ganti setelah login pertama lewat **Superadmin → Pengguna**.

Alternatif langsung dari Supabase: buka **SQL Editor**, jalankan
`api/database/supabase_create_accounts.sql`, dan ganti `GANTI-SANDI-INI!` pada blok `params`
sebelum menekan **Run**. SQL memakai `pgcrypto` dan mengubah prefix hash menjadi `$2y$`
agar cocok dengan `Hash::check` Laravel. Aman dijalankan berulang (`on conflict`).

| Peran | Surel | Akses |
| --- | --- | --- |
| Superadmin | `superadmin@hmpppkn.ac.id` | Panel superadmin, tema situs, pengguna, seluruh CRUD |
| Admin sekretariat | `sekretariat@hmpppkn.ac.id` | Panel admin, CRUD, aspirasi, presensi |
| Ketua | `ketua@hmpppkn.ac.id` | Dasbor pengurus dan presensi |
| Dosen pembina | `dosen@hmpppkn.ac.id` | Dasbor dosen dan presensi |
| Anggota | `anggota@hmpppkn.ac.id` | Dasbor anggota dan presensi |

### Troubleshooting login

- **Authentication → Users di Supabase kosong?** Itu normal. Aplikasi memakai login
  Laravel/Sanctum; akun tersimpan di **Table Editor → public → users**, bukan `auth.users`.
- **“Permintaan tidak dapat diproses”** berarti frontend tidak bisa menghubungi API Laravel.
  Buka `https://alamat-api/api/health`. Jika 404 atau tidak bisa dibuka, API belum dideploy.
  Set `VITE_API_BASE_URL` di Vercel (tanpa `/api`), lalu redeploy.
- Cek akun:
  ```sql
  select email, role, left(password, 4) as hash_prefix from public.users;
  ```
  `hash_prefix` harus `$2y$`.
- Jika SQL dijalankan dengan `GANTI-SANDI-INI!` tanpa menggantinya, kata sandi akun menjadi
  frasa itu. Jalankan ulang SQL dengan kata sandi yang diinginkan atau gunakan `AccountSeeder`.
- Login memakai `POST /api/auth/login` pada Laravel, bukan Supabase Authentication.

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
worker/
  src/index.js                     cron & endpoint keep-alive Supabase
  wrangler.toml                    jadwal cron dan variabel non-rahasia
start.ps1                          launcher tiga layanan
```

## Endpoint utama

Semua endpoint berada di bawah `/api`.

- Publik: `/overview`, `/members`, `/divisions`, `/divisions/{slug}`, `/programs`, `/events`,
  `/posts`, `/posts/{slug}`, `/aspirations` (POST), `/aspirations/answered`, `/health`.
- Auth: `/auth/login`, `/auth/logout`, `/me`, `/me/presensi`.
- Admin: `/admin/overview`, `/admin/members`, `/admin/programs`, `/admin/events`, `/admin/posts`,
  `/admin/aspirations`, serta `/admin/events/{event}/presensi/*`.

Layanan Go memakai header `X-Service-Token` dan hanya dipanggil dari Laravel.

## Deploy frontend ke Vercel

Gunakan repo yang benar: **`https://github.com/geminiraka/hmporganisasi`**, branch `main`.
Jangan memakai repo/fork lain agar perubahan terbaru ikut ter-deploy.

1. Vercel → **Add New Project** → import repo di atas.
2. Isi:
   - **Root Directory:** `web`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
3. Tambahkan environment variable:
   ```
   VITE_API_BASE_URL=https://alamat-api-laravel-anda
   ```
   Tanpa `/api` di belakangnya. Kosongkan saat pengembangan lokal.
4. Deploy. File `web/vercel.json` sudah menangani refresh langsung ke `/admin`,
   `/superadmin`, `/profil`, dan route lain sehingga tidak lagi 404.
5. Setiap mengubah environment variable, lakukan **Redeploy**.

Vercel hanya menjalankan frontend React. Login dan data akan menampilkan
“Permintaan tidak dapat diproses” selama API Laravel belum online atau
`VITE_API_BASE_URL` belum benar.

### Deploy API Laravel

Vercel tidak bisa menjalankan Laravel/PHP. Deploy folder `api/` ke host PHP 8.3+,
misalnya Render, Railway, Fly.io, atau VPS. Dockerfile sudah tersedia di
`api/Dockerfile`.

Contoh Render:

1. **New Web Service** → repo yang sama → **Root Directory** `api` →
   **Runtime Docker**.
2. Isi environment:
   ```
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=base64:...            # hasil: php artisan key:generate --show
   APP_URL=https://alamat-api-anda
   APP_TIMEZONE=Asia/Jakarta
   DB_CONNECTION=pgsql
   DB_HOST=aws-0-ap-southeast-2.pooler.supabase.com
   DB_PORT=5432
   DB_DATABASE=postgres
   DB_USERNAME=postgres.uevmgutbavvkfviitufd
   DB_PASSWORD=...
   DB_SSLMODE=require
   SESSION_DRIVER=file
   CACHE_STORE=file
   QUEUE_CONNECTION=sync
   SEED_ACCOUNT_PASSWORD=...
   FRONTEND_URL=https://alamat-vercel-anda
   ```
3. Deploy, lalu buka `https://alamat-api-anda/api/health`. Harus muncul
   `{"status":"ok","database":"ok"}`.
4. Salin alamat API ke `VITE_API_BASE_URL` di Vercel, lalu redeploy.

Blueprint Render juga tersedia di `render.yaml` (root repo). Saat membuat Blueprint,
isi `APP_KEY`, `DB_PASSWORD`, `SEED_ACCOUNT_PASSWORD`, dan `APP_URL` ketika diminta.
Migrations berjalan otomatis dari Dockerfile.

Jika Vercel masih menampilkan 404 atau akun lama, periksa **Project → Settings → Git**.
Pastikan repo yang terhubung adalah `geminiraka/hmporganisasi` branch `main`,
Root Directory `web`. Hapus lalu impor ulang proyek bila masih memakai repo/fork lain.

Catatan: container Render memiliki penyimpanan sementara, jadi file upload
(foto/logo/video) hilang saat redeploy. Untuk produksi, pindahkan media ke
Supabase Storage. Layanan presensi Go juga perlu host terpisah dan diisi ke
`PRESENSI_URL`.

## Sebelum dipakai sungguhan

- Ganti `ORG_*`, alamat, surel, telepon, dan Instagram lewat panel superadmin (`/superadmin/pengaturan`).
  Nilai awal tetap dibaca dari `api/config/organisasi.php` atau `.env`; `web/src/content/site.js` hanya
  menjadi cadangan bila API belum bisa dihubungi.
- Atur zona waktu lewat `APP_TIMEZONE` (bawaan `Asia/Jakarta`) agar jadwal agenda tampil sesuai WIB.
- Ganti kata sandi akun awal dan `PRESENSI_TOKEN`; jangan pakai token contoh.
- Set `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_KEY` yang baru.
- Pindah dari SQLite ke MySQL/PostgreSQL bila trafik dan jumlah penulis bertambah.
- Jalankan `npm.cmd run build` lalu sajikan `web/dist` dari web server. Atur proxy `/api` ke
  Laravel dan pertahankan HTTPS.
- Batasi panel admin dengan aturan peran yang sudah ada, tambahkan backup basis data, dan pantau
  log Laravel serta layanan presensi.
- Ganti data demo dengan data sekolah yang sebenarnya, termasuk anggota, divisi, program, agenda,
  kabar, dan aspirasi.
