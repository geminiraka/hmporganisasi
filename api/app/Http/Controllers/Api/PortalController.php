<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Aspiration;
use App\Models\Division;
use App\Models\Event;
use App\Models\Member;
use App\Models\Period;
use App\Models\Post;
use App\Models\Program;
use App\Models\ShowcaseCard;
use App\Models\SiteSetting;
use App\Support\PortalCache;
use App\Support\Presenter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class PortalController extends Controller
{
    public function overview()
    {
        $payload = Cache::remember(PortalCache::OVERVIEW, now()->addHour(), function (): array {
            $period = Period::where('is_active', true)->first();

            $members = Member::with('division')
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->get();

            $divisions = Division::with(['members' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')])
                ->withCount('programs')
                ->orderBy('sort_order')
                ->get();

            $events = Event::where('is_public', true)
                ->where('starts_at', '>=', now()->startOfDay())
                ->orderBy('starts_at')
                ->limit(6)
                ->get();

            $posts = Post::where('published_at', '<=', now())
                ->orderByDesc('published_at')
                ->limit(3)
                ->get();

            $featured = Program::with('division')
                ->where('is_featured', true)
                ->orderByDesc('progress')
                ->get();

            $cards = ShowcaseCard::where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            $settings = SiteSetting::current();

            $stats = DB::selectOne(
                "select
                    (select count(*) from programs) as programs,
                    (select count(*) from programs where status = 'berjalan') as running_programs,
                    (select count(*) from events) as events,
                    (select count(*) from aspirations) as aspirations,
                    (select count(*) from aspirations where status = 'selesai') as aspirations_answered",
            );

            return [
                'organization' => array_merge(config('organisasi'), [
                    'name' => $settings->org_name,
                    'short_name' => $settings->org_short,
                    'school' => $settings->school,
                    'period' => $settings->period,
                    'tagline' => $settings->tagline,
                    'address' => $settings->address,
                    'email' => $settings->email,
                    'instagram' => $settings->instagram,
                    'phone' => $settings->phone,
                    'founded' => $settings->founded,
                ]),
                'period' => $period?->name ?? $settings->period,
                'stats' => [
                    'members' => $members->count(),
                    'divisions' => $divisions->count(),
                    'programs' => (int) $stats->programs,
                    'running_programs' => (int) $stats->running_programs,
                    'events' => (int) $stats->events,
                    'aspirations' => (int) $stats->aspirations,
                    'aspirations_answered' => (int) $stats->aspirations_answered,
                ],
                'core_members' => $members->whereIn('tier', ['inti', 'pembina'])
                    ->map(fn (Member $member) => Presenter::member($member))
                    ->values()
                    ->all(),
                'divisions' => $divisions->map(fn (Division $division) => Presenter::division($division))->values()->all(),
                'featured_programs' => $featured->map(fn (Program $program) => Presenter::program($program))->values()->all(),
                'events' => $events->map(fn (Event $event) => Presenter::event($event))->values()->all(),
                'posts' => $posts->map(fn (Post $post) => Presenter::post($post))->values()->all(),
                'showcase_cards' => $cards->map(fn (ShowcaseCard $card) => Presenter::showcaseCard($card))->values()->all(),
            ];
        });

        return response()->json($payload);
    }

    public function members(Request $request)
    {
        $query = Member::with('division')
            ->where('is_active', true)
            ->orderByRaw("CASE tier WHEN 'pembina' THEN 1 WHEN 'inti' THEN 2 WHEN 'koordinator' THEN 3 ELSE 4 END")
            ->orderBy('sort_order');

        if ($request->filled('q')) {
            $term = '%'.$request->string('q')->trim().'%';
            $query->where(fn ($builder) => $builder
                ->where('name', 'like', $term)
                ->orWhere('position', 'like', $term)
                ->orWhere('class_name', 'like', $term));
        }

        if ($request->filled('division')) {
            $query->whereHas('division', fn ($builder) => $builder->where('slug', $request->string('division')));
        }

        if ($request->filled('tier')) {
            $query->where('tier', $request->string('tier'));
        }

        return response()->json([
            'data' => $query->get()->map(fn (Member $member) => Presenter::member($member)),
        ]);
    }

    public function divisions()
    {
        $divisions = Division::with(['members' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')])
            ->withCount('programs')
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $divisions->map(fn (Division $division) => Presenter::division($division)),
        ]);
    }

    public function division(string $slug)
    {
        $division = Division::with(['members' => fn ($query) => $query->where('is_active', true)->orderBy('sort_order')])
            ->withCount('programs')
            ->where('slug', $slug)
            ->firstOrFail();

        $programs = Program::where('division_id', $division->id)
            ->orderByRaw("CASE status WHEN 'berjalan' THEN 1 WHEN 'rencana' THEN 2 ELSE 3 END")
            ->orderBy('starts_on')
            ->get();

        return response()->json([
            'division' => Presenter::division($division),
            'programs' => $programs->map(fn (Program $program) => Presenter::program($program)),
        ]);
    }

    public function programs(Request $request)
    {
        $query = Program::with('division')
            ->orderByRaw("CASE status WHEN 'berjalan' THEN 1 WHEN 'rencana' THEN 2 ELSE 3 END")
            ->orderBy('starts_on');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('division')) {
            $query->whereHas('division', fn ($builder) => $builder->where('slug', $request->string('division')));
        }

        return response()->json([
            'data' => $query->get()->map(fn (Program $program) => Presenter::program($program)),
        ]);
    }

    public function events()
    {
        $events = Event::where('is_public', true)
            ->orderBy('starts_at')
            ->get()
            ->map(fn (Event $event) => array_merge(
                Presenter::event($event),
                ['is_past' => $event->starts_at->isPast()],
            ));

        return response()->json([
            'upcoming' => $events->where('is_past', false)->values(),
            'past' => $events->where('is_past', true)->sortByDesc('starts_at')->values(),
        ]);
    }

    public function posts(Request $request)
    {
        $query = Post::where('published_at', '<=', now())->orderByDesc('published_at');

        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        return response()->json([
            'data' => $query->get()->map(fn (Post $post) => Presenter::post($post)),
        ]);
    }

    public function post(Post $post)
    {
        abort_unless($post->published_at && $post->published_at->isPast(), 404);

        return response()->json([
            'data' => Presenter::post($post, true),
            'related' => Post::where('id', '!=', $post->id)
                ->where('published_at', '<=', now())
                ->orderByDesc('published_at')
                ->limit(2)
                ->get()
                ->map(fn (Post $item) => Presenter::post($item)),
        ]);
    }

    public function answeredAspirations()
    {
        $items = Aspiration::where('status', 'selesai')
            ->whereNotNull('response')
            ->orderByDesc('updated_at')
            ->limit(5)
            ->get()
            ->map(fn (Aspiration $aspiration) => [
                'reference' => 'ASP-'.str_pad((string) $aspiration->id, 3, '0', STR_PAD_LEFT),
                'category' => $aspiration->category,
                'message' => $aspiration->message,
                'response' => $aspiration->response,
                'updated_at' => $aspiration->updated_at?->toIso8601String(),
            ]);

        return response()->json(['data' => $items]);
    }

    public function storeAspiration(Request $request)
    {
        $payload = $request->validate([
            'name' => ['nullable', 'string', 'max:80'],
            'class_name' => ['nullable', 'string', 'max:30'],
            'category' => ['required', 'in:Fasilitas,Kegiatan,Akademik,Kesejahteraan,Lingkungan,Lainnya'],
            'message' => ['required', 'string', 'min:15', 'max:1200'],
            'is_anonymous' => ['sometimes', 'boolean'],
        ]);

        $anonymous = (bool) ($payload['is_anonymous'] ?? false);

        $aspiration = Aspiration::create([
            'name' => $anonymous ? null : ($payload['name'] ?? null),
            'class_name' => $anonymous ? null : ($payload['class_name'] ?? null),
            'category' => $payload['category'],
            'message' => $payload['message'],
            'status' => 'baru',
            'is_anonymous' => $anonymous,
        ]);

        return response()->json([
            'message' => 'Aspirasi diterima. Simpan nomor referensi untuk memeriksa jawaban.',
            'data' => Presenter::aspiration($aspiration),
        ], 201);
    }
}
