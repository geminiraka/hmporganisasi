<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    public function show(string $path)
    {
        $path = str_replace('\\', '/', $path);

        abort_if(str_contains($path, '..'), 404);

        $disk = Storage::disk('public');

        abort_unless($disk->exists($path), 404);

        $fontMimes = [
            'ttf' => 'font/ttf',
            'otf' => 'font/otf',
            'woff' => 'font/woff',
            'woff2' => 'font/woff2',
        ];
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        $contentType = $fontMimes[$extension] ?? ($disk->mimeType($path) ?: 'application/octet-stream');

        return response()->file($disk->path($path), [
            'Content-Type' => $contentType,
            'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'kind' => ['nullable', 'string', 'in:logo,member,general,card,video,hero'],
        ]);

        $kind = $data['kind'] ?? 'general';

        $request->validate([
            'file' => $kind === 'video'
                ? ['required', 'file', 'max:32768', 'mimes:mp4,webm,ogg,mov']
                : ['required', 'file', 'max:8192', 'mimes:jpg,jpeg,png,webp,svg'],
        ]);

        $folder = match ($kind) {
            'logo' => 'logo',
            'member' => 'members',
            'card' => 'cards',
            'video' => 'videos',
            'hero' => 'hero',
            default => 'uploads',
        };

        $file = $request->file('file');
        $base = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'berkas';
        $extension = strtolower($file->getClientOriginalExtension() ?: (string) $file->extension());
        $filename = $base.'-'.Str::lower(Str::random(8)).'.'.$extension;
        $path = $file->storeAs($folder, $filename, 'public');

        return response()->json([
            'message' => 'Berkas berhasil diunggah.',
            'data' => [
                'path' => $path,
                'url' => '/api/media/'.$path,
                'name' => $filename,
            ],
        ], 201);
    }

    public function destroy(Request $request)
    {
        $data = $request->validate([
            'path' => ['required', 'string', 'max:255'],
        ]);

        $path = ltrim($data['path'], '/');

        abort_if(str_contains($path, '..'), 422);
        abort_unless(
            collect(['logo/', 'members/', 'uploads/', 'cards/', 'videos/', 'hero/'])->contains(fn (string $prefix): bool => str_starts_with($path, $prefix)),
            422,
        );

        Storage::disk('public')->delete($path);

        return response()->json(['message' => 'Berkas dihapus.']);
    }
}
