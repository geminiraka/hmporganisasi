<?php

namespace Database\Seeders;

use App\Models\Member;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AccountSeeder extends Seeder
{
    private const DEMO_EMAILS = [
        'superadmin@kabinetaksara.sch.id',
        'admin@kabinetaksara.sch.id',
        'ketua@kabinetaksara.sch.id',
        'anggota@kabinetaksara.sch.id',
    ];

    /**
     * @var array<int, array{name: string, email: string, role: string, member: string|null}>
     */
    private const ACCOUNTS = [
        ['name' => 'Super Admin', 'email' => 'superadmin@hmpppkn.ac.id', 'role' => 'superadmin', 'member' => null],
        ['name' => 'Admin Sekretariat', 'email' => 'sekretariat@hmpppkn.ac.id', 'role' => 'admin', 'member' => 'ARK-003'],
        ['name' => 'Ketua HMPP PPKn', 'email' => 'ketua@hmpppkn.ac.id', 'role' => 'pengurus', 'member' => 'ARK-001'],
        ['name' => 'Dosen Pembina', 'email' => 'dosen@hmpppkn.ac.id', 'role' => 'dosen', 'member' => 'ARK-007'],
        ['name' => 'Anggota', 'email' => 'anggota@hmpppkn.ac.id', 'role' => 'anggota', 'member' => 'ARK-109'],
    ];

    public function run(): void
    {
        $password = (string) env('SEED_ACCOUNT_PASSWORD', '');

        if ($password === '') {
            $password = Str::password(20);
            $this->command?->warn("SEED_ACCOUNT_PASSWORD kosong. Kata sandi sementara: {$password}");
        }

        DB::transaction(function () use ($password): void {
            $demoUsers = User::whereIn('email', self::DEMO_EMAILS)->get();

            Member::whereIn('user_id', $demoUsers->pluck('id'))->update(['user_id' => null]);

            foreach ($demoUsers as $demoUser) {
                $demoUser->tokens()->delete();
                $demoUser->delete();
            }

            foreach (self::ACCOUNTS as $account) {
                $user = User::updateOrCreate(
                    ['email' => $account['email']],
                    [
                        'name' => $account['name'],
                        'role' => $account['role'],
                        'password' => Hash::make($password),
                    ],
                );

                if (! $account['member']) {
                    continue;
                }

                $member = Member::where('code', $account['member'])->first();

                if ($member && $member->user_id === null) {
                    $member->update(['user_id' => $user->id]);
                }
            }
        });

        $this->command?->info('Akun awal: '.implode(', ', array_column(self::ACCOUNTS, 'email')));
    }
}
