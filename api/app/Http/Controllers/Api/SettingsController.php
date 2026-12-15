<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Support\PortalCache;
use Illuminate\Support\Facades\Cache;

class SettingsController extends Controller
{
    public function show()
    {
        $payload = Cache::remember(
            PortalCache::SETTINGS,
            now()->addHour(),
            fn (): array => SiteSetting::current()->publicPayload(),
        );

        return response()->json(['data' => $payload]);
    }
}
