<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $fillable = [
        'org_name',
        'org_short',
        'school',
        'period',
        'tagline',
        'address',
        'email',
        'instagram',
        'phone',
        'founded',
        'theme',
        'content',
    ];

    protected function casts(): array
    {
        return [
            'founded' => 'integer',
            'theme' => 'array',
            'content' => 'array',
        ];
    }

    public static function current(): self
    {
        return static::query()->firstOrCreate([], static::defaults());
    }

    /**
     * @return array<string, mixed>
     */
    public static function defaults(): array
    {
        return [
            'org_name' => config('organisasi.name', 'Kabinet Aksara'),
            'org_short' => config('organisasi.short_name', 'Aksara'),
            'school' => config('organisasi.school', 'SMA Negeri 1 Wirakarya'),
            'period' => config('organisasi.period', '2026/2027'),
            'tagline' => config('organisasi.tagline', 'Bergerak terukur, berdampak nyata.'),
            'address' => config('organisasi.address', 'Jl. Raya Wirakarya No. 18, Kabupaten Bandung'),
            'email' => config('organisasi.email', 'halo@kabinetaksara.sch.id'),
            'instagram' => config('organisasi.instagram', '@kabinetaksara'),
            'phone' => config('organisasi.phone', '0812-3456-7890'),
            'founded' => config('organisasi.founded', 1987),
            'theme' => self::themeDefaults(),
            'content' => self::contentDefaults(),
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function themeDefaults(): array
    {
        return [
            'forest' => '#43128f',
            'mint' => '#c9b6f2',
            'signal' => '#ff7a00',
            'paper' => '#f5f1fb',
            'ink' => '#1c1035',
            'night' => '#170a3b',
            'display_font' => 'manrope',
            'body_font' => 'manrope',
            'logo_icon' => 'letter',
            'logo_letter' => 'A',
            'logo_image' => '',
            'logo_image_2' => '',
            'logo_dual' => false,
            'logo_opacity' => 100,
            'logo_opacity_2' => 100,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function contentDefaults(): array
    {
        return [
            'hero_eyebrow' => 'Periode {period} · Aktif & terbuka',
            'hero_title' => 'Bergerak terukur,',
            'hero_accent' => 'berdampak nyata.',
            'hero_description' => 'Kabinet OSIS {school}. Program, agenda, dan aspirasi siswa dalam satu catatan yang bisa dibaca, diperiksa, dan dilanjutkan bersama.',
            'hero_image' => '',
            'footer_note' => 'Kabinet OSIS {school}. Catatan program, agenda, dan aspirasi siswa yang dikerjakan bersama, bukan sekadar dipajang.',
            'announcement_enabled' => false,
            'announcement_text' => '',
            'announcement_url' => '',
            'navbar_autohide' => true,
            'navbar_show_login' => true,
            'navbar_cta_label' => 'Aspirasi',
            'navbar_cta_url' => '/aspirasi',
            'parallax_enabled' => true,
            'parallax_strength' => 18,
            'video_enabled' => false,
            'video_title' => 'Satu menit bersama Aksara',
            'video_description' => 'Rekam jejak kegiatan kabinet dalam satu tayangan singkat.',
            'video_youtube_url' => '',
            'video_path' => '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function publicPayload(): array
    {
        return [
            'identity' => [
                'name' => $this->org_name,
                'short' => $this->org_short,
                'school' => $this->school,
                'period' => $this->period,
                'tagline' => $this->tagline,
                'address' => $this->address,
                'email' => $this->email,
                'instagram' => $this->instagram,
                'phone' => $this->phone,
                'founded' => $this->founded,
            ],
            'theme' => array_merge(self::themeDefaults(), $this->theme ?? []),
            'content' => array_merge(self::contentDefaults(), $this->content ?? []),
            'fonts' => SiteFont::publicList(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
