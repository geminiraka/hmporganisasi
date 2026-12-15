<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;

class SettingsController extends Controller
{
    public function show()
    {
        return response()->json([
            'data' => SiteSetting::current()->publicPayload(),
        ]);
    }
}
