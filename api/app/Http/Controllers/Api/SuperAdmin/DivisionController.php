<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Division;
use App\Support\Slugger;
use Illuminate\Http\Request;

class DivisionController extends Controller
{
    public function index()
    {
        $divisions = Division::withCount(['members', 'programs'])->orderBy('sort_order')->get();

        return response()->json([
            'data' => $divisions->map(fn (Division $division) => $this->present($division)),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);

        $division = Division::create(array_merge($payload, [
            'slug' => Slugger::unique(Division::class, $payload['name']),
        ]));

        return response()->json([
            'message' => 'Divisi baru ditambahkan.',
            'data' => $this->present($division),
        ], 201);
    }

    public function update(Request $request, Division $division)
    {
        $payload = $this->validated($request, $division);

        $division->update(array_merge($payload, [
            'slug' => Slugger::unique(Division::class, $payload['name'], $division->id),
        ]));

        return response()->json([
            'message' => 'Divisi diperbarui.',
            'data' => $this->present($division->refresh()),
        ]);
    }

    public function destroy(Division $division)
    {
        $division->delete();

        return response()->json(['message' => 'Divisi dihapus. Anggota dan program yang terkait dibebaskan.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Division $division): array
    {
        return [
            'id' => $division->id,
            'name' => $division->name,
            'short_name' => $division->short_name,
            'slug' => $division->slug,
            'description' => $division->description,
            'focus' => $division->focus,
            'sort_order' => $division->sort_order,
            'members_count' => $division->members_count,
            'programs_count' => $division->programs_count,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Division $division = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'short_name' => ['required', 'string', 'max:40'],
            'description' => ['required', 'string', 'max:500'],
            'focus' => ['required', 'string', 'max:120'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);
    }
}
