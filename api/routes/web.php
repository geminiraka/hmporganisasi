<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => config('app.name'),
    'status' => 'ok',
    'health' => url('/api/health'),
    'note' => 'API ini hanya melayani JSON. Antarmuka ada di project web Vercel.',
]));
