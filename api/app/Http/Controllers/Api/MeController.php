<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Event;
use App\Support\Presenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class MeController extends Controller
{
    public function updatePassword(Request $request)
    {
        $payload = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'max:100', 'confirmed'],
        ]);

        $user = $request->user();

        if (! Hash::check($payload['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Kata sandi saat ini tidak cocok.',
                'errors' => ['current_password' => ['Kata sandi saat ini tidak cocok.']],
            ], 422);
        }

        if (Hash::check($payload['password'], $user->password)) {
            return response()->json([
                'message' => 'Kata sandi baru harus berbeda dari yang sekarang.',
                'errors' => ['password' => ['Kata sandi baru harus berbeda dari yang sekarang.']],
            ], 422);
        }

        $user->update([
            'password' => $payload['password'],
            'password_changed_at' => now(),
        ]);

        $currentTokenId = $user->currentAccessToken()?->id;

        if ($currentTokenId) {
            $user->tokens()->whereKeyNot($currentTokenId)->delete();
        }

        return response()->json([
            'message' => 'Kata sandi diperbarui. Sesi lain sudah dikeluarkan.',
            'data' => [
                'password_changed_at' => $user->password_changed_at?->toIso8601String(),
            ],
        ]);
    }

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
