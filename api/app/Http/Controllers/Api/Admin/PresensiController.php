<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Event;
use App\Models\Member;
use App\Services\PresensiClient;
use App\Support\Presenter;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class PresensiController extends Controller
{
    public function __construct(private readonly PresensiClient $presensi) {}

    public function activate(Event $event)
    {
        $result = $this->presensi->sync($event);

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['data']['message'] ?? 'Layanan presensi menolak sinkronisasi.',
            ], $result['status'] >= 500 ? 503 : 422);
        }

        return response()->json([
            'message' => 'Roster dikirim ke layanan presensi.',
            'data' => array_merge($result['data'], [
                'event_code' => $event->attendance_code,
                'event_title' => $event->title,
            ]),
        ]);
    }

    public function show(Event $event)
    {
        $result = $this->presensi->records($event);

        if ($result['ok']) {
            return response()->json(array_merge(['synced' => true], $result['data']));
        }

        if ($result['status'] === 404) {
            return response()->json([
                'synced' => false,
                'event_code' => $event->attendance_code,
                'title' => $event->title,
                'roster' => 0,
                'checked_in' => 0,
                'percent' => 0,
                'records' => [],
                'by_division' => [],
            ]);
        }

        return response()->json([
            'message' => $result['data']['message'] ?? 'Layanan presensi tidak tersedia.',
        ], 503);
    }

    public function checkin(Event $event, Request $request)
    {
        $payload = $request->validate([
            'member_code' => ['required', 'string', 'max:20'],
        ]);

        $result = $this->presensi->checkin($event, $payload['member_code']);

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['data']['message'] ?? 'Presensi gagal diproses.',
            ], $result['status'] >= 500 ? 503 : $result['status']);
        }

        $data = $result['data'];
        $member = Member::with('division')->find($data['member']['id'] ?? 0);

        if ($member && ! empty($data['checked_in_at'])) {
            Attendance::updateOrCreate(
                ['event_id' => $event->id, 'member_id' => $member->id],
                [
                    'status' => 'hadir',
                    'method' => 'kode',
                    'checked_in_at' => Carbon::parse($data['checked_in_at']),
                ],
            );
        }

        return response()->json([
            'message' => ($data['duplicate'] ?? false)
                ? 'Kode ini sudah tercatat hadir sebelumnya.'
                : 'Kehadiran tercatat.',
            'duplicate' => (bool) ($data['duplicate'] ?? false),
            'data' => array_merge($data, [
                'member' => $member ? Presenter::member($member) : $data['member'],
            ]),
        ]);
    }

    public function undo(Event $event, Member $member)
    {
        $result = $this->presensi->undo($event, $member->id);

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['data']['message'] ?? 'Catatan tidak bisa dibatalkan.',
            ], $result['status'] >= 500 ? 503 : 422);
        }

        Attendance::where('event_id', $event->id)->where('member_id', $member->id)->delete();

        return response()->json(['message' => 'Kehadiran dibatalkan.']);
    }

    public function export(Event $event)
    {
        $result = $this->presensi->export($event);

        if (! $result['ok']) {
            return response()->json([
                'message' => $result['data']['message'] ?? 'Ekspor gagal.',
            ], 503);
        }

        return response($result['body'], 200, [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="presensi-'.$event->attendance_code.'.csv"',
        ]);
    }
}
