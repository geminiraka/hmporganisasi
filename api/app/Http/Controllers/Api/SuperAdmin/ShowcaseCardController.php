<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\ShowcaseCard;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ShowcaseCardController extends Controller
{
    public function index()
    {
        $cards = ShowcaseCard::orderBy('sort_order')->orderBy('id')->get();

        return response()->json([
            'data' => $cards->map(fn (ShowcaseCard $card) => $this->present($card)),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);

        $payload['sort_order'] ??= (int) ShowcaseCard::max('sort_order') + 1;
        $payload['is_active'] ??= true;

        $card = ShowcaseCard::create($payload);

        return response()->json([
            'message' => 'Kartu sorotan ditambahkan.',
            'data' => $this->present($card),
        ], 201);
    }

    public function update(Request $request, ShowcaseCard $showcaseCard)
    {
        $payload = $this->validated($request);
        $previousImage = $showcaseCard->image_path;

        $showcaseCard->update($payload);

        $this->deleteReplacedImage($previousImage, $showcaseCard->image_path);

        return response()->json([
            'message' => 'Kartu sorotan diperbarui.',
            'data' => $this->present($showcaseCard->refresh()),
        ]);
    }

    public function destroy(ShowcaseCard $showcaseCard)
    {
        $path = ltrim((string) $showcaseCard->image_path, '/');

        if ($path !== '' && str_starts_with($path, 'cards/') && ! str_contains($path, '..')) {
            Storage::disk('public')->delete($path);
        }

        $showcaseCard->delete();

        return response()->json(['message' => 'Kartu sorotan dihapus.']);
    }

    private function deleteReplacedImage(?string $previous, ?string $current): void
    {
        $previous = ltrim((string) $previous, '/');

        if ($previous === '' || $previous === ltrim((string) $current, '/')) {
            return;
        }

        if (str_starts_with($previous, 'cards/') && ! str_contains($previous, '..')) {
            Storage::disk('public')->delete($previous);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function present(ShowcaseCard $card): array
    {
        return [
            'id' => $card->id,
            'title' => $card->title,
            'subtitle' => $card->subtitle,
            'description' => $card->description,
            'image_path' => $card->image_path,
            'image_url' => $card->image_path ? '/api/media/'.ltrim($card->image_path, '/') : null,
            'link_url' => $card->link_url,
            'sort_order' => $card->sort_order,
            'is_active' => $card->is_active,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:80'],
            'subtitle' => ['nullable', 'string', 'max:80'],
            'description' => ['nullable', 'string', 'max:400'],
            'image_path' => ['nullable', 'string', 'max:255'],
            'link_url' => ['nullable', 'string', 'max:500', 'regex:/^(https?:\/\/|\/)/'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }
}
