<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Division;
use App\Models\Member;
use App\Models\Period;
use App\Support\Presenter;
use App\Support\Slugger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class MemberController extends Controller
{
    public function index(Request $request)
    {
        $query = Member::with('division')->orderBy('sort_order');

        if ($request->filled('q')) {
            $term = '%'.$request->string('q')->trim().'%';
            $query->where(fn ($builder) => $builder
                ->where('name', 'like', $term)
                ->orWhere('position', 'like', $term)
                ->orWhere('code', 'like', $term));
        }

        if ($request->filled('division_id')) {
            $query->where('division_id', $request->integer('division_id'));
        }

        return response()->json([
            'data' => $query->get()->map(fn (Member $member) => Presenter::member($member)),
            'divisions' => Division::orderBy('sort_order')->get(['id', 'name', 'short_name']),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);
        $period = Period::where('is_active', true)->firstOrFail();

        $member = Member::create(array_merge($payload, [
            'period_id' => $period->id,
            'slug' => Slugger::unique(Member::class, $payload['name']),
            'code' => ($payload['code'] ?? '') ?: $this->nextCode(),
            'sort_order' => $payload['sort_order'] ?? ((Member::max('sort_order') ?? 0) + 1),
        ]));

        return response()->json([
            'message' => 'Anggota baru ditambahkan.',
            'data' => Presenter::member($member->load('division')),
        ], 201);
    }

    public function update(Request $request, Member $member)
    {
        $payload = $this->validated($request, $member);
        $previousPhoto = $member->photo_path;

        $member->update(array_merge($payload, [
            'slug' => Slugger::unique(Member::class, $payload['name'], $member->id),
            'code' => ($payload['code'] ?? null) ?: ($member->code ?: $this->nextCode()),
        ]));

        if ($previousPhoto && $previousPhoto !== $member->photo_path) {
            Storage::disk('public')->delete($previousPhoto);
        }

        return response()->json([
            'message' => 'Data anggota diperbarui.',
            'data' => Presenter::member($member->load('division')),
        ]);
    }

    public function destroy(Member $member)
    {
        if ($member->photo_path) {
            Storage::disk('public')->delete($member->photo_path);
        }

        $member->delete();

        return response()->json(['message' => 'Anggota dihapus dari kepengurusan.']);
    }

    private function nextCode(): string
    {
        $highest = Member::query()
            ->pluck('code')
            ->map(function (?string $code): int {
                return preg_match('/^ARK-(\d+)$/', (string) $code, $matches) ? (int) $matches[1] : 0;
            })
            ->max();

        $number = max(100, (int) $highest) + 1;

        do {
            $code = 'ARK-'.str_pad((string) $number, 3, '0', STR_PAD_LEFT);
            $number++;
        } while (Member::where('code', $code)->exists());

        return $code;
    }

    private function validated(Request $request, ?Member $member = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'division_id' => ['nullable', 'exists:divisions,id'],
            'class_name' => ['required', 'string', 'max:30'],
            'position' => ['required', 'string', 'max:60'],
            'tier' => ['required', Rule::in(['pembina', 'inti', 'koordinator', 'anggota'])],
            'code' => ['nullable', 'string', 'max:20', Rule::unique('members', 'code')->ignore($member?->id)],
            'nis' => ['nullable', 'string', 'max:30'],
            'bio' => ['nullable', 'string', 'max:500'],
            'instagram' => ['nullable', 'string', 'max:60'],
            'email' => ['nullable', 'email', 'max:100'],
            'photo_path' => ['nullable', 'string', 'max:255', 'regex:/^(members|logo|uploads)\//'],
            'photo_bg' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }
}
