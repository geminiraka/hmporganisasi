<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\SiteFont;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class FontController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => SiteFont::publicList(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'kind' => ['required', Rule::in(['display', 'body', 'both'])],
            'weight' => ['nullable', 'string', 'max:20'],
            'font' => [
                'required',
                'file',
                'max:20480',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $allowedExtensions = ['ttf', 'otf', 'woff', 'woff2'];
                    $allowedMimes = [
                        'font/ttf', 'font/otf', 'font/woff', 'font/woff2', 'font/sfnt',
                        'application/font-sfnt', 'application/vnd.ms-opentype',
                        'application/octet-stream',
                    ];

                    $extension = strtolower($value->getClientOriginalExtension());
                    $mime = $value->getMimeType();

                    if (! in_array($extension, $allowedExtensions, true) || ! in_array($mime, $allowedMimes, true)) {
                        $fail('Berkas font harus TTF, OTF, WOFF, atau WOFF2.');
                    }
                },
            ],
        ]);

        $file = $request->file('font');
        $base = Str::slug($data['name']) ?: 'font';
        $extension = strtolower($file->getClientOriginalExtension() ?: (string) $file->extension());
        $filename = $base.'-'.Str::lower(Str::random(8)).'.'.$extension;
        $path = $file->storeAs('fonts', $filename, 'public');

        $font = SiteFont::create([
            'name' => $data['name'],
            'family' => 'AksaraFont'.Str::upper(Str::random(6)),
            'file_path' => $path,
            'kind' => $data['kind'],
            'weight' => ($data['weight'] ?? null) ?: '400',
            'sort_order' => (int) (SiteFont::max('sort_order') ?? 0) + 1,
        ]);

        return response()->json([
            'message' => 'Font "'.$font->name.'" ditambahkan.',
            'data' => collect(SiteFont::publicList())->firstWhere('id', $font->id),
        ], 201);
    }

    public function destroy(SiteFont $siteFont)
    {
        Storage::disk('public')->delete($siteFont->file_path);
        $siteFont->delete();

        return response()->json(['message' => 'Font dihapus dari pilihan.']);
    }
}
