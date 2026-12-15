<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Support\Presenter;
use App\Support\Slugger;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class EventController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Event::orderByDesc('starts_at')->get()
                ->map(fn (Event $event) => Presenter::event($event, true)),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);

        $event = Event::create(array_merge($payload, [
            'slug' => Slugger::unique(Event::class, $payload['title']),
            'attendance_code' => $this->freshCode(),
        ]));

        return response()->json([
            'message' => 'Agenda dibuat. Aktifkan presensi sebelum acara dimulai.',
            'data' => Presenter::event($event, true),
        ], 201);
    }

    public function update(Request $request, Event $event)
    {
        $payload = $this->validated($request);

        $event->update(array_merge($payload, [
            'slug' => Slugger::unique(Event::class, $payload['title'], $event->id),
        ]));

        return response()->json([
            'message' => 'Agenda diperbarui.',
            'data' => Presenter::event($event->refresh(), true),
        ]);
    }

    public function destroy(Event $event)
    {
        $event->delete();

        return response()->json(['message' => 'Agenda dihapus.']);
    }

    public function rotateCode(Event $event)
    {
        $event->update(['attendance_code' => $this->freshCode()]);

        return response()->json([
            'message' => 'Kode presensi diganti. Sinkronkan ulang roster.',
            'data' => Presenter::event($event, true),
        ]);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'location' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:1000'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after:starts_at'],
            'category' => ['required', Rule::in(['internal', 'publik', 'rapat', 'lomba'])],
            'is_public' => ['sometimes', 'boolean'],
        ]);
    }

    private function freshCode(): string
    {
        do {
            $code = 'ARK-'.strtoupper(Str::random(5));
        } while (Event::where('attendance_code', $code)->exists());

        return $code;
    }
}
