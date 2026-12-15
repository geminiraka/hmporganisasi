<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Support\Presenter;
use App\Support\Slugger;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Post::orderByDesc('published_at')->get()
                ->map(fn (Post $post) => Presenter::post($post)),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);

        $post = Post::create(array_merge($payload, [
            'slug' => Slugger::unique(Post::class, $payload['title']),
        ]));

        return response()->json([
            'message' => 'Kabar dipublikasikan.',
            'data' => Presenter::post($post),
        ], 201);
    }

    public function update(Request $request, Post $post)
    {
        $payload = $this->validated($request);

        $post->update(array_merge($payload, [
            'slug' => Slugger::unique(Post::class, $payload['title'], $post->id),
        ]));

        return response()->json([
            'message' => 'Kabar diperbarui.',
            'data' => Presenter::post($post),
        ]);
    }

    public function destroy(Post $post)
    {
        $post->delete();

        return response()->json(['message' => 'Kabar dihapus.']);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:140'],
            'category' => ['required', 'string', 'max:40'],
            'excerpt' => ['required', 'string', 'max:240'],
            'body' => ['required', 'string', 'max:8000'],
            'author' => ['required', 'string', 'max:80'],
            'published_at' => ['required', 'date'],
            'is_featured' => ['sometimes', 'boolean'],
        ]);
    }
}
