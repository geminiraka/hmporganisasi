<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SuperAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_update_site_settings(): void
    {
        $user = User::factory()->create(['role' => 'superadmin']);

        $response = $this->actingAs($user, 'sanctum')->putJson('/api/superadmin/settings', [
            'org_name' => 'Kabinet Aksara',
            'org_short' => 'AKS',
            'school' => 'SMA Negeri 1',
            'period' => '2026/2027',
            'tagline' => 'Bergerak terukur.',
            'address' => 'Jl. Contoh No. 1',
            'email' => 'info@example.test',
            'instagram' => '@example',
            'phone' => '0812',
            'founded' => 2015,
            'theme' => [
                'forest' => '#123456',
                'mint' => '#5fdd97',
                'signal' => '#e4a64e',
                'paper' => '#f6f2e7',
                'ink' => '#102019',
                'night' => '#06150f',
                'display_font' => 'instrument-serif',
                'body_font' => 'plus-jakarta',
                'logo_icon' => 'star',
                'logo_letter' => 'K',
            ],
            'content' => [
                'hero_eyebrow' => 'Periode {period}',
                'hero_title' => 'Judul baru',
                'hero_accent' => 'aksen baru.',
                'hero_description' => 'Deskripsi baru.',
                'footer_note' => 'Catatan footer.',
                'announcement_enabled' => true,
                'announcement_text' => 'Pengerjaan dimulai',
                'announcement_url' => '/agenda',
            ],
        ]);

        $response->assertOk();
        $response->assertJsonPath('data.theme.forest', '#123456');
        $response->assertJsonPath('data.content.hero_title', 'Judul baru');

        $this->assertSame('#123456', SiteSetting::current()->theme['forest']);
    }

    public function test_admin_cannot_access_superadmin_settings(): void
    {
        $user = User::factory()->create(['role' => 'admin']);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/superadmin/settings')
            ->assertForbidden();
    }

    public function test_public_settings_endpoint_returns_defaults(): void
    {
        $response = $this->getJson('/api/settings');

        $response->assertOk();
        $response->assertJsonPath('data.identity.name', 'Kabinet Aksara');
        $response->assertJsonPath('data.theme.forest', '#43128f');
    }

    public function test_superadmin_can_create_a_dosen_account_with_a_hashed_password(): void
    {
        $superadmin = User::factory()->create(['role' => 'superadmin']);

        $this->actingAs($superadmin, 'sanctum')
            ->postJson('/api/superadmin/users', [
                'name' => 'Dosen Pembina',
                'email' => 'dosen@example.test',
                'password' => 'Rahasia123!',
                'role' => 'dosen',
            ])
            ->assertCreated()
            ->assertJsonPath('data.role', 'dosen');

        $user = User::where('email', 'dosen@example.test')->firstOrFail();

        $this->assertNotSame('Rahasia123!', $user->password);
        $this->assertTrue(Hash::check('Rahasia123!', $user->password));

        $this->postJson('/api/auth/login', [
            'email' => 'dosen@example.test',
            'password' => 'Rahasia123!',
        ])
            ->assertOk()
            ->assertJsonStructure(['token', 'user']);
    }

    public function test_superadmin_cannot_delete_self(): void
    {
        $user = User::factory()->create(['role' => 'superadmin']);

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/superadmin/users/'.$user->id)
            ->assertStatus(422);
    }
}
