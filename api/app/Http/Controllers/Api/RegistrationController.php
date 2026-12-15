<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Registration;
use App\Models\User;
use Illuminate\Http\Request;

class RegistrationController extends Controller
{
    public function store(Request $request)
    {
        $payload = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:120'],
            'class_name' => ['required', 'string', 'max:40'],
            'division_id' => ['nullable', 'integer', 'exists:divisions,id'],
            'message' => ['nullable', 'string', 'max:500'],
        ]);

        $email = strtolower(trim($payload['email']));

        if (User::where('email', $email)->exists()) {
            return response()->json([
                'message' => 'Surel ini sudah memiliki akun. Silakan masuk atau hubungi sekretariat.',
            ], 422);
        }

        $pending = Registration::where('email', $email)
            ->where('status', Registration::STATUS_PENDING)
            ->exists();

        if ($pending) {
            return response()->json([
                'message' => 'Pendaftaran dengan surel ini sedang menunggu persetujuan superadmin.',
            ], 422);
        }

        $registration = Registration::create([
            'name' => trim($payload['name']),
            'email' => $email,
            'class_name' => trim($payload['class_name']),
            'division_id' => $payload['division_id'] ?? null,
            'message' => $payload['message'] ?? null,
            'status' => Registration::STATUS_PENDING,
        ]);

        return response()->json([
            'message' => 'Pendaftaran terkirim. Tunggu persetujuan superadmin; akun dan kata sandi dikirim ke surel Anda.',
            'data' => $registration->present(),
        ], 201);
    }
}
