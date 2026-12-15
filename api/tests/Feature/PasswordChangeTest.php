<?php

namespace Tests\Feature;

use App\Mail\PasswordChanged;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PasswordChangeTest extends TestCase
{
    use RefreshDatabase;

    public function test_member_can_change_their_own_password(): void
    {
        $user = User::factory()->create(['role' => 'anggota', 'password' => 'sandi-lama-123']);

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/me/password', [
                'current_password' => 'sandi-lama-123',
                'password' => 'sandi-baru-456',
                'password_confirmation' => 'sandi-baru-456',
            ])
            ->assertOk();

        $user->refresh();

        $this->assertTrue(Hash::check('sandi-baru-456', $user->password));
        $this->assertNotNull($user->password_changed_at);
    }

    public function test_wrong_current_password_is_rejected(): void
    {
        $user = User::factory()->create(['role' => 'admin', 'password' => 'sandi-lama-123']);

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/me/password', [
                'current_password' => 'salah',
                'password' => 'sandi-baru-456',
                'password_confirmation' => 'sandi-baru-456',
            ])
            ->assertStatus(422);

        $this->assertTrue(Hash::check('sandi-lama-123', $user->refresh()->password));
    }

    public function test_new_password_requires_confirmation(): void
    {
        $user = User::factory()->create(['role' => 'pengurus', 'password' => 'sandi-lama-123']);

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/me/password', [
                'current_password' => 'sandi-lama-123',
                'password' => 'sandi-baru-456',
                'password_confirmation' => 'beda',
            ])
            ->assertStatus(422);
    }

    public function test_superadmin_can_reset_another_users_password(): void
    {
        Mail::fake();

        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $target = User::factory()->create(['role' => 'anggota']);
        $target->createToken('lama');

        $this->actingAs($superadmin, 'sanctum')
            ->postJson('/api/superadmin/users/'.$target->id.'/password', [
                'password' => 'sandi-baru-789',
            ])
            ->assertOk()
            ->assertJsonPath('data.email_sent', true);

        $target->refresh();

        $this->assertTrue(Hash::check('sandi-baru-789', $target->password));
        $this->assertCount(0, $target->tokens);
        $this->assertNotNull($target->password_changed_at);
    }

    public function test_superadmin_reset_without_password_generates_one_and_emails_it(): void
    {
        Mail::fake();

        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $target = User::factory()->create(['role' => 'dosen']);

        $this->actingAs($superadmin, 'sanctum')
            ->postJson('/api/superadmin/users/'.$target->id.'/password')
            ->assertOk()
            ->assertJsonPath('data.email_sent', true);

        Mail::assertSent(PasswordChanged::class, function (PasswordChanged $mail) use ($target): bool {
            return $mail->recipientEmail === $target->email
                && Hash::check($mail->newPassword, $target->refresh()->password);
        });
    }
}
