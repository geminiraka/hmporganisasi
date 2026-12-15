<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CachePublicResponse
{
    public function handle(Request $request, Closure $next, int $seconds = 120): Response
    {
        $response = $next($request);

        $eligible = $request->isMethod('GET')
            && $response->isSuccessful()
            && ! $request->headers->has('Authorization');

        if ($eligible) {
            $response->headers->set(
                'Cache-Control',
                "public, max-age=0, s-maxage={$seconds}, stale-while-revalidate=".($seconds * 3),
            );
        }

        return $response;
    }
}
