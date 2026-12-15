<?php

use App\Http\Controllers\Api\Admin\AspirationController;
use App\Http\Controllers\Api\Admin\EventController;
use App\Http\Controllers\Api\Admin\MemberController;
use App\Http\Controllers\Api\Admin\OverviewController;
use App\Http\Controllers\Api\Admin\PostController;
use App\Http\Controllers\Api\Admin\PresensiController;
use App\Http\Controllers\Api\Admin\ProgramController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MeController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\PortalController;
use App\Http\Controllers\Api\RegistrationController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\SuperAdmin\DivisionController as SuperAdminDivisionController;
use App\Http\Controllers\Api\SuperAdmin\FontController as SuperAdminFontController;
use App\Http\Controllers\Api\SuperAdmin\OverviewController as SuperAdminOverviewController;
use App\Http\Controllers\Api\SuperAdmin\PeriodController as SuperAdminPeriodController;
use App\Http\Controllers\Api\SuperAdmin\RegistrationController as SuperAdminRegistrationController;
use App\Http\Controllers\Api\SuperAdmin\SettingsController as SuperAdminSettingsController;
use App\Http\Controllers\Api\SuperAdmin\ShowcaseCardController as SuperAdminShowcaseCardController;
use App\Http\Controllers\Api\SuperAdmin\UserController as SuperAdminUserController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::middleware('cache.public:120')->group(function () {
    Route::get('/settings', [SettingsController::class, 'show']);
    Route::get('/overview', [PortalController::class, 'overview']);
    Route::get('/members', [PortalController::class, 'members']);
    Route::get('/divisions', [PortalController::class, 'divisions']);
    Route::get('/divisions/{slug}', [PortalController::class, 'division']);
    Route::get('/programs', [PortalController::class, 'programs']);
    Route::get('/events', [PortalController::class, 'events']);
    Route::get('/posts', [PortalController::class, 'posts']);
    Route::get('/posts/{post:slug}', [PortalController::class, 'post']);
    Route::get('/aspirations/answered', [PortalController::class, 'answeredAspirations']);
});

Route::post('/aspirations', [PortalController::class, 'storeAspiration'])->middleware('throttle:8,1');
Route::post('/registrations', [RegistrationController::class, 'store'])->middleware('throttle:5,1');
Route::get('/media/{path}', [MediaController::class, 'show'])->where('path', '.*');

Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me/password', [MeController::class, 'updatePassword']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me/presensi', [MeController::class, 'presensi']);

    Route::middleware('role:admin,superadmin')->group(function () {
        Route::post('/media', [MediaController::class, 'store']);
        Route::delete('/media', [MediaController::class, 'destroy']);
    });

    Route::middleware('role:admin,superadmin')->prefix('admin')->group(function () {
        Route::get('/overview', [OverviewController::class, 'index']);

        Route::apiResource('members', MemberController::class);
        Route::apiResource('programs', ProgramController::class);
        Route::apiResource('events', EventController::class);
        Route::apiResource('posts', PostController::class);
        Route::apiResource('aspirations', AspirationController::class)->only(['index', 'update', 'destroy']);

        Route::post('/events/{event}/presensi/activate', [PresensiController::class, 'activate']);
        Route::get('/events/{event}/presensi', [PresensiController::class, 'show']);
        Route::post('/events/{event}/presensi/checkin', [PresensiController::class, 'checkin']);
        Route::delete('/events/{event}/presensi/{member}', [PresensiController::class, 'undo']);
        Route::get('/events/{event}/presensi/export', [PresensiController::class, 'export']);
        Route::post('/events/{event}/presensi/rotate', [EventController::class, 'rotateCode']);
    });

    Route::middleware('role:superadmin')->prefix('superadmin')->group(function () {
        Route::get('/overview', [SuperAdminOverviewController::class, 'index']);
        Route::get('/settings', [SuperAdminSettingsController::class, 'show']);
        Route::put('/settings', [SuperAdminSettingsController::class, 'update']);

        Route::get('/fonts', [SuperAdminFontController::class, 'index']);
        Route::post('/fonts', [SuperAdminFontController::class, 'store']);
        Route::delete('/fonts/{siteFont}', [SuperAdminFontController::class, 'destroy']);

        Route::apiResource('divisions', SuperAdminDivisionController::class)->except(['show']);
        Route::apiResource('showcase-cards', SuperAdminShowcaseCardController::class)->except(['show']);
        Route::apiResource('periods', SuperAdminPeriodController::class)->except(['show']);
        Route::post('/periods/{period}/activate', [SuperAdminPeriodController::class, 'activate']);
        Route::apiResource('users', SuperAdminUserController::class)->except(['show']);
        Route::post('/users/{user}/password', [SuperAdminUserController::class, 'resetPassword']);

        Route::get('/registrations', [SuperAdminRegistrationController::class, 'index']);
        Route::post('/registrations/{registration}/approve', [SuperAdminRegistrationController::class, 'approve']);
        Route::post('/registrations/{registration}/reject', [SuperAdminRegistrationController::class, 'reject']);
    });
});

Route::get('/health', function () {
    $error = null;

    try {
        DB::select('select 1');
        $database = 'ok';
        $status = 200;
    } catch (Throwable $exception) {
        $database = 'error';
        $status = 503;
        $error = mb_substr(preg_replace('/\s+/', ' ', $exception->getMessage()), 0, 240);
    }

    return response()->json([
        'status' => $database === 'ok' ? 'ok' : 'degraded',
        'database' => $database,
        'driver' => config('database.default'),
        'host' => config('database.connections.'.config('database.default').'.host'),
        'error' => $error,
        'app' => 'kabinet-aksara-api',
        'time' => now()->toIso8601String(),
    ], $status);
});
