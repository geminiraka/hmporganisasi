<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Member;
use App\Models\Period;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PresensiTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkin_requires_presensi_to_be_activated_first(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $event = $this->event();
        $member = $this->member();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/events/'.$event->id.'/presensi/checkin', [
                'member_code' => $member->code,
            ])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Aktifkan presensi terlebih dahulu.');
    }

    public function test_activation_exposes_the_active_roster(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $event = $this->event();
        $this->member();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/events/'.$event->id.'/presensi/activate')
            ->assertOk()
            ->assertJsonPath('data.roster', 1);

        $this->assertDatabaseHas('events', ['id' => $event->id, 'presensi_active' => true]);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/events/'.$event->id.'/presensi')
            ->assertOk()
            ->assertJsonPath('synced', true)
            ->assertJsonPath('roster', 1)
            ->assertJsonPath('checked_in', 0)
            ->assertJsonCount(0, 'records');
    }

    public function test_checkin_is_idempotent_and_can_be_undone(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $event = $this->event(['presensi_active' => true]);
        $member = $this->member();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/events/'.$event->id.'/presensi/checkin', [
                'member_code' => strtolower($member->code),
            ])
            ->assertOk()
            ->assertJsonPath('duplicate', false)
            ->assertJsonPath('data.member.code', $member->code);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/events/'.$event->id.'/presensi/checkin', [
                'member_code' => $member->code,
            ])
            ->assertOk()
            ->assertJsonPath('duplicate', true);

        $this->assertDatabaseCount('attendances', 1);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/events/'.$event->id.'/presensi')
            ->assertOk()
            ->assertJsonPath('checked_in', 1)
            ->assertJsonPath('percent', 100)
            ->assertJsonCount(1, 'records');

        $this->actingAs($admin, 'sanctum')
            ->deleteJson('/api/admin/events/'.$event->id.'/presensi/'.$member->id)
            ->assertOk();

        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_unknown_member_code_is_rejected(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $event = $this->event(['presensi_active' => true]);
        $this->member();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/events/'.$event->id.'/presensi/checkin', [
                'member_code' => 'ARK-999',
            ])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Kode anggota tidak ditemukan di roster.');
    }

    public function test_export_returns_csv_with_checked_in_members(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $event = $this->event(['presensi_active' => true]);
        $member = $this->member();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/events/'.$event->id.'/presensi/checkin', [
                'member_code' => $member->code,
            ])
            ->assertOk();

        $response = $this->actingAs($admin, 'sanctum')
            ->get('/api/admin/events/'.$event->id.'/presensi/export');

        $response->assertOk();
        $response->assertHeader('Content-Type', 'text/csv; charset=utf-8');
        $this->assertStringContainsString($member->code, $response->getContent());
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function event(array $attributes = []): Event
    {
        return Event::create(array_merge([
            'title' => 'Rapat Kerja',
            'slug' => 'rapat-kerja',
            'location' => 'Aula',
            'starts_at' => now()->addDay(),
            'category' => 'internal',
            'attendance_code' => 'ARK-TEST01',
        ], $attributes));
    }

    private function member(): Member
    {
        $period = Period::create([
            'name' => '2026/2027',
            'slug' => '2026-2027',
            'starts_on' => '2026-07-01',
            'ends_on' => '2027-06-30',
            'is_active' => true,
        ]);

        return Member::create([
            'period_id' => $period->id,
            'name' => 'Anggota Uji',
            'slug' => 'anggota-uji',
            'code' => 'ARK-101',
            'class_name' => 'XI MIPA 1',
            'position' => 'Anggota',
            'tier' => 'anggota',
        ]);
    }
}
