<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Proyek Supabase
    |--------------------------------------------------------------------------
    |
    | URL dan publishable key proyek Supabase. Publishable key aman dipakai di
    | klien, tetapi tidak dapat membuka koneksi PostgreSQL langsung. Untuk
    | memindahkan basis data, isi kredensial DB_* dari Dashboard → Connect.
    |
    */
    'url' => env('SUPABASE_URL', ''),
    'publishable_key' => env('SUPABASE_PUBLISHABLE_KEY', ''),
    'service_key' => env('SUPABASE_SERVICE_KEY', ''),
    'storage_bucket' => env('SUPABASE_STORAGE_BUCKET', 'media'),
];
