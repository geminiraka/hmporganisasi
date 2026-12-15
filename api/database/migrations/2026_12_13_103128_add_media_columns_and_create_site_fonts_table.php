<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->string('photo_path')->nullable()->after('email');
            $table->string('photo_bg', 20)->nullable()->after('photo_path');
        });

        Schema::create('site_fonts', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('family');
            $table->string('file_path');
            $table->string('kind')->default('both'); // display, body, both
            $table->string('weight')->default('400');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_fonts');

        Schema::table('members', function (Blueprint $table) {
            $table->dropColumn(['photo_path', 'photo_bg']);
        });
    }
};
