<?php

namespace App\Support;

use App\Models\Aspiration;
use App\Models\Division;
use App\Models\Event;
use App\Models\Member;
use App\Models\Post;
use App\Models\Program;
use App\Models\ShowcaseCard;

class Presenter
{
    public static function member(Member $member): array
    {
        $words = preg_split('/\s+/', trim($member->name)) ?: [];
        $initials = '';
        foreach (array_slice($words, 0, 2) as $word) {
            $initials .= mb_strtoupper(mb_substr($word, 0, 1));
        }

        return [
            'id' => $member->id,
            'name' => $member->name,
            'slug' => $member->slug,
            'code' => $member->code,
            'initials' => $initials,
            'nis' => $member->nis,
            'class_name' => $member->class_name,
            'position' => $member->position,
            'tier' => $member->tier,
            'bio' => $member->bio,
            'instagram' => $member->instagram,
            'email' => $member->email,
            'photo_path' => $member->photo_path,
            'photo_url' => $member->photo_path ? '/api/media/'.ltrim($member->photo_path, '/') : null,
            'photo_bg' => $member->photo_bg,
            'sort_order' => $member->sort_order,
            'is_active' => $member->is_active,
            'division' => $member->relationLoaded('division') && $member->division ? [
                'id' => $member->division->id,
                'name' => $member->division->name,
                'short_name' => $member->division->short_name,
                'slug' => $member->division->slug,
            ] : null,
            'has_account' => $member->user_id !== null,
        ];
    }

    public static function division(Division $division): array
    {
        $members = $division->relationLoaded('members') ? $division->members : collect();
        $coordinator = $members->firstWhere('tier', 'koordinator');

        return [
            'id' => $division->id,
            'name' => $division->name,
            'short_name' => $division->short_name,
            'slug' => $division->slug,
            'description' => $division->description,
            'focus' => $division->focus,
            'sort_order' => $division->sort_order,
            'coordinator' => $coordinator ? self::member($coordinator) : null,
            'members' => $members->map(fn (Member $member) => self::member($member))->values(),
            'members_count' => $members->count(),
            'programs_count' => $division->programs_count ?? $division->programs()->count(),
        ];
    }

    public static function program(Program $program): array
    {
        return [
            'id' => $program->id,
            'title' => $program->title,
            'slug' => $program->slug,
            'summary' => $program->summary,
            'description' => $program->description,
            'status' => $program->status,
            'starts_on' => $program->starts_on?->toDateString(),
            'ends_on' => $program->ends_on?->toDateString(),
            'budget' => $program->budget,
            'progress' => $program->progress,
            'is_featured' => $program->is_featured,
            'division' => $program->relationLoaded('division') && $program->division ? [
                'name' => $program->division->name,
                'short_name' => $program->division->short_name,
                'slug' => $program->division->slug,
            ] : null,
        ];
    }

    public static function event(Event $event, bool $withCode = false): array
    {
        $payload = [
            'id' => $event->id,
            'title' => $event->title,
            'slug' => $event->slug,
            'description' => $event->description,
            'location' => $event->location,
            'starts_at' => $event->starts_at?->toIso8601String(),
            'ends_at' => $event->ends_at?->toIso8601String(),
            'category' => $event->category,
            'is_public' => $event->is_public,
            'attendance_code' => $withCode ? $event->attendance_code : null,
        ];

        if ($withCode) {
            $payload['attendances_count'] = $event->attendances_count ?? $event->attendances()->count();
        }

        return $payload;
    }

    public static function post(Post $post, bool $withBody = false): array
    {
        $payload = [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug,
            'category' => $post->category,
            'excerpt' => $post->excerpt,
            'author' => $post->author,
            'published_at' => $post->published_at?->toIso8601String(),
            'is_featured' => $post->is_featured,
            'reading_time' => max(1, (int) ceil(str_word_count(strip_tags($post->body)) / 180)),
        ];

        if ($withBody) {
            $payload['body'] = $post->body;
        }

        return $payload;
    }

    public static function showcaseCard(ShowcaseCard $card): array
    {
        return [
            'id' => $card->id,
            'title' => $card->title,
            'subtitle' => $card->subtitle,
            'description' => $card->description,
            'image_url' => $card->image_path ? '/api/media/'.ltrim($card->image_path, '/') : null,
            'link_url' => $card->link_url,
            'sort_order' => $card->sort_order,
        ];
    }

    public static function aspiration(Aspiration $aspiration, bool $admin = false): array
    {
        return [
            'id' => $aspiration->id,
            'reference' => 'ASP-'.str_pad((string) $aspiration->id, 3, '0', STR_PAD_LEFT),
            'name' => $aspiration->is_anonymous ? 'Anonim' : ($aspiration->name ?: 'Anonim'),
            'class_name' => $aspiration->is_anonymous ? null : $aspiration->class_name,
            'category' => $aspiration->category,
            'message' => $aspiration->message,
            'status' => $aspiration->status,
            'response' => $aspiration->response,
            'is_anonymous' => $aspiration->is_anonymous,
            'created_at' => $aspiration->created_at?->toIso8601String(),
            'updated_at' => $aspiration->updated_at?->toIso8601String(),
            'real_name' => $admin ? $aspiration->name : null,
            'real_class' => $admin ? $aspiration->class_name : null,
        ];
    }
}
