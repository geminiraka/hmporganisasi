# Cloudflare Worker — Supabase keep-alive

Worker kecil yang menjaga proyek Supabase Free tetap aktif. Supabase mempause proyek
setelah sekitar 7 hari tanpa aktivitas; satu request API setiap beberapa jam sudah
menghitung sebagai aktivitas. Worker ini berjalan lewat **Cron Trigger setiap 3 jam**
dan juga menyediakan URL untuk pengecekan manual.

## Apa yang dipanggil

Secara default worker memanggil dua endpoint Supabase memakai publishable key:

| Endpoint | Kegunaan |
| --- | --- |
| `GET /auth/v1/health` | Memastikan layanan auth hidup dan proyek menerima request |
| `GET /storage/v1/bucket` | Request terautentikasi ke Storage API (menyentuh layanan proyek) |

Opsional, bila secret key diisi:

| Variabel | Kegunaan |
| --- | --- |
| `SUPABASE_SECRET_KEY` | Menjalankan `GET /rest/v1/site_settings?select=id&limit=1` ke database |
| `APP_HEALTH_URL` | Memanggil health API Laravel (menjalankan `select 1` ke Supabase) |

Worker **tidak** menyimpan kata sandi database dan tidak memakai service role key kecuali
Anda sendiri yang mengisinya.

`SUPABASE_KEY` dan `SUPABASE_ANON_KEY` saling menjadi alias; isinya publishable key. Publishable
key **hanya bisa** untuk endpoint auth/storage di atas, **bukan** untuk `GET /rest/v1/...`
(PostgREST menolak dengan `401`). Query REST memerlukan secret key.

## Kalau memakai kode REST sederhana

Kode seperti ini **bisa dijalankan** Worker, tetapi akan melaporkan `ok: false`:

```js
const url = `${env.SUPABASE_URL}/rest/v1/site_content?select=id&limit=1`
```

Dua penyebabnya:

1. Tabel `site_content` tidak ada di proyek ini. Tabel pengaturan bernama `site_settings`.
2. `SUPABASE_ANON_KEY` berisi publishable key, sedangkan PostgREST memerlukan secret key.

Kalau tetap ingin query REST, gunakan secret key dari Dashboard → **Settings → API Keys** dan
simpan sebagai secret Worker:

```powershell
npx wrangler secret put SUPABASE_SECRET_KEY
```

Kode yang benar:

```js
const base = env.SUPABASE_URL.replace(/\/+$/, "")
const key = env.SUPABASE_SECRET_KEY
const response = await fetch(`${base}/rest/v1/site_settings?select=id&limit=1`, {
  headers: { apikey: key, Accept: "application/json" },
  cf: { cacheTtl: 0 },
})
```

Pastikan `wrangler.toml` tetap memiliki blok cron, karena handler `scheduled` tidak akan
dipanggil tanpa itu:

```toml
[triggers]
crons = ["0 */3 * * *"]
```

Worker bawaan repo ini sudah lebih aman: memakai endpoint yang benar-benar `200` dengan
publishable key, menangani error, dan mengembalikan status per pemeriksaan.

## Deploy

Prasyarat: akun Cloudflare (Worker Free sudah mendukung Cron Trigger) dan Node.js 22+.

**Cara termudah (Windows):** klik dua kali `worker/deploy.cmd`. Skrip akan memasang dependensi,
membuka browser untuk login Cloudflare, lalu men-deploy worker.

Cara manual:

```powershell
cd worker
npm.cmd install
npx wrangler login
npm.cmd run deploy
```

Publishable key sudah ada di `wrangler.toml` (`[vars]`) karena memang aman dipakai di klien.
Setelah deploy, Wrangler menampilkan URL seperti
`https://hmpppkn-supabase-keepalive.<subdomain>.workers.dev`.

Buka URL tersebut di browser: respons `200` berisi status tiap pemeriksaan. Cron otomatis
berjalan setiap 3 jam (`0 */3 * * *` UTC). Pantau lewat:

```powershell
npm.cmd run tail
```

### Deploy otomatis lewat GitHub Actions

Workflow `.github/workflows/deploy-worker.yml` men-deploy worker setiap ada perubahan di
`worker/`. Tambahkan dua repository secret di GitHub:

| Secret | Isi |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Token dengan izin **Workers Scripts: Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID Cloudflare (Dashboard → Workers & Pages) |

Workflow juga bisa dijalankan manual dari tab **Actions** → **Deploy Supabase keep-alive worker**
→ **Run workflow**.

## Variabel opsional

```powershell
# Query REST nyata ke database (butuh secret/service key dari Dashboard → Settings → API Keys)
npx wrangler secret put SUPABASE_SECRET_KEY

# Setelah API Laravel dideploy, arahkan worker ke endpoint health-nya
npx wrangler secret put APP_HEALTH_URL
# nilai: https://domain-api-anda/api/health
```

`APP_HEALTH_URL` adalah cara paling kuat karena Laravel menjalankan `select 1` ke database.

## Uji lokal

```powershell
cd worker
Copy-Item .dev.vars.example .dev.vars
npm.cmd test
npm.cmd run dev
# lalu buka http://127.0.0.1:8787 dan cek respons JSON
```

Cek cepat ke Supabase tanpa menjalankan Worker:

```powershell
$env:SUPABASE_URL="https://uevmgutbavvkfviitufd.supabase.co"
$env:SUPABASE_KEY="sb_publishable_-NSPbM0-F_v0XwO3eERZig_hLgGqFv-"
npm.cmd run check
```

Endpoint health Laravel tersedia di `/api/health` dan menjalankan `select 1` ke database. Setelah
API dideploy, isi `APP_HEALTH_URL` agar worker juga memicu query database setiap cron.

Untuk mencoba handler cron saat `wrangler dev`:

```powershell
npx wrangler dev --test-scheduled
# http://127.0.0.1:8787/__scheduled?cron=0+*/3+*+*+*
```

## Catatan

- Supabase dapat mengubah kebijakan pause; worker ini bukan jaminan resmi.
- Semua request hanya membaca; tidak ada data yang diubah.
- Bila proyek sudah terlanjur paused, worker tidak bisa membangunkan otomatis. Buka
  dashboard Supabase → **Restore project**, lalu worker akan menjaga siklus berikutnya.
- Cloudflare Worker Free memiliki kuota request harian; dengan 2–4 request per 3 jam,
  pemakaiannya sangat kecil.
