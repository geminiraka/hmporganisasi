<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('anggota')->index();
        });

        Schema::create('periods', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->date('starts_on');
            $table->date('ends_on');
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });

        Schema::create('divisions', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('short_name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->string('focus');
            $table->unsignedTinyInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('period_id')->constrained()->cascadeOnDelete();
            $table->foreignId('division_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('user_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('code')->unique(); // kode presensi, mis. ARK-014
            $table->string('nis')->nullable();
            $table->string('class_name');
            $table->string('position');
            $table->string('tier')->default('anggota'); // pembina, inti, koordinator, anggota
            $table->text('bio')->nullable();
            $table->string('instagram')->nullable();
            $table->string('email')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('division_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('summary');
            $table->text('description');
            $table->string('status')->default('rencana'); // rencana, berjalan, selesai
            $table->date('starts_on')->nullable();
            $table->date('ends_on')->nullable();
            $table->unsignedInteger('budget')->default(0);
            $table->unsignedTinyInteger('progress')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
        });

        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('location');
            $table->dateTime('starts_at');
            $table->dateTime('ends_at')->nullable();
            $table->string('category')->default('internal');
            $table->string('attendance_code')->unique();
            $table->boolean('is_public')->default(true);
            $table->timestamps();
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('category')->default('Kabar');
            $table->string('excerpt');
            $table->longText('body');
            $table->string('author')->default('Humas');
            $table->dateTime('published_at');
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
        });

        Schema::create('aspirations', function (Blueprint $table) {
            $table->id();
            $table->string('name')->nullable();
            $table->string('class_name')->nullable();
            $table->string('category');
            $table->text('message');
            $table->string('status')->default('baru'); // baru, diproses, selesai
            $table->text('response')->nullable();
            $table->boolean('is_anonymous')->default(false);
            $table->timestamps();
        });

        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('member_id')->constrained()->cascadeOnDelete();
            $table->string('status')->default('hadir');
            $table->string('method')->default('kode');
            $table->dateTime('checked_in_at');
            $table->timestamps();
            $table->unique(['event_id', 'member_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
        Schema::dropIfExists('aspirations');
        Schema::dropIfExists('posts');
        Schema::dropIfExists('events');
        Schema::dropIfExists('programs');
        Schema::dropIfExists('members');
        Schema::dropIfExists('divisions');
        Schema::dropIfExists('periods');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });
    }
};
