<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Period;
use App\Models\SiteSetting;
use App\Support\PortalCache;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class OverviewController extends Controller
{
    public function index()
    {
        $payload = Cache::remember(PortalCache::SUPERADMIN_OVERVIEW, now()->addMinute(), function (): array {
            $settings = SiteSetting::current();
            $activePeriod = Period::where('is_active', true)->first();

            $counts = DB::selectOne(
                "select
                    (select count(*) from users) as users,
                    (select count(*) from users where role = 'superadmin') as superadmins,
                    (select count(*) from users where role = 'admin') as admins,
                    (select count(*) from members) as members,
                    (select count(*) from divisions) as divisions,
                    (select count(*) from periods) as periods,
                    (select count(*) from programs) as programs,
                    (select count(*) from events) as events,
                    (select count(*) from posts) as posts,
                    (select count(*) from aspirations) as aspirations",
            );

            return [
                'counts' => [
                    'users' => (int) $counts->users,
                    'superadmins' => (int) $counts->superadmins,
                    'admins' => (int) $counts->admins,
                    'members' => (int) $counts->members,
                    'divisions' => (int) $counts->divisions,
                    'periods' => (int) $counts->periods,
                    'programs' => (int) $counts->programs,
                    'events' => (int) $counts->events,
                    'posts' => (int) $counts->posts,
                    'aspirations' => (int) $counts->aspirations,
                ],
                'settings' => [
                    'name' => $settings->org_name,
                    'period' => $settings->period,
                    'updated_at' => $settings->updated_at?->toIso8601String(),
                ],
                'active_period' => $activePeriod ? [
                    'id' => $activePeriod->id,
                    'name' => $activePeriod->name,
                    'starts_on' => $activePeriod->starts_on?->toDateString(),
                    'ends_on' => $activePeriod->ends_on?->toDateString(),
                ] : null,
            ];
        });

        return response()->json($payload);
    }
}
