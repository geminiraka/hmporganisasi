<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aspiration;
use App\Models\Division;
use App\Models\Event;
use App\Models\Member;
use App\Models\Post;
use App\Models\Program;
use App\Support\Presenter;

class OverviewController extends Controller
{
    public function index()
    {
        $nextEvent = Event::where('starts_at', '>=', now())->orderBy('starts_at')->first();

        return response()->json([
            'counts' => [
                'members' => Member::where('is_active', true)->count(),
                'divisions' => Division::count(),
                'programs' => Program::count(),
                'programs_running' => Program::where('status', 'berjalan')->count(),
                'events_upcoming' => Event::where('starts_at', '>=', now())->count(),
                'posts' => Post::count(),
                'aspirations_new' => Aspiration::where('status', 'baru')->count(),
                'aspirations_total' => Aspiration::count(),
            ],
            'next_event' => $nextEvent ? Presenter::event($nextEvent, true) : null,
            'recent_aspirations' => Aspiration::orderByDesc('created_at')
                ->limit(4)
                ->get()
                ->map(fn (Aspiration $aspiration) => Presenter::aspiration($aspiration, true)),
            'running_programs' => Program::with('division')
                ->where('status', '!=', 'selesai')
                ->orderByDesc('progress')
                ->limit(4)
                ->get()
                ->map(fn (Program $program) => Presenter::program($program)),
        ]);
    }
}
