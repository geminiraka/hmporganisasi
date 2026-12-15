<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class SupabaseStorage
{
    private static bool $bucketChecked = false;

    public static function enabled(): bool
    {
        return filled(config('supabase.url')) && filled(config('supabase.service_key'));
    }

    public static function bucket(): string
    {
        return (string) config('supabase.storage_bucket', 'media');
    }

    public static function put(UploadedFile $file, string $folder, string $filename): string
    {
        if (! self::enabled()) {
            throw new RuntimeException('SUPABASE_SERVICE_KEY belum diatur.');
        }

        self::ensureBucket();

        $path = trim($folder.'/'.$filename, '/');
        $url = self::baseUrl().'/storage/v1/object/'.self::bucket().'/'.$path;
        $contents = file_get_contents($file->getRealPath());

        $response = Http::withToken((string) config('supabase.service_key'))
            ->withHeaders(['x-upsert' => 'true'])
            ->attach('file', $contents, $filename)
            ->post($url);

        if (! $response->successful()) {
            throw new RuntimeException('Gagal mengunggah ke Supabase Storage: '.$response->body());
        }

        return $path;
    }

    public static function delete(string $path): void
    {
        if (! self::enabled()) {
            return;
        }

        $path = ltrim($path, '/');

        Http::withToken((string) config('supabase.service_key'))
            ->delete(self::baseUrl().'/storage/v1/object/'.self::bucket().'/'.$path);
    }

    public static function url(string $path): string
    {
        return self::baseUrl().'/storage/v1/object/public/'.self::bucket().'/'.ltrim($path, '/');
    }

    private static function ensureBucket(): void
    {
        if (self::$bucketChecked) {
            return;
        }

        Http::withToken((string) config('supabase.service_key'))
            ->post(self::baseUrl().'/storage/v1/bucket', [
                'id' => self::bucket(),
                'name' => self::bucket(),
                'public' => true,
            ]);

        self::$bucketChecked = true;
    }

    private static function baseUrl(): string
    {
        return rtrim((string) config('supabase.url'), '/');
    }
}
