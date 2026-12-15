<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Mail\PasswordChanged;
use App\Models\Member;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Throwable;

class UserController extends Controller
{
    private const ROLES = ['superadmin', 'admin', 'pengurus', 'dosen', 'anggota'];

    public function index()
    {
        $users = User::with('member.division')
            ->select(['id', 'name', 'email', 'role', 'created_at', 'password_changed_at'])
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $users->map(fn (User $user) => $this->present($user)),
        ]);
    }

    public function store(Request $request)
    {
        $payload = $this->validated($request);
        $member = $this->resolveMember($payload['member_id'] ?? null);

        $user = DB::transaction(function () use ($payload, $member) {
            $user = User::create([
                'name' => $payload['name'],
                'email' => $payload['email'],
                'password' => Hash::make($payload['password']),
                'role' => $payload['role'],
            ]);

            if ($member) {
                $member->update(['user_id' => $user->id]);
            }

            return $user;
        });

        return response()->json([
            'message' => 'Akun pengguna dibuat.',
            'data' => $this->present($user->load('member.division')),
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $payload = $this->validated($request, $user);
        $member = $this->resolveMember($payload['member_id'] ?? null, $user);

        if ($request->user()->is($user) && $payload['role'] !== 'superadmin') {
            return response()->json([
                'message' => 'Tidak bisa menurunkan peran akun sendiri.',
            ], 422);
        }

        $this->guardLastSuperAdmin($user, $payload['role']);

        DB::transaction(function () use ($user, $payload, $member) {
            $user->update([
                'name' => $payload['name'],
                'email' => $payload['email'],
                'role' => $payload['role'],
                ...($payload['password']
                    ? ['password' => $payload['password'], 'password_changed_at' => now()]
                    : []),
            ]);

            Member::where('user_id', $user->id)
                ->when($member, fn ($query) => $query->whereKeyNot($member->id))
                ->update(['user_id' => null]);

            if ($member) {
                $member->update(['user_id' => $user->id]);
            }
        });

        return response()->json([
            'message' => 'Akun pengguna diperbarui.',
            'data' => $this->present($user->refresh()->load('member.division')),
        ]);
    }

    public function resetPassword(Request $request, User $user)
    {
        $payload = $request->validate([
            'password' => ['sometimes', 'nullable', 'string', 'min:8', 'max:100'],
        ]);

        $isSelf = $request->user()->is($user);
        $plainPassword = $payload['password'] ?? Str::password(12, symbols: false);

        $user->update([
            'password' => $plainPassword,
            'password_changed_at' => now(),
        ]);

        if ($isSelf) {
            $currentTokenId = $request->user()->currentAccessToken()?->id;
            $user->tokens()
                ->when($currentTokenId, fn ($query) => $query->whereKeyNot($currentTokenId))
                ->delete();
        } else {
            $user->tokens()->delete();
        }

        $loginUrl = rtrim((string) (env('FRONTEND_URL') ?: config('app.url')), '/').'/masuk';
        $mailSent = false;

        if (filled($user->email)) {
            try {
                Mail::to($user->email)->send(new PasswordChanged(
                    recipientName: $user->name,
                    recipientEmail: $user->email,
                    newPassword: $plainPassword,
                    loginUrl: $loginUrl,
                ));
                $mailSent = true;
            } catch (Throwable $exception) {
                report($exception);
            }
        }

        return response()->json([
            'message' => $mailSent
                ? 'Kata sandi diperbarui dan dikirim ke surel pengguna.'
                : 'Kata sandi diperbarui, tetapi surel gagal dikirim. Sampaikan sandi berikut secara langsung.',
            'data' => [
                'user' => $this->present($user->refresh()->load('member.division')),
                'email_sent' => $mailSent,
                'temporary_password' => $mailSent ? null : $plainPassword,
            ],
        ]);
    }

    public function destroy(Request $request, User $user)
    {
        if ($request->user()->is($user)) {
            return response()->json([
                'message' => 'Tidak bisa menghapus akun sendiri.',
            ], 422);
        }

        $this->guardLastSuperAdmin($user, null);

        $user->delete();

        return response()->json(['message' => 'Akun pengguna dihapus.']);
    }

    /**
     * @return array<string, mixed>
     */
    private function present(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'member' => $user->member ? [
                'id' => $user->member->id,
                'name' => $user->member->name,
                'code' => $user->member->code,
                'division' => $user->member->division?->short_name,
            ] : null,
            'created_at' => $user->created_at?->toIso8601String(),
            'password_changed_at' => $user->password_changed_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?User $user = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:120', Rule::unique('users', 'email')->ignore($user?->id)],
            'password' => [$user ? 'nullable' : 'required', 'string', 'min:8', 'max:100'],
            'role' => ['required', Rule::in(self::ROLES)],
            'member_id' => ['nullable', 'integer', 'exists:members,id'],
        ]);
    }

    private function resolveMember(?int $memberId, ?User $user = null): ?Member
    {
        if (! $memberId) {
            return null;
        }

        $member = Member::findOrFail($memberId);

        if ($member->user_id && $member->user_id !== $user?->id) {
            abort(response()->json([
                'message' => 'Anggota tersebut sudah terhubung ke akun lain.',
            ], 422));
        }

        return $member;
    }

    private function guardLastSuperAdmin(User $user, ?string $nextRole): void
    {
        if ($user->role !== 'superadmin' || $nextRole === 'superadmin') {
            return;
        }

        $remaining = User::where('role', 'superadmin')->whereKeyNot($user->id)->count();

        if ($remaining === 0) {
            abort(response()->json([
                'message' => 'Harus ada minimal satu akun superadmin.',
            ], 422));
        }
    }
}
