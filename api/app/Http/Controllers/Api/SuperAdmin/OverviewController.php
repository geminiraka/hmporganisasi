<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Aspiration;
use App\Models\Division;
use App\Models\Event;
use App\Models\Member;
use App\Models\Period;
use App\Models\Post;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\User;

class OverviewController extends Controller
{
    public function index()
    {
        $settings = SiteSetting::current();

        $activePeriod = Period::where('is_active', true)->first();

        return response()->json([
            'counts' => [
                'users' => User::count(),
                'superadmins' => User::where('role', 'superadmin')->count(),
                'admins' => User::where('role', 'admin')->count(),
                'members' => Member::count(),
                'divisions' => Division::count(),
                'periods' => Period::count(),
                'programs' => Program::count(),
                'events' => Event::count(),
                'posts' => Post::count(),
                'aspirations' => Aspiration::count(),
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
        ]);
    }
}
