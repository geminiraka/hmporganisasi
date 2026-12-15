#requires -Version 5.1
<#
.SYNOPSIS
  Menyalakan API Laravel dan frontend Vite.
.DESCRIPTION
  Skrip ini memeriksa prasyarat, menyiapkan basis data demo bila memakai SQLite, lalu
  membuka satu jendela untuk tiap layanan. Tutup jendelanya untuk menghentikan.
.EXAMPLE
  .\start.ps1
.EXAMPLE
  .\start.ps1 -NoBrowser
#>
[CmdletBinding()]
param(
    [switch]$NoBrowser
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$api = Join-Path $root 'api'
$web = Join-Path $root 'web'

function Write-Step($message) {
    Write-Host "  $message" -ForegroundColor DarkGray
}

function Write-Ok($message) {
    Write-Host "  OK  $message" -ForegroundColor Green
}

function Test-Port($port) {
    return [bool](Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue)
}

function Wait-Endpoint($url, $seconds = 45) {
    $deadline = (Get-Date).AddSeconds($seconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 3
            if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500) { return $true }
        } catch {
            # layanan belum siap
        }
        Start-Sleep -Milliseconds 700
    }
    return $false
}

Write-Host ''
Write-Host 'Portal Kabinet Aksara' -ForegroundColor White
Write-Host '--------------------' -ForegroundColor DarkGray

# --- prasyarat -------------------------------------------------------------
$php = $null
if (Test-Path 'C:\xampp\php\php.exe') {
    $php = 'C:\xampp\php\php.exe'
} elseif (Get-Command php -ErrorAction SilentlyContinue) {
    $php = (Get-Command php).Source
}
if (-not $php) {
    throw 'PHP tidak ditemukan. Pasang PHP 8.3+ atau sesuaikan path di start.ps1.'
}

$npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue).Source
if (-not $npm) {
    throw 'npm.cmd tidak ditemukan. Pasang Node.js 22+ lalu buka terminal baru.'
}

Write-Ok "PHP   $php"
Write-Ok "npm   $npm"

# --- persiapan pertama kali ------------------------------------------------
if (-not (Test-Path (Join-Path $api '.env'))) {
    Write-Step 'Membuat api/.env dari contoh...'
    Copy-Item (Join-Path $api '.env.example') (Join-Path $api '.env')
    & $php (Join-Path $api 'artisan') key:generate --force | Out-Null
}

if (-not (Test-Path (Join-Path $api 'vendor'))) {
    Write-Step 'Memasang dependensi Composer...'
    if (Test-Path 'C:\xampp\php\composer.phar') {
        & $php 'C:\xampp\php\composer.phar' install --working-dir=$api --no-interaction
    } else {
        & composer install --working-dir=$api --no-interaction
    }
}

$database = Join-Path $api 'database\database.sqlite'
$usesSqlite = -not (Select-String -Path (Join-Path $api '.env') -Pattern '^DB_CONNECTION=pgsql' -Quiet)
if ($usesSqlite -and -not (Test-Path $database)) {
    Write-Step 'Membuat basis data demo...'
    New-Item -ItemType File -Path $database -Force | Out-Null
    & $php (Join-Path $api 'artisan') migrate --seed --force | Out-Null
}

if (-not (Test-Path (Join-Path $web 'node_modules'))) {
    Write-Step 'Memasang dependensi npm...'
    & $npm install --prefix $web
}

# --- layanan ---------------------------------------------------------------
$started = @()

if (Test-Port 8123) {
    Write-Step 'API Laravel sudah berjalan di port 8123, dilewati.'
} else {
    Write-Step 'Menyalakan API Laravel di http://127.0.0.1:8123 ...'
    $process = Start-Process -FilePath $php `
        -ArgumentList 'artisan', 'serve', '--host=127.0.0.1', '--port=8123' `
        -WorkingDirectory $api -PassThru
    $started += $process
}

if (Test-Port 5173) {
    Write-Step 'Frontend Vite sudah berjalan di port 5173, dilewati.'
} else {
    Write-Step 'Menyalakan frontend Vite di http://localhost:5173 ...'
    $process = Start-Process -FilePath $npm -ArgumentList 'run', 'dev' -WorkingDirectory $web -PassThru
    $started += $process
}

if ($started.Count -gt 0) {
    Write-Host ''
    Write-Step 'Menunggu layanan siap...'
    if (-not (Wait-Endpoint 'http://127.0.0.1:8123/api/health')) {
        Write-Warning 'API Laravel belum menjawab. Periksa jendela API untuk pesan galat.'
    }
}

Write-Host ''
Write-Host '  Buka  http://localhost:5173' -ForegroundColor Cyan
Write-Host '  API   http://127.0.0.1:8123/api/health' -ForegroundColor DarkGray
Write-Host ''
Write-Host '  Akun (kata sandi dari SEED_ACCOUNT_PASSWORD di api/.env):' -ForegroundColor DarkGray
Write-Host '    superadmin@hmpppkn.ac.id    panel superadmin' -ForegroundColor DarkGray
Write-Host '    sekretariat@hmpppkn.ac.id   panel admin' -ForegroundColor DarkGray
Write-Host '    ketua@hmpppkn.ac.id         dasbor pengurus' -ForegroundColor DarkGray
Write-Host '    dosen@hmpppkn.ac.id         dasbor dosen' -ForegroundColor DarkGray
Write-Host '    anggota@hmpppkn.ac.id       dasbor anggota' -ForegroundColor DarkGray
Write-Host ''
Write-Host '  Tutup jendela layanan untuk menghentikan.' -ForegroundColor DarkGray

if (-not $NoBrowser) {
    Start-Process 'http://localhost:5173'
}
