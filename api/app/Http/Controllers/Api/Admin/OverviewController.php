<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aspiration;
use App\Models\Event;
use App\Models\Program;
use App\Support\PortalCache;
use App\Support\Presenter;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class OverviewController extends Controller
{
    public function index()
    {
        $payload = Cache::remember(PortalCache::ADMIN_OVERVIEW, now()->addMinute(), function (): array {
            $now = now();

            $nextEvent = Event::where('starts_at', '>=', $now)->orderBy('starts_at')->first();

            $counts = DB::selectOne(
                "select
                    (select count(*) from members where is_active = true) as members,
                    (select count(*) from divisions) as divisions,
                    (select count(*) from programs) as programs,
                    (select count(*) from programs where status = 'berjalan') as programs_running,
                    (select count(*) from events where starts_at >= ?) as events_upcoming,
                    (select count(*) from posts) as posts,
                    (select count(*) from aspirations where status = 'baru') as aspirations_new,
                    (select count(*) from aspirations) as aspirations_total",
                [$now],
            );

            return [
                'counts' => [
                    'members' => (int) $counts->members,
                    'divisions' => (int) $counts->divisions,
                    'programs' => (int) $counts->programs,
                    'programs_running' => (int) $counts->programs_running,
                    'events_upcoming' => (int) $counts->events_upcoming,
                    'posts' => (int) $counts->posts,
                    'aspirations_new' => (int) $counts->aspirations_new,
                    'aspirations_total' => (int) $counts->aspirations_total,
                ],
                'next_event' => $nextEvent ? Presenter::event($nextEvent, true) : null,
                'recent_aspirations' => Aspiration::orderByDesc('created_at')
                    ->limit(4)
                    ->get()
                    ->map(fn (Aspiration $aspiration) => Presenter::aspiration($aspiration, true))
                    ->values()
                    ->all(),
                'running_programs' => Program::with('division')
                    ->where('status', '!=', 'selesai')
                    ->orderByDesc('progress')
                    ->limit(4)
                    ->get()
                    ->map(fn (Program $program) => Presenter::program($program))
                    ->values()
                    ->all(),
            ];
        });

        return response()->json($payload);
    }
}
