<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('org_name')->default('Kabinet Aksara');
            $table->string('org_short')->default('Aksara');
            $table->string('school')->default('SMA Negeri 1 Wirakarya');
            $table->string('period')->default('2026/2027');
            $table->string('tagline')->default('Bergerak terukur, berdampak nyata.');
            $table->string('address')->default('Jl. Raya Wirakarya No. 18, Kabupaten Bandung');
            $table->string('email')->default('halo@kabinetaksara.sch.id');
            $table->string('instagram')->default('@kabinetaksara');
            $table->string('phone')->default('0812-3456-7890');
            $table->unsignedSmallInteger('founded')->nullable()->default(1987);
            $table->json('theme');
            $table->json('content');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
