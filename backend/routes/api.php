<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DamageReportController;
use App\Http\Controllers\Api\FamilyProfileController;
use App\Http\Controllers\Api\SafetyLinkController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
    Route::post('/safety-confirmations', [SafetyLinkController::class, 'confirm'])
        ->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/user', [AuthController::class, 'user']);
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/family-profile', [FamilyProfileController::class, 'show']);
        Route::put('/family-profile', [FamilyProfileController::class, 'update']);

        Route::get('/safety-links', [SafetyLinkController::class, 'index']);
        Route::post('/safety-links', [SafetyLinkController::class, 'store'])
            ->middleware('throttle:5,1');

        Route::get('/damage-reports', [DamageReportController::class, 'index']);
        Route::post('/damage-reports', [DamageReportController::class, 'store']);

        Route::prefix('admin')
            ->middleware(EnsureUserIsAdmin::class)
            ->group(function () {
                Route::get('/dashboard', [DamageReportController::class, 'adminDashboard']);
                Route::get('/damage-reports', [DamageReportController::class, 'adminIndex']);
                Route::get('/damage-reports/{damageReport}', [DamageReportController::class, 'adminShow']);
                Route::get('/damage-reports/{damageReport}/photo', [DamageReportController::class, 'adminPhoto']);
                Route::patch('/damage-reports/{damageReport}/status', [DamageReportController::class, 'updateStatus']);
            });
    });
});
