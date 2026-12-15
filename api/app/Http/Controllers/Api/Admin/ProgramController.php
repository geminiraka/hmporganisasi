<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Division;
use App\Models\Program;
use App\Support\Presenter;
use App\Support\Slugger;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProgramController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Program::with('division')->orderByDesc('starts_on')->get()
                ->map(fn (Program $program) => Presenter::program($program)),
            'divisions' => Division::orderBy('sort_order')->get(['id', 'name', 'short_name']),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);

        $program = Program::create(array_merge($payload, [
            'slug' => Slugger::unique(Program::class, $payload['title']),
        ]));

        return response()->json([
            'message' => 'Program kerja dibuat.',
            'data' => Presenter::program($program->load('division')),
        ], 201);
    }

    public function update(Request $request, Program $program)
    {
        $payload = $this->validated($request);

        $program->update(array_merge($payload, [
            'slug' => Slugger::unique(Program::class, $payload['title'], $program->id),
        ]));

        return response()->json([
            'message' => 'Program kerja diperbarui.',
            'data' => Presenter::program($program->load('division')),
        ]);
    }

    public function destroy(Program $program)
    {
        $program->delete();

        return response()->json(['message' => 'Program kerja dihapus.']);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'division_id' => ['nullable', 'exists:divisions,id'],
            'summary' => ['required', 'string', 'max:180'],
            'description' => ['required', 'string', 'max:2000'],
            'status' => ['required', Rule::in(['rencana', 'berjalan', 'selesai'])],
            'starts_on' => ['nullable', 'date'],
            'ends_on' => ['nullable', 'date', 'after_or_equal:starts_on'],
            'budget' => ['nullable', 'integer', 'min:0'],
            'progress' => ['nullable', 'integer', 'min:0', 'max:100'],
            'is_featured' => ['sometimes', 'boolean'],
        ]);
    }
}
