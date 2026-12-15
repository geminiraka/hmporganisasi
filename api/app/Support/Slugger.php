<?php

namespace App\Support;

use Illuminate\Support\Str;

class Slugger
{
    /**
     * Buat slug unik untuk model Eloquent. Contoh: "rapat-koordinasi", "rapat-koordinasi-2".
     */
    public static function unique(string $modelClass, string $value, ?int $ignoreId = null): string
    {
        $base = Str::slug($value) ?: 'tanpa-judul';
        $slug = $base;
        $counter = 2;

        while (
            $modelClass::query()
                ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
                ->where('slug', $slug)
                ->exists()
        ) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }
}
