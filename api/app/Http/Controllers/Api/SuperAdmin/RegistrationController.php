<?php

namespace App\Http\Controllers\Api\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Mail\AccountApproved;
use App\Models\Registration;
use App\Models\User;
use App\Support\PortalCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Throwable;

class RegistrationController extends Controller
{
    private const ROLES = ['superadmin', 'admin', 'pengurus', 'dosen', 'anggota'];

    private const ROLE_LABELS = [
        'superadmin' => 'Superadmin',
        'admin' => 'Admin sekretariat',
        'pengurus' => 'Pengurus',
        'dosen' => 'Dosen pembina',
        'anggota' => 'Anggota',
    ];

    public function index(Request $request)
    {
        $query = Registration::with(['division', 'user'])
            ->when($request->filled('status'), fn ($builder) => $builder->where('status', $request->string('status')))
            ->when($request->filled('q'), function ($builder) use ($request) {
                $term = '%'.$request->string('q')->trim().'%';
                $builder->where(fn ($inner) => $inner
                    ->where('name', 'like', $term)
                    ->orWhere('email', 'like', $term)
                    ->orWhere('class_name', 'like', $term));
            })
            ->orderByRaw("CASE status WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END")
            ->orderByDesc('created_at');

        return response()->json([
            'data' => $query->get()->map(fn (Registration $registration) => $registration->present()),
        ]);
    }

    public function approve(Request $request, Registration $registration)
    {
        if ($registration->status !== Registration::STATUS_PENDING) {
            return response()->json([
                'message' => 'Pendaftaran ini sudah diproses.',
            ], 422);
        }

        $payload = $request->validate([
            'role' => ['sometimes', Rule::in(self::ROLES)],
            'password' => ['sometimes', 'nullable', 'string', 'min:8', 'max:100'],
        ]);

        $role = $payload['role'] ?? 'anggota';

        $emailTaken = User::where('email', $registration->email)->exists();

        if ($emailTaken) {
            return response()->json([
                'message' => 'Surel ini sudah dipakai akun lain. Tolak pendaftaran atau gunakan surel berbeda.',
            ], 422);
        }

        $plainPassword = $payload['password'] ?? Str::password(12, symbols: false);

        $user = DB::transaction(function () use ($registration, $request, $role, $plainPassword) {
            $user = User::create([
                'name' => $registration->name,
                'email' => $registration->email,
                'password' => $plainPassword,
                'role' => $role,
            ]);

            $registration->update([
                'status' => Registration::STATUS_APPROVED,
                'user_id' => $user->id,
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'rejection_reason' => null,
            ]);

            return $user;
        });

        PortalCache::forget();

        $loginUrl = rtrim((string) (env('FRONTEND_URL') ?: config('app.url')), '/').'/masuk';
        $roleLabel = self::ROLE_LABELS[$role] ?? ucfirst($role);
        $mailSent = true;

        try {
            Mail::to($user->email)->send(new AccountApproved(
                recipientName: $user->name,
                recipientEmail: $user->email,
                plainPassword: $plainPassword,
                roleLabel: $roleLabel,
                loginUrl: $loginUrl,
            ));
        } catch (Throwable $exception) {
            $mailSent = false;
            report($exception);
        }

        return response()->json([
            'message' => $mailSent
                ? 'Pendaftaran disetujui. Akun dan kata sandi sudah dikirim ke surel pendaftar.'
                : 'Pendaftaran disetujui, tetapi surel gagal dikirim. Sampaikan kata sandi berikut secara langsung.',
            'data' => [
                'registration' => $registration->refresh()->present(),
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                ],
                'email_sent' => $mailSent,
                'temporary_password' => $mailSent ? null : $plainPassword,
            ],
        ]);
    }

    public function reject(Request $request, Registration $registration)
    {
        if ($registration->status !== Registration::STATUS_PENDING) {
            return response()->json([
                'message' => 'Pendaftaran ini sudah diproses.',
            ], 422);
        }

        $payload = $request->validate([
            'reason' => ['nullable', 'string', 'max:200'],
        ]);

        $registration->update([
            'status' => Registration::STATUS_REJECTED,
            'rejection_reason' => $payload['reason'] ?? null,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        return response()->json([
            'message' => 'Pendaftaran ditolak.',
            'data' => $registration->refresh()->present(),
        ]);
    }
}
