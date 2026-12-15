<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aspiration;
use App\Support\Presenter;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AspirationController extends Controller
{
    public function index(Request $request)
    {
        $query = Aspiration::orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        return response()->json([
            'data' => $query->get()->map(fn (Aspiration $aspiration) => Presenter::aspiration($aspiration, true)),
            'counts' => [
                'baru' => Aspiration::where('status', 'baru')->count(),
                'diproses' => Aspiration::where('status', 'diproses')->count(),
                'selesai' => Aspiration::where('status', 'selesai')->count(),
            ],
        ]);
    }

    public function update(Request $request, Aspiration $aspiration)
    {
        $payload = $request->validate([
            'status' => ['required', Rule::in(['baru', 'diproses', 'selesai'])],
            'response' => ['nullable', 'string', 'max:1200'],
        ]);

        if ($payload['status'] === 'selesai' && blank($payload['response'] ?? null)) {
            return response()->json([
                'message' => 'Aspirasi yang ditandai selesai harus punya jawaban.',
                'errors' => ['response' => ['Tuliskan jawaban sebelum menandai selesai.']],
            ], 422);
        }

        $aspiration->update($payload);

        return response()->json([
            'message' => 'Aspirasi diperbarui.',
            'data' => Presenter::aspiration($aspiration->refresh(), true),
        ]);
    }

    public function destroy(Aspiration $aspiration)
    {
        $aspiration->delete();

        return response()->json(['message' => 'Aspirasi dihapus.']);
    }
}
