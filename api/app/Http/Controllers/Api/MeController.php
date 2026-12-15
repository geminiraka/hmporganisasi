<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Event;
use App\Support\Presenter;
use Illuminate\Http\Request;

class MeController extends Controller
{
    public function presensi(Request $request)
    {
        $user = $request->user();
        $member = $user->member;

        if (! $member) {
            return response()->json([
                'member' => null,
                'summary' => ['hadir' => 0, 'agenda' => 0],
                'history' => [],
                'upcoming' => Event::where('is_public', false)
                    ->where('starts_at', '>=', now()->startOfDay())
                    ->orderBy('starts_at')
                    ->limit(4)
                    ->get()
                    ->map(fn (Event $event) => Presenter::event($event)),
            ]);
        }

        $history = Attendance::with('event')
            ->where('member_id', $member->id)
            ->orderByDesc('checked_in_at')
            ->get()
            ->map(fn (Attendance $attendance) => [
                'id' => $attendance->id,
                'event' => $attendance->event ? Presenter::event($attendance->event) : null,
                'status' => $attendance->status,
                'checked_in_at' => $attendance->checked_in_at?->toIso8601String(),
            ]);

        $upcoming = Event::where('starts_at', '>=', now()->startOfDay())
            ->orderBy('starts_at')
            ->limit(5)
            ->get();

        $attendedEventIds = $history->pluck('event.id')->filter()->all();

        return response()->json([
            'member' => Presenter::member($member->load('division')),
            'summary' => [
                'hadir' => $history->count(),
                'agenda' => Event::where('starts_at', '<', now())->count(),
            ],
            'history' => $history,
            'upcoming' => $upcoming->map(fn (Event $event) => array_merge(
                Presenter::event($event, true),
                ['already_checked_in' => in_array($event->id, $attendedEventIds, true)],
            )),
        ]);
    }
}
