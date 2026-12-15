<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Event;
use App\Models\Member;
use App\Support\Presenter;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class PresensiController extends Controller
{
    public function activate(Event $event)
    {
        $event->update(['presensi_active' => true]);

        $roster = Member::where('is_active', true)->count();

        return response()->json([
            'message' => 'Roster presensi diaktifkan.',
            'data' => [
                'roster' => $roster,
                'event_code' => $event->attendance_code,
                'event_title' => $event->title,
            ],
        ]);
    }

    public function show(Event $event)
    {
        if (! $event->presensi_active) {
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

        $members = Member::with('division')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        $attendances = Attendance::with('member.division')
            ->where('event_id', $event->id)
            ->get();

        $roster = $members->count();
        $checkedIn = $attendances->count();

        $records = $attendances
            ->map(fn (Attendance $attendance) => [
                'member_id' => $attendance->member_id,
                'name' => $attendance->member?->name,
                'position' => $attendance->member?->position,
                'division' => $attendance->member?->division?->name ?: 'Pengurus inti',
                'code' => $attendance->member?->code,
                'checked_in_at' => $attendance->checked_in_at?->toIso8601String(),
                'status' => $attendance->status,
            ])
            ->filter(fn (array $record) => $record['name'] !== null)
            ->values();

        $byDivision = $members
            ->groupBy(fn (Member $member) => $member->division?->name ?: 'Pengurus inti')
            ->map(function ($group, string $division) use ($attendances): array {
                $memberIds = $group->pluck('id');

                return [
                    'division' => $division,
                    'total' => $memberIds->count(),
                    'checked_in' => $attendances->whereIn('member_id', $memberIds)->count(),
                ];
            })
            ->values();

        return response()->json([
            'synced' => true,
            'event_code' => $event->attendance_code,
            'title' => $event->title,
            'roster' => $roster,
            'checked_in' => $checkedIn,
            'percent' => $roster > 0 ? (int) round(($checkedIn / $roster) * 100) : 0,
            'records' => $records,
            'by_division' => $byDivision,
        ]);
    }

    public function checkin(Event $event, Request $request)
    {
        $payload = $request->validate([
            'member_code' => ['required', 'string', 'max:20'],
        ]);

        if (! $event->presensi_active) {
            return response()->json([
                'message' => 'Aktifkan presensi terlebih dahulu.',
            ], 422);
        }

        $member = Member::with('division')
            ->where('is_active', true)
            ->whereRaw('lower(code) = ?', [strtolower(trim($payload['member_code']))])
            ->first();

        if (! $member) {
            return response()->json([
                'message' => 'Kode anggota tidak ditemukan di roster.',
            ], 422);
        }

        $existing = Attendance::where('event_id', $event->id)
            ->where('member_id', $member->id)
            ->first();

        if ($existing) {
            return response()->json([
                'message' => 'Kode ini sudah tercatat hadir sebelumnya.',
                'duplicate' => true,
                'data' => [
                    'member' => Presenter::member($member),
                    'checked_in_at' => $existing->checked_in_at?->toIso8601String(),
                ],
            ]);
        }

        $attendance = Attendance::create([
            'event_id' => $event->id,
            'member_id' => $member->id,
            'status' => 'hadir',
            'method' => 'kode',
            'checked_in_at' => now(),
        ]);

        return response()->json([
            'message' => 'Kehadiran tercatat.',
            'duplicate' => false,
            'data' => [
                'member' => Presenter::member($member),
                'checked_in_at' => $attendance->checked_in_at?->toIso8601String(),
            ],
        ]);
    }

    public function undo(Event $event, Member $member)
    {
        Attendance::where('event_id', $event->id)->where('member_id', $member->id)->delete();

        return response()->json(['message' => 'Kehadiran dibatalkan.']);
    }

    public function export(Event $event)
    {
        $rows = Attendance::with('member.division')
            ->where('event_id', $event->id)
            ->orderBy('checked_in_at')
            ->get();

        $stream = fopen('php://temp', 'r+');
        fputcsv($stream, ['Kode', 'Nama', 'Divisi', 'Jabatan', 'Status', 'Waktu']);

        foreach ($rows as $attendance) {
            fputcsv($stream, [
                $attendance->member?->code,
                $attendance->member?->name,
                $attendance->member?->division?->name ?: 'Pengurus inti',
                $attendance->member?->position,
                $attendance->status,
                $attendance->checked_in_at ? Carbon::parse($attendance->checked_in_at)->toDateTimeString() : '',
            ]);
        }

        rewind($stream);
        $csv = stream_get_contents($stream);
        fclose($stream);

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="presensi-'.$event->attendance_code.'.csv"',
        ]);
    }
}
