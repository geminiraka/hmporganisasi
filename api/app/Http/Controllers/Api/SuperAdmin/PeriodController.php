<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Period;
use App\Support\Slugger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PeriodController extends Controller
{
    public function index()
    {
        $periods = Period::withCount('members')->orderByDesc('starts_on')->get();

        return response()->json([
            'data' => $periods->map(fn (Period $period) => $this->present($period)),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);

        $period = DB::transaction(function () use ($payload) {
            if (! empty($payload['is_active'])) {
                Period::query()->update(['is_active' => false]);
            }

            return Period::create(array_merge($payload, [
                'slug' => Slugger::unique(Period::class, $payload['name']),
                'is_active' => ! empty($payload['is_active']),
            ]));
        });

        return response()->json([
            'message' => 'Periode baru ditambahkan.',
            'data' => $this->present($period->loadCount('members')),
        ], 201);
    }

    public function update(Request $request, Period $period)
    {
        $payload = $this->validated($request);

        if ($period->is_active && empty($payload['is_active'])) {
            return response()->json([
                'message' => 'Aktifkan periode lain sebelum menonaktifkan periode ini.',
            ], 422);
        }

        DB::transaction(function () use ($period, $payload) {
            if (! empty($payload['is_active'])) {
                Period::whereKeyNot($period->id)->update(['is_active' => false]);
            }

            $period->update(array_merge($payload, [
                'slug' => Slugger::unique(Period::class, $payload['name'], $period->id),
                'is_active' => ! empty($payload['is_active']),
            ]));
        });

        return response()->json([
            'message' => 'Periode diperbarui.',
            'data' => $this->present($period->refresh()->loadCount('members')),
        ]);
    }

    public function activate(Period $period)
    {
        DB::transaction(function () use ($period) {
            Period::whereKeyNot($period->id)->update(['is_active' => false]);
            $period->update(['is_active' => true]);
        });

        return response()->json([
            'message' => "Periode {$period->name} sekarang aktif.",
            'data' => $this->present($period->refresh()->loadCount('members')),
        ]);
    }

    public function destroy(Period $period)
    {
        if ($period->is_active) {
            return response()->json([
                'message' => 'Periode aktif tidak bisa dihapus. Aktifkan periode lain terlebih dahulu.',
            ], 422);
        }

        if ($period->members()->exists()) {
            return response()->json([
                'message' => 'Periode masih memiliki anggota. Pindahkan atau hapus anggotanya dulu.',
            ], 422);
        }

        $period->delete();

        return response()->json(['message' => 'Periode dihapus.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Period $period): array
    {
        return [
            'id' => $period->id,
            'name' => $period->name,
            'slug' => $period->slug,
            'starts_on' => $period->starts_on?->toDateString(),
            'ends_on' => $period->ends_on?->toDateString(),
            'is_active' => $period->is_active,
            'members_count' => $period->members_count,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:40'],
            'starts_on' => ['required', 'date'],
            'ends_on' => ['required', 'date', 'after_or_equal:starts_on'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }
}
