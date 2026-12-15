<?php

namespace App\Providers;

use App\Models\Aspiration;
use App\Models\Division;
use App\Models\Event;
use App\Models\Member;
use App\Models\Period;
use App\Models\Post;
use App\Models\Program;
use App\Models\ShowcaseCard;
use App\Models\SiteFont;
use App\Models\SiteSetting;
use App\Services\PresensiClient;
use App\Support\PortalCache;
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
        $models = [
            Aspiration::class,
            Division::class,
            Event::class,
            Member::class,
            Period::class,
            Post::class,
            Program::class,
            ShowcaseCard::class,
            SiteFont::class,
            SiteSetting::class,
        ];

        foreach ($models as $model) {
            $model::saved(fn () => PortalCache::forget());
            $model::deleted(fn () => PortalCache::forget());
        }
    }
}
