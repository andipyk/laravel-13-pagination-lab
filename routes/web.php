<?php

use App\Http\Controllers\PostPaginationController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::controller(PostPaginationController::class)->prefix('posts')->name('posts.')->group(function () {
        Route::get('offset', 'offset')->name('offset');
        Route::get('simple', 'simple')->name('simple');
        Route::get('cursor', 'cursor')->name('cursor');
    });
});

require __DIR__.'/settings.php';
