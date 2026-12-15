<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\SiteFont;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SettingsController extends Controller
{
    public function show()
    {
        return response()->json([
            'data' => SiteSetting::current()->publicPayload(),
        ]);
    }

    public function update(Request $request)
    {
        $displayFonts = [
            'manrope', 'instrument-serif', 'playfair-display', 'dm-serif-display', 'fraunces',
            'cormorant-garamond', 'libre-baskerville', 'abril-fatface', 'bebas-neue',
            'oswald', 'archivo-black', 'space-grotesk', 'syne',
        ];
        $bodyFonts = [
            'plus-jakarta', 'inter', 'nunito-sans', 'manrope', 'lora',
            'source-sans-3', 'work-sans', 'karla', 'ibm-plex-sans', 'outfit',
        ];

        $customFonts = SiteFont::query()
            ->orderBy('id')
            ->pluck('id')
            ->map(fn (int $id): string => 'custom-'.$id)
            ->all();

        $validated = $request->validate([
            'org_name' => ['required', 'string', 'max:80'],
            'org_short' => ['required', 'string', 'max:40'],
            'school' => ['required', 'string', 'max:80'],
            'period' => ['required', 'string', 'max:40'],
            'tagline' => ['required', 'string', 'max:200'],
            'address' => ['required', 'string', 'max:200'],
            'email' => ['required', 'email', 'max:120'],
            'instagram' => ['required', 'string', 'max:80'],
            'phone' => ['required', 'string', 'max:40'],
            'founded' => ['required', 'integer', 'min:1900', 'max:2100'],

            'theme' => ['required', 'array'],
            'theme.forest' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'theme.mint' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'theme.signal' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'theme.paper' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'theme.ink' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'theme.night' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'theme.display_font' => ['required', Rule::in(array_merge($displayFonts, $customFonts))],
            'theme.body_font' => ['required', Rule::in(array_merge($bodyFonts, $customFonts))],
            'theme.logo_icon' => ['required', Rule::in(['letter', 'sparkles', 'compass', 'star', 'leaf', 'crown', 'book', 'flame'])],
            'theme.logo_letter' => ['required', 'string', 'max:2'],
            'theme.logo_image' => ['nullable', 'string', 'max:255'],
            'theme.logo_image_2' => ['nullable', 'string', 'max:255'],
            'theme.logo_dual' => ['sometimes', 'boolean'],
            'theme.logo_opacity' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'theme.logo_opacity_2' => ['sometimes', 'integer', 'min:0', 'max:100'],

            'content' => ['required', 'array'],
            'content.hero_eyebrow' => ['required', 'string', 'max:160'],
            'content.hero_title' => ['required', 'string', 'max:120'],
            'content.hero_accent' => ['required', 'string', 'max:120'],
            'content.hero_description' => ['required', 'string', 'max:400'],
            'content.hero_image' => ['nullable', 'string', 'max:255'],
            'content.footer_note' => ['required', 'string', 'max:300'],
            'content.announcement_enabled' => ['sometimes', 'boolean'],
            'content.announcement_text' => ['nullable', 'string', 'max:200'],
            'content.announcement_url' => ['nullable', 'string', 'max:200', 'regex:/^(https?:\/\/|\/)/'],
            'content.navbar_autohide' => ['sometimes', 'boolean'],
            'content.navbar_show_login' => ['sometimes', 'boolean'],
            'content.navbar_cta_label' => ['nullable', 'string', 'max:30'],
            'content.navbar_cta_url' => ['nullable', 'string', 'max:200', 'regex:/^(https?:\/\/|\/)/'],
            'content.parallax_enabled' => ['sometimes', 'boolean'],
            'content.parallax_strength' => ['sometimes', 'integer', 'min:0', 'max:60'],
            'content.video_enabled' => ['sometimes', 'boolean'],
            'content.video_title' => ['nullable', 'string', 'max:120'],
            'content.video_description' => ['nullable', 'string', 'max:300'],
            'content.video_youtube_url' => ['nullable', 'string', 'max:300', 'regex:/^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be)\//i'],
            'content.video_path' => ['nullable', 'string', 'max:255'],
        ]);

        $settings = SiteSetting::current();
        $settings->update($validated);

        return response()->json([
            'message' => 'Pengaturan situs diperbarui.',
            'data' => $settings->publicPayload(),
        ]);
    }
}
