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
| `api/` | Laravel 13, Sanctum, PostgreSQL Supabase, PHP 8.3+ | 8123 |
| `web/` | React 19, Vite 8, Tailwind 4, React Router 7 | 5173 |
| `worker/` | Cloudflare Worker (opsional), keep-alive Supabase | — |

Laravel adalah sumber data, otentikasi, dan pencatatan presensi. Presensi (roster, check-in,
statistik per divisi, ekspor CSV) ditangani langsung oleh API, tanpa server tambahan. Folder
`presensi/` (Go) masih tersimpan untuk pemakaian lokal opsional, tetapi produksi tidak
memerlukannya. Vite mem-proxy `/api` ke Laravel sehingga frontend tidak perlu konfigurasi CORS
saat pengembangan.

Produksi hanya memakai **dua layanan**: Vercel (frontend React + API Laravel) dan Supabase
(database + penyimpanan media). Tidak ada VPS, Render, atau layanan presensi terpisah.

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

Cara manual, dari dua terminal:

```powershell
# terminal 1 - API
cd api
C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8123

# terminal 2 - web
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

### Penyimpanan media

Unggahan (foto anggota, logo, kartu, font, video) disimpan ke **Supabase Storage** saat
`SUPABASE_SERVICE_KEY` diisi. Buat bucket lewat panel Superadmin atau biarkan API membuat bucket
`media` otomatis pada unggahan pertama. Service role key hanya disimpan sebagai environment
variable server; jangan pernah memasukkannya ke `web/`.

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

## Pendaftaran akun

Calon anggota membuka `/daftar` dan mengisi nama, surel, kelas, seksi bidang (opsional), serta
alasan bergabung. Pendaftaran masuk sebagai `pending`.

Superadmin membuka **Superadmin → Pendaftaran**, memilih peran, lalu **Setujui**. Sistem akan:

1. Membuat akun dengan kata sandi acak dan menyimpannya sebagai hash.
2. Menandai pendaftaran `approved` dan menautkannya ke akun.
3. Mengirim surel berisi surel, kata sandi, peran, dan tautan masuk.

Agar surel terkirim, isi environment SMTP di project API:

```
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_SCHEME=smtp
MAIL_USERNAME=alamat@gmail.com
MAIL_PASSWORD=app-password-16-karakter
MAIL_FROM_ADDRESS=alamat@gmail.com
MAIL_FROM_NAME="HMPP PPKn"
```

Gunakan **App Password** Gmail (bukan kata sandi akun biasa). Bila pengiriman gagal, akun tetap
dibuat dan kata sandi sementara ditampilkan sekali di panel agar bisa disampaikan langsung.

## Logo dan tema

- Setiap logo punya penggeser **transparansi** sendiri (`logo_opacity`, `logo_opacity_2`).
- Logo membesar ke depan saat kursor diarahkan (`scale`), tanpa geser ke samping.
- Header publik menampilkan dua logo bila opsi **Tampilkan dua logo** aktif. Footer, panel
  admin, panel superadmin, dan halaman masuk selalu menampilkan satu logo utama.

## Kinerja

- Respons GET publik memakai `Cache-Control` dengan `s-maxage=120`, sehingga Vercel Edge
  menyajikannya dari cache dan tidak selalu menanyakan database.
- Frontend menyimpan hasil GET selama 20 detik dan menggabungkan permintaan yang sama
  (dedupe), lalu menghapus cache setiap ada perubahan data.
- Overview dan pengaturan tetap memakai cache Laravel; pengguna yang sudah masuk melewati
  cache edge karena membawa header `Authorization`.

## Kata sandi

- **Semua peran** (superadmin, admin sekretariat, pengurus, dosen, anggota) dapat mengganti sandi
  sendiri di `/akun`: masukkan sandi lama, sandi baru minimal 8 karakter, lalu konfirmasi.
  Sesi lain otomatis dikeluarkan setelah perubahan.
- **Superadmin** membuka **Superadmin → Pengguna → Sandi** untuk mengatur ulang sandi siapa pun.
  Kolom status menampilkan kapan sandi terakhir diubah. Sandi lama **tidak bisa dilihat** karena
  disimpan sebagai hash; superadmin dapat menetapkan sandi baru atau membiarkannya kosong agar
  dibuat otomatis.
- Sandi baru dikirim ke surel pengguna (butuh konfigurasi SMTP). Bila pengiriman gagal, sandi
  sementara ditampilkan sekali di panel.

## Kinerja dan indeks

- Indeks database ditambahkan untuk kolom yang sering difilter/diurutkan: `members(is_active,
  sort_order)`, `events(is_public, starts_at)`, `posts(published_at)`, `programs(status,
  starts_on)`, `aspirations(status, updated_at)`, `attendances(member_id, checked_in_at)`, dan
  lainnya.
- Daftar pengguna hanya mengambil kolom yang ditampilkan, sehingga respons lebih ringan.
- Respons GET publik memakai cache edge Vercel (`s-maxage=120`), sedangkan frontend menyimpan
  hasil GET 20 detik dan menghapusnya setiap ada perubahan.
- Di Vercel, `DB_PERSISTENT=true` dapat diaktifkan agar koneksi SSL ke pooler dipakai ulang oleh
  instance yang sama. Pantau jumlah koneksi Supabase bila trafik naik.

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
4. Buka **Presensi**, pilih agenda, lalu **Aktifkan presensi**.
5. Catat kode anggota, misalnya `ARK-109`, lalu batalkan bila ingin mengulang. Unduh CSV untuk
   rekap.
6. Masuk sebagai anggota untuk melihat kode anggota, agenda mendatang, dan riwayat kehadiran.

Kode presensi juga tampil di kartu anggota pada dasbor. Presensi bersifat idempoten: kode yang
sudah tercatat ditolak sebagai duplikat, bukan dihitung dua kali.

## Struktur penting

```text
api/
  app/Http/Controllers/Api/        endpoint publik dan admin
  app/Http/Controllers/Api/Admin/  CRUD, aspirasi, presensi
  app/Support/SupabaseStorage.php  unggahan media ke Supabase Storage
  database/seeders/                seluruh isi demo
  routes/api.php                   daftar endpoint
presensi/                          layanan Go opsional untuk lokal (tidak dipakai produksi)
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

Layanan presensi ditangani Laravel sendiri: roster diambil dari tabel `members`, kehadiran
disimpan di tabel `attendances`, dan CSV dibuat saat diunduh. Tidak ada header `X-Service-Token`.

## Deploy ke Vercel + Supabase (tanpa server lain)

Gunakan repo yang benar: **`https://github.com/geminiraka/hmporganisasi`**, branch `main`.
Jangan memakai repo/fork lain agar perubahan terbaru ikut ter-deploy.

Arsitektur produksi:

```text
Browser → Vercel (web/, React)  →  Vercel (api/, Laravel)  →  Supabase (PostgreSQL, Storage)
```

Dua project Vercel dibuat dari repo yang sama:

| Project | Root Directory | Peran |
| --- | --- | --- |
| `hmpppkn-web` | `web` | Frontend React/Vite |
| `hmpppkn-api` | `api` | API Laravel sebagai PHP Function |

### 1. Deploy API Laravel (`hmpppkn-api`)

1. Vercel → **Add New Project** → import repo tadi.
2. Isi:
   - **Project Name:** `hmpppkn-api`
   - **Root Directory:** `api`
   - **Framework Preset:** `Other`
   - **Build/Install Command:** biarkan kosong
3. `api/vercel.json` sudah menyetel runtime `vercel-php@0.9.0`, entrypoint `api/index.php`,
   region `sin1`, dan variabel non-rahasia (`CACHE_STORE=array`, `SESSION_DRIVER=array`,
   `QUEUE_CONNECTION=sync`, `LOG_CHANNEL=stderr`). Composer dijalankan otomatis oleh runtime,
   jadi `vendor/` tidak perlu di-commit.
4. Tambahkan **Environment Variables** (Production dan Preview):
   ```
   APP_KEY=base64:...                # php artisan key:generate --show
   APP_URL=https://hmpppkn-api.vercel.app
   APP_TIMEZONE=Asia/Jakarta
   DB_CONNECTION=pgsql
   DB_HOST=aws-0-ap-southeast-2.pooler.supabase.com
   DB_PORT=5432
   DB_DATABASE=postgres
   DB_USERNAME=postgres.uevmgutbavvkfviitufd
   DB_PASSWORD=...
   DB_SSLMODE=require
   FRONTEND_URL=https://hmpppkn-web.vercel.app
   SEED_ACCOUNT_PASSWORD=...
   SUPABASE_URL=https://uevmgutbavvkfviitufd.supabase.co
   SUPABASE_SERVICE_KEY=...          # Project Settings → API → service_role
   SUPABASE_STORAGE_BUCKET=media
   ```
5. **Deploy**, lalu buka `https://hmpppkn-api.vercel.app/api/health`. Balasan yang benar:
   `{"status":"ok","database":"ok"}`.
6. Jika muncul error, buka **Deployments → Runtime Logs**. Penyebab umum: `APP_KEY` kosong,
   `DB_PASSWORD` salah, atau `SUPABASE_SERVICE_KEY` belum diisi.

Catatan Vercel: body request dibatasi sekitar 4,5 MB, jadi unggahan video besar akan ditolak.
Semua berkas disimpan ke Supabase Storage agar tidak hilang saat redeploy.

### 2. Deploy frontend (`hmpppkn-web`)

1. Vercel → **Add New Project** → import repo yang sama.
2. Isi:
   - **Project Name:** `hmpppkn-web`
   - **Root Directory:** `web`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`
3. `web/vercel.json` sudah mem-proxy `/api/*` ke
   `https://hmporganisasi.vercel.app/api/*`, jadi **tidak wajib** mengisi
   `VITE_API_BASE_URL`. Bila ingin memanggil API langsung (lintas domain), isi:
   ```
   VITE_API_BASE_URL=https://hmporganisasi.vercel.app
   ```
   Tanpa `/api` di belakangnya. Kosongkan saat pengembangan lokal.
   Jika domain project API berubah, perbarui `destination` di `web/vercel.json`.
4. Deploy. `web/vercel.json` menangani refresh langsung ke `/admin`, `/superadmin`, `/profil`,
   dan route lain sehingga tidak 404.
5. Setiap mengubah environment variable, lakukan **Redeploy**.

Jika alamat project berbeda, sesuaikan `FRONTEND_URL` di API dan `VITE_API_BASE_URL` di web,
lalu redeploy keduanya.

### 3. Menyiapkan database dan akun

Jalankan dari komputer (bukan dari Vercel), dengan `api/.env` menunjuk ke Supabase:

```powershell
cd api
C:\xampp\php\php.exe artisan migrate --force
C:\xampp\php\php.exe artisan db:seed --class=AccountSeeder --force
```

Alternatif tanpa CLI: jalankan `api/database/supabase_create_accounts.sql` di **SQL Editor**
Supabase setelah mengganti `GANTI-SANDI-INI!`.

### 4. Keep-alive Supabase

Supabase Free mempause proyek setelah sekitar 7 hari tanpa aktivitas. `api/vercel.json` sudah
memuat **Vercel Cron** harian (`0 3 * * *`) yang memanggil `/api/health`, sehingga database
menerima query `select 1` setiap hari. Di Hobby, jadwal cron dibatasi sekali sehari — cukup untuk
mencegah pause.

Folder `worker/` (Cloudflare) tetap tersedia sebagai alternatif bila ingin ping tiap 3 jam,
mengikuti [`worker/README.md`](worker/README.md).

### Troubleshooting

- **`STATIC_BUILD_NO_OUT_DIR: No Output Directory named "dist"`** → project API terdeteksi
  sebagai Vite. Di **Settings → Build & Development Settings**, set **Framework Preset: Other**,
  kosongkan **Build Command**, **Output Directory**, dan **Install Command**, lalu redeploy.
  Penyebab lama: `api/package.json` dan `api/vite.config.js` bawaan Laravel sudah dihapus.
  Untuk project web, pastikan **Root Directory** `web` dan **Output Directory** `dist`.
- **“Permintaan tidak dapat diproses (404)”** → API belum dideploy atau alamat proxy di
  `web/vercel.json` salah. Buka `https://hmporganisasi-one.vercel.app/api/health`.
- **`/api/health` 500** → periksa `APP_KEY`, `DB_*`, dan Runtime Logs di Vercel.
- **Login gagal 401** → akun ada di `public.users`, bukan Supabase Authentication. Cek
  `select email, role, left(password, 4) from public.users;` (`$2y$`).
- **Unggah media 503** → `SUPABASE_SERVICE_KEY` belum diisi di project API.
- **404 saat refresh `/admin`** → pastikan project web memakai `web/vercel.json` dan Root
  Directory `web`.

## Sebelum dipakai sungguhan

- Ganti `ORG_*`, alamat, surel, telepon, dan Instagram lewat panel superadmin (`/superadmin/pengaturan`).
  Nilai awal tetap dibaca dari `api/config/organisasi.php` atau `.env`; `web/src/content/site.js` hanya
  menjadi cadangan bila API belum bisa dihubungi.
- Atur zona waktu lewat `APP_TIMEZONE` (bawaan `Asia/Jakarta`) agar jadwal agenda tampil sesuai WIB.
- Ganti kata sandi akun awal; jangan pakai sandi contoh.
- Set `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_KEY` yang baru.
- Basis data sudah di Supabase PostgreSQL. Untuk pengembangan offline, SQLite masih bisa dipakai
  lewat `DB_CONNECTION=sqlite`.
- Jalankan `npm.cmd run build` untuk memeriksa build frontend sebelum push.
- Batasi panel admin dengan aturan peran yang sudah ada, tambahkan backup basis data, dan pantau
  Runtime Logs Vercel.
- Ganti data demo dengan data sekolah yang sebenarnya, termasuk anggota, divisi, program, agenda,
  kabar, dan aspirasi.
