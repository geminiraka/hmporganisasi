<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\Period;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MemberCodeTest extends TestCase
{
    use RefreshDatabase;

    public function test_automatic_member_code_skips_existing_codes(): void
    {
        $user = User::factory()->create(['role' => 'admin']);
        $period = $this->activePeriod();

        foreach (range(101, 139) as $number) {
            Member::create([
                'period_id' => $period->id,
                'name' => 'Anggota '.$number,
                'slug' => 'anggota-'.$number,
                'code' => 'ARK-'.$number,
                'class_name' => 'XI MIPA 1',
                'position' => 'Anggota',
                'tier' => 'anggota',
            ]);
        }

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/admin/members', [
                'name' => 'Pengurus Baru',
                'class_name' => 'VII A',
                'position' => 'Wakil',
                'tier' => 'anggota',
            ])
            ->assertCreated()
            ->assertJsonPath('data.code', 'ARK-140');

        $this->assertDatabaseHas('members', ['code' => 'ARK-140']);
    }

    public function test_automatic_member_code_starts_from_ark_101(): void
    {
        $user = User::factory()->create(['role' => 'admin']);
        $this->activePeriod();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/admin/members', [
                'name' => 'Anggota Pertama',
                'class_name' => 'X MIPA 2',
                'position' => 'Anggota',
                'tier' => 'anggota',
            ])
            ->assertCreated()
            ->assertJsonPath('data.code', 'ARK-101');
    }

    public function test_editing_a_member_without_a_code_keeps_the_existing_code(): void
    {
        $user = User::factory()->create(['role' => 'admin']);
        $period = $this->activePeriod();
        $member = Member::create([
            'period_id' => $period->id,
            'name' => 'Anggota Lama',
            'slug' => 'anggota-lama',
            'code' => 'ARK-777',
            'class_name' => 'XI MIPA 1',
            'position' => 'Anggota',
            'tier' => 'anggota',
        ]);

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/admin/members/'.$member->id, [
                'name' => 'Anggota Lama',
                'class_name' => 'XI MIPA 1',
                'position' => 'Anggota',
                'tier' => 'anggota',
                'code' => '',
            ])
            ->assertOk()
            ->assertJsonPath('data.code', 'ARK-777');

        $this->assertDatabaseHas('members', ['id' => $member->id, 'code' => 'ARK-777']);
    }

    private function activePeriod(): Period
    {
        return Period::create([
            'name' => '2026/2027',
            'slug' => '2026-2027',
            'starts_on' => '2026-07-01',
            'ends_on' => '2027-06-30',
            'is_active' => true,
        ]);
    }
}
