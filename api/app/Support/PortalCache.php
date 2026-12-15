<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

class PortalCache
{
    public const OVERVIEW = 'portal:overview';

    public const SETTINGS = 'portal:settings';

    public const SUPERADMIN_OVERVIEW = 'portal:superadmin-overview';

    public const ADMIN_OVERVIEW = 'portal:admin-overview';

    public static function forget(): void
    {
        Cache::forget(self::OVERVIEW);
        Cache::forget(self::SETTINGS);
        Cache::forget(self::SUPERADMIN_OVERVIEW);
        Cache::forget(self::ADMIN_OVERVIEW);
    }
}
