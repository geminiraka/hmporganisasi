<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS)
    |--------------------------------------------------------------------------
    |
    | Frontend dapat dihosting terpisah (misalnya Vercel) dan memanggil API
    | dengan bearer token. Origin dibatasi lewat FRONTEND_URL bila diisi,
    | selain itu semua origin diizinkan untuk endpoint /api.
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => env('FRONTEND_URL') ? [env('FRONTEND_URL')] : ['*'],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,
];
