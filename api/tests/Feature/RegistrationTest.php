<?php

namespace Tests\Feature;

use App\Mail\AccountApproved;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_registration_creates_a_pending_entry(): void
    {
        $this->postJson('/api/registrations', [
            'name' => 'Calon Anggota',
            'email' => 'Calon@Example.com',
            'class_name' => 'XI MIPA 1',
            'message' => 'Ingin ikut publikasi.',
        ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('registrations', [
            'email' => 'calon@example.com',
            'status' => 'pending',
        ]);
    }

    public function test_duplicate_pending_registration_is_rejected(): void
    {
        Registration::create([
            'name' => 'Calon',
            'email' => 'calon@example.com',
            'class_name' => 'XI MIPA 1',
            'status' => Registration::STATUS_PENDING,
        ]);

        $this->postJson('/api/registrations', [
            'name' => 'Calon Lagi',
            'email' => 'calon@example.com',
            'class_name' => 'XI MIPA 2',
        ])->assertStatus(422);
    }

    public function test_superadmin_approval_creates_account_and_sends_email(): void
    {
        Mail::fake();

        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $registration = Registration::create([
            'name' => 'Calon Anggota',
            'email' => 'calon@example.com',
            'class_name' => 'XI MIPA 1',
            'status' => Registration::STATUS_PENDING,
        ]);

        $this->actingAs($superadmin, 'sanctum')
            ->postJson('/api/superadmin/registrations/'.$registration->id.'/approve', [
                'role' => 'anggota',
            ])
            ->assertOk()
            ->assertJsonPath('data.email_sent', true)
            ->assertJsonPath('data.user.email', 'calon@example.com');

        $this->assertDatabaseHas('registrations', [
            'id' => $registration->id,
            'status' => 'approved',
        ]);

        $this->assertDatabaseHas('users', [
            'email' => 'calon@example.com',
            'role' => 'anggota',
        ]);

        Mail::assertSent(AccountApproved::class, function (AccountApproved $mail): bool {
            return $mail->recipientEmail === 'calon@example.com'
                && Hash::check($mail->plainPassword, User::where('email', 'calon@example.com')->first()->password);
        });
    }

    public function test_admin_role_cannot_manage_registrations(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $registration = Registration::create([
            'name' => 'Calon',
            'email' => 'calon@example.com',
            'class_name' => 'XI MIPA 1',
            'status' => Registration::STATUS_PENDING,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/superadmin/registrations')
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/superadmin/registrations/'.$registration->id.'/approve')
            ->assertForbidden();
    }

    public function test_superadmin_can_reject_a_registration(): void
    {
        $superadmin = User::factory()->create(['role' => 'superadmin']);
        $registration = Registration::create([
            'name' => 'Calon',
            'email' => 'calon@example.com',
            'class_name' => 'XI MIPA 1',
            'status' => Registration::STATUS_PENDING,
        ]);

        $this->actingAs($superadmin, 'sanctum')
            ->postJson('/api/superadmin/registrations/'.$registration->id.'/reject', [
                'reason' => 'Data belum lengkap.',
            ])
            ->assertOk();

        $this->assertDatabaseHas('registrations', [
            'id' => $registration->id,
            'status' => 'rejected',
            'rejection_reason' => 'Data belum lengkap.',
        ]);
    }
}
