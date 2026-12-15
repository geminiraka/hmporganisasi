<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\Period;
use App\Models\SiteFont;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SiteMediaTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_upload_custom_font_and_it_appears_in_public_settings(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'superadmin']);
        $file = UploadedFile::fake()->create('bebas-neue.ttf', 120, 'font/ttf');

        $response = $this->actingAs($user, 'sanctum')->post('/api/superadmin/fonts', [
            'name' => 'Bebas Neue',
            'kind' => 'display',
            'font' => $file,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.name', 'Bebas Neue');

        $font = SiteFont::firstOrFail();
        Storage::disk('public')->assertExists($font->file_path);

        $this->getJson('/api/settings')
            ->assertOk()
            ->assertJsonPath('data.fonts.0.name', 'Bebas Neue')
            ->assertJsonPath('data.fonts.0.value', 'custom-'.$font->id);
    }

    public function test_admin_can_upload_a_member_portrait(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($user, 'sanctum')->post('/api/media', [
            'kind' => 'member',
            'file' => UploadedFile::fake()->create('potret.png', 80, 'image/png'),
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.url', '/api/media/'.$response->json('data.path'));
        $this->assertStringStartsWith('members/', $response->json('data.path'));
        Storage::disk('public')->assertExists($response->json('data.path'));
    }

    public function test_admin_can_upload_a_home_video(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'admin']);

        $response = $this->actingAs($user, 'sanctum')->post('/api/media', [
            'kind' => 'video',
            'file' => UploadedFile::fake()->create('profil.mp4', 2048, 'video/mp4'),
        ]);

        $response->assertCreated();
        $this->assertStringStartsWith('videos/', $response->json('data.path'));
        Storage::disk('public')->assertExists($response->json('data.path'));
    }

    public function test_superadmin_can_upload_and_remove_a_hero_background(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'superadmin']);

        $response = $this->actingAs($user, 'sanctum')->post('/api/media', [
            'kind' => 'hero',
            'file' => UploadedFile::fake()->create('beranda.jpg', 512, 'image/jpeg'),
        ]);

        $response->assertCreated();
        $this->assertStringStartsWith('hero/', $response->json('data.path'));
        Storage::disk('public')->assertExists($response->json('data.path'));

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/media', ['path' => $response->json('data.path')])
            ->assertOk();

        Storage::disk('public')->assertMissing($response->json('data.path'));
    }

    public function test_media_deletion_rejects_an_unknown_folder(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('private/rahasia.png', 'secret');

        $user = User::factory()->create(['role' => 'superadmin']);

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/media', ['path' => 'private/rahasia.png'])
            ->assertStatus(422);

        Storage::disk('public')->assertExists('private/rahasia.png');
    }

    public function test_image_upload_rejects_a_video_file(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'admin']);

        $this->actingAs($user, 'sanctum')->post('/api/media', [
            'kind' => 'card',
            'file' => UploadedFile::fake()->create('klip.mp4', 400, 'video/mp4'),
        ])->assertStatus(422);
    }

    public function test_regular_member_cannot_upload_media(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'anggota']);

        $this->actingAs($user, 'sanctum')->post('/api/media', [
            'file' => UploadedFile::fake()->create('potret.png', 80, 'image/png'),
        ])->assertForbidden();
    }

    public function test_member_photo_path_is_presented_with_a_public_url(): void
    {
        $user = User::factory()->create(['role' => 'admin']);
        $period = Period::create([
            'name' => '2026/2027',
            'slug' => '2026-2027',
            'starts_on' => '2026-07-01',
            'ends_on' => '2027-06-30',
            'is_active' => true,
        ]);
        $member = Member::create([
            'period_id' => $period->id,
            'name' => 'Nadia Kusuma',
            'slug' => 'nadia-kusuma',
            'code' => 'ARK-900',
            'class_name' => 'XI MIPA 2',
            'position' => 'Sekretaris',
            'tier' => 'inti',
        ]);

        $response = $this->actingAs($user, 'sanctum')->putJson('/api/admin/members/'.$member->id, [
            'name' => 'Nadia Kusuma',
            'class_name' => 'XI MIPA 2',
            'position' => 'Sekretaris',
            'tier' => 'inti',
            'photo_path' => 'members/nadia.png',
            'photo_bg' => '#e4ddca',
        ]);

        $response->assertOk();
        $response->assertJsonPath('data.photo_path', 'members/nadia.png');
        $response->assertJsonPath('data.photo_url', '/api/media/members/nadia.png');
        $response->assertJsonPath('data.photo_bg', '#e4ddca');
    }
}
