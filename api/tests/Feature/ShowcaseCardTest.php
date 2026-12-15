<?php

namespace Tests\Feature;

use App\Models\ShowcaseCard;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ShowcaseCardTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_create_update_and_delete_a_showcase_card(): void
    {
        $user = User::factory()->create(['role' => 'superadmin']);

        $create = $this->actingAs($user, 'sanctum')->postJson('/api/superadmin/showcase-cards', [
            'title' => 'Malam Keakraban',
            'subtitle' => 'Divisi Kreatif',
            'description' => 'Foto kebersamaan seluruh pengurus.',
            'image_path' => 'cards/malam-keakraban.png',
            'link_url' => '/kabar',
            'sort_order' => 3,
        ]);

        $create->assertCreated();
        $create->assertJsonPath('data.title', 'Malam Keakraban');
        $create->assertJsonPath('data.image_url', '/api/media/cards/malam-keakraban.png');

        $card = ShowcaseCard::firstOrFail();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/superadmin/showcase-cards/'.$card->id, [
                'title' => 'Malam Keakraban 2026',
                'image_path' => 'cards/malam-keakraban.png',
                'is_active' => false,
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Malam Keakraban 2026')
            ->assertJsonPath('data.is_active', false);

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/superadmin/showcase-cards/'.$card->id)
            ->assertOk();

        $this->assertDatabaseCount('showcase_cards', 0);
    }

    public function test_deleting_a_card_removes_its_uploaded_image(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['role' => 'superadmin']);
        $upload = $this->actingAs($user, 'sanctum')->post('/api/media', [
            'kind' => 'card',
            'file' => UploadedFile::fake()->create('sorotan.png', 120, 'image/png'),
        ]);

        $upload->assertCreated();
        $path = $upload->json('data.path');
        $this->assertStringStartsWith('cards/', $path);
        Storage::disk('public')->assertExists($path);

        $card = ShowcaseCard::create([
            'title' => 'Sorotan',
            'image_path' => $path,
        ]);

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/superadmin/showcase-cards/'.$card->id)
            ->assertOk();

        Storage::disk('public')->assertMissing($path);
    }

    public function test_replacing_a_card_image_removes_the_previous_file(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('cards/lama.png', 'old');
        Storage::disk('public')->put('cards/baru.png', 'new');

        $user = User::factory()->create(['role' => 'superadmin']);
        $card = ShowcaseCard::create([
            'title' => 'Sorotan',
            'image_path' => 'cards/lama.png',
        ]);

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/superadmin/showcase-cards/'.$card->id, [
                'title' => 'Sorotan',
                'image_path' => 'cards/baru.png',
            ])
            ->assertOk();

        Storage::disk('public')->assertMissing('cards/lama.png');
        Storage::disk('public')->assertExists('cards/baru.png');
    }

    public function test_public_overview_only_lists_active_cards_in_order(): void
    {
        ShowcaseCard::create(['title' => 'Kedua', 'sort_order' => 2]);
        ShowcaseCard::create(['title' => 'Pertama', 'sort_order' => 1]);
        ShowcaseCard::create(['title' => 'Tersembunyi', 'sort_order' => 3, 'is_active' => false]);

        $this->getJson('/api/overview')
            ->assertOk()
            ->assertJsonCount(2, 'showcase_cards')
            ->assertJsonPath('showcase_cards.0.title', 'Pertama')
            ->assertJsonPath('showcase_cards.1.title', 'Kedua');
    }

    public function test_admin_cannot_manage_showcase_cards(): void
    {
        $user = User::factory()->create(['role' => 'admin']);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/superadmin/showcase-cards')
            ->assertForbidden();
    }

    public function test_superadmin_can_configure_the_home_video(): void
    {
        $user = User::factory()->create(['role' => 'superadmin']);
        $settings = SiteSetting::current();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/superadmin/settings', [
                'org_name' => $settings->org_name,
                'org_short' => $settings->org_short,
                'school' => $settings->school,
                'period' => $settings->period,
                'tagline' => $settings->tagline,
                'address' => $settings->address,
                'email' => $settings->email,
                'instagram' => $settings->instagram,
                'phone' => $settings->phone,
                'founded' => $settings->founded,
                'theme' => $settings->theme,
                'content' => array_merge($settings->content, [
                    'video_enabled' => true,
                    'video_title' => 'Profil singkat',
                    'video_description' => 'Tayangan resmi kabinet.',
                    'video_youtube_url' => 'https://youtu.be/abcdefghijk',
                    'video_path' => '',
                ]),
            ])
            ->assertOk()
            ->assertJsonPath('data.content.video_enabled', true)
            ->assertJsonPath('data.content.video_youtube_url', 'https://youtu.be/abcdefghijk');

        $this->assertTrue((bool) SiteSetting::current()->content['video_enabled']);
    }

    public function test_superadmin_can_set_a_hero_image_and_a_second_logo(): void
    {
        $user = User::factory()->create(['role' => 'superadmin']);
        $settings = SiteSetting::current();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/superadmin/settings', [
                'org_name' => $settings->org_name,
                'org_short' => $settings->org_short,
                'school' => $settings->school,
                'period' => $settings->period,
                'tagline' => $settings->tagline,
                'address' => $settings->address,
                'email' => $settings->email,
                'instagram' => $settings->instagram,
                'phone' => $settings->phone,
                'founded' => $settings->founded,
                'theme' => array_merge($settings->theme, [
                    'logo_image' => 'logo/utama.png',
                    'logo_image_2' => 'logo/kedua.png',
                    'logo_dual' => true,
                ]),
                'content' => array_merge($settings->content, [
                    'hero_image' => 'hero/beranda.jpg',
                ]),
            ])
            ->assertOk()
            ->assertJsonPath('data.theme.logo_dual', true)
            ->assertJsonPath('data.theme.logo_image_2', 'logo/kedua.png')
            ->assertJsonPath('data.content.hero_image', 'hero/beranda.jpg');

        $this->getJson('/api/settings')
            ->assertOk()
            ->assertJsonPath('data.theme.logo_dual', true)
            ->assertJsonPath('data.content.hero_image', 'hero/beranda.jpg');
    }

    public function test_public_settings_default_to_a_single_logo_and_no_hero_image(): void
    {
        $this->getJson('/api/settings')
            ->assertOk()
            ->assertJsonPath('data.theme.logo_dual', false)
            ->assertJsonPath('data.theme.logo_image_2', '')
            ->assertJsonPath('data.content.hero_image', '');
    }
}
