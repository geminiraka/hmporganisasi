<?php

namespace App\Services;

use App\Models\Event;
use App\Models\Member;
use Illuminate\Support\Facades\Http;

class PresensiClient
{
    public function __construct(
        private readonly string $baseUrl,
        private readonly string $token,
    ) {}

    /**
     * @return array{ok: bool, status: int, data: array}
     */
    public function sync(Event $event): array
    {
        $members = Member::with('division')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Member $member) => [
                'id' => $member->id,
                'code' => $member->code,
                'name' => $member->name,
                'division' => $member->division?->name ?: 'Pengurus inti',
                'position' => $member->position,
            ])->all();

        return $this->send('post', '/v1/roster', [
            'event' => [
                'code' => $event->attendance_code,
                'title' => $event->title,
                'starts_at' => $event->starts_at?->toIso8601String(),
            ],
            'members' => $members,
        ]);
    }

    public function checkin(Event $event, string $memberCode): array
    {
        return $this->send('post', '/v1/checkin', [
            'event_code' => $event->attendance_code,
            'member_code' => $memberCode,
            'method' => 'kode',
        ]);
    }

    public function records(Event $event): array
    {
        return $this->send('get', '/v1/events/'.$event->attendance_code.'/records');
    }

    public function undo(Event $event, int $memberId): array
    {
        return $this->send('delete', '/v1/events/'.$event->attendance_code.'/checkin/'.$memberId);
    }

    public function export(Event $event): array
    {
        try {
            $response = Http::withHeaders($this->headers())
                ->timeout(8)
                ->get($this->baseUrl.'/v1/events/'.$event->attendance_code.'/export');

            return [
                'ok' => $response->successful(),
                'status' => $response->status(),
                'body' => $response->body(),
                'data' => [],
            ];
        } catch (\Throwable $exception) {
            return ['ok' => false, 'status' => 503, 'body' => '', 'data' => ['message' => $exception->getMessage()]];
        }
    }

    private function send(string $method, string $path, array $payload = []): array
    {
        try {
            $request = Http::withHeaders($this->headers())
                ->acceptJson()
                ->timeout(8);

            $response = $payload === []
                ? $request->{$method}($this->baseUrl.$path)
                : $request->{$method}($this->baseUrl.$path, $payload);

            return [
                'ok' => $response->successful(),
                'status' => $response->status(),
                'data' => $response->json() ?? [],
            ];
        } catch (\Throwable $exception) {
            return [
                'ok' => false,
                'status' => 503,
                'data' => [
                    'message' => 'Layanan presensi tidak dapat dihubungi. Jalankan layanan Go di port 8081.',
                    'detail' => $exception->getMessage(),
                ],
            ];
        }
    }

    private function headers(): array
    {
        return ['X-Service-Token' => $this->token];
    }
}
