<?php

namespace App\Providers;

use App\Services\PresensiClient;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(PresensiClient::class, fn () => new PresensiClient(
            config('services.presensi.url'),
            config('services.presensi.token'),
        ));
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
