<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SiteFont extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'family',
        'file_path',
        'kind',
        'weight',
        'sort_order',
    ];

    protected $casts = [
        'sort_order' => 'integer',
    ];

    /**
     * Nilai yang disimpan di tema, mis. custom-4.
     */
    public static function optionValue(self $font): string
    {
        return 'custom-'.$font->id;
    }

    public function url(): string
    {
        return '/api/media/'.ltrim($this->file_path, '/');
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function publicList(): array
    {
        return static::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (self $font) => [
                'id' => $font->id,
                'value' => self::optionValue($font),
                'name' => $font->name,
                'family' => $font->family,
                'kind' => $font->kind,
                'weight' => $font->weight,
                'url' => $font->url(),
            ])
            ->values()
            ->all();
    }
}
