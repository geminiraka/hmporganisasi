<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dateTime('password_changed_at')->nullable();
        });

        Schema::table('members', function (Blueprint $table) {
            $table->index(['is_active', 'sort_order'], 'members_active_sort_idx');
            $table->index('tier', 'members_tier_idx');
            $table->index('period_id', 'members_period_idx');
            $table->index('division_id', 'members_division_idx');
        });

        Schema::table('programs', function (Blueprint $table) {
            $table->index(['status', 'starts_on'], 'programs_status_start_idx');
            $table->index(['is_featured', 'progress'], 'programs_featured_idx');
            $table->index('division_id', 'programs_division_idx');
        });

        Schema::table('events', function (Blueprint $table) {
            $table->index(['is_public', 'starts_at'], 'events_public_start_idx');
            $table->index('starts_at', 'events_start_idx');
        });

        Schema::table('posts', function (Blueprint $table) {
            $table->index('published_at', 'posts_published_idx');
            $table->index('category', 'posts_category_idx');
        });

        Schema::table('aspirations', function (Blueprint $table) {
            $table->index(['status', 'updated_at'], 'aspirations_status_updated_idx');
        });

        Schema::table('attendances', function (Blueprint $table) {
            $table->index('member_id', 'attendances_member_idx');
            $table->index('checked_in_at', 'attendances_checked_idx');
        });

        Schema::table('divisions', function (Blueprint $table) {
            $table->index('sort_order', 'divisions_sort_idx');
        });

        Schema::table('showcase_cards', function (Blueprint $table) {
            $table->index(['is_active', 'sort_order'], 'cards_active_sort_idx');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('password_changed_at');
        });

        Schema::table('members', function (Blueprint $table) {
            $table->dropIndex('members_active_sort_idx');
            $table->dropIndex('members_tier_idx');
            $table->dropIndex('members_period_idx');
            $table->dropIndex('members_division_idx');
        });

        Schema::table('programs', function (Blueprint $table) {
            $table->dropIndex('programs_status_start_idx');
            $table->dropIndex('programs_featured_idx');
            $table->dropIndex('programs_division_idx');
        });

        Schema::table('events', function (Blueprint $table) {
            $table->dropIndex('events_public_start_idx');
            $table->dropIndex('events_start_idx');
        });

        Schema::table('posts', function (Blueprint $table) {
            $table->dropIndex('posts_published_idx');
            $table->dropIndex('posts_category_idx');
        });

        Schema::table('aspirations', function (Blueprint $table) {
            $table->dropIndex('aspirations_status_updated_idx');
        });

        Schema::table('attendances', function (Blueprint $table) {
            $table->dropIndex('attendances_member_idx');
            $table->dropIndex('attendances_checked_idx');
        });

        Schema::table('divisions', function (Blueprint $table) {
            $table->dropIndex('divisions_sort_idx');
        });

        Schema::table('showcase_cards', function (Blueprint $table) {
            $table->dropIndex('cards_active_sort_idx');
        });
    }
};
