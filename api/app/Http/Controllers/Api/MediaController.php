<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\SupabaseStorage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class MediaController extends Controller
{
    public function show(string $path)
    {
        $path = str_replace('\\', '/', $path);

        abort_if(str_contains($path, '..'), 404);

        $disk = Storage::disk('public');

        if ($disk->exists($path)) {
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

        if (SupabaseStorage::enabled()) {
            return redirect()->away(SupabaseStorage::url($path));
        }

        abort(404);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'kind' => ['nullable', 'string', 'in:logo,member,general,card,video,hero'],
        ]);

        $kind = $data['kind'] ?? 'general';
        $maxImage = env('VERCEL') ? 3500 : 8192;
        $maxVideo = env('VERCEL') ? 4000 : 32768;

        $request->validate([
            'file' => $kind === 'video'
                ? ['required', 'file', 'max:'.$maxVideo, 'mimes:mp4,webm,ogg,mov']
                : ['required', 'file', 'max:'.$maxImage, 'mimes:jpg,jpeg,png,webp,svg'],
        ]);

        if (env('VERCEL') && ! SupabaseStorage::enabled()) {
            return response()->json([
                'message' => 'SUPABASE_SERVICE_KEY belum diatur di Vercel, unggahan tidak bisa disimpan permanen.',
            ], 503);
        }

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

        if (SupabaseStorage::enabled()) {
            try {
                $path = SupabaseStorage::put($file, $folder, $filename);
            } catch (RuntimeException $exception) {
                return response()->json(['message' => $exception->getMessage()], 422);
            }
        } else {
            $path = $file->storeAs($folder, $filename, 'public');
        }

        return response()->json([
            'message' => 'Berkas berhasil diunggah.',
            'data' => [
                'path' => $path,
                'url' => SupabaseStorage::enabled()
                    ? SupabaseStorage::url($path)
                    : '/api/media/'.$path,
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
            collect(['logo/', 'members/', 'uploads/', 'cards/', 'videos/', 'hero/', 'fonts/'])->contains(fn (string $prefix): bool => str_starts_with($path, $prefix)),
            422,
        );

        Storage::disk('public')->delete($path);
        SupabaseStorage::delete($path);

        return response()->json(['message' => 'Berkas dihapus.']);
    }
}
