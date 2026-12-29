<?php

use App\Http\Controllers\Auth\MockAuthController;
use App\Http\Controllers\EpEditorController;
use App\Http\Controllers\Layer1Controller;
use App\Http\Controllers\Layer2Controller;
use App\Http\Controllers\Layer3Controller;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes — Lensagram Hub (Frontend-First / Mockup)
|--------------------------------------------------------------------------
| Tidak ada halaman Register: sistem ini khusus karyawan internal.
*/

Route::redirect('/', '/login');

// ===== Auth (mockup, tanpa database) =====
Route::get('/login', [MockAuthController::class, 'showLogin'])->name('login');
Route::post('/login', [MockAuthController::class, 'mockLogin'])->name('login.submit');
Route::post('/logout', [MockAuthController::class, 'logout'])->name('logout');
Route::view('/lupa-password', 'auth.forgot-password')->name('password.request');
Route::view('/ganti-password', 'auth.reset-password')->name('password.reset');

// ===== Layer 1 — Leader Workspace =====
Route::get('/layer1', [Layer1Controller::class, 'index'])->name('layer1.index');

// ===== Layer 2 — Division Task Tracker =====
Route::get('/layer2', [Layer2Controller::class, 'index'])->name('layer2.index');

// ===== Layer 3 — Client Detail Board =====
Route::get('/layer3', [Layer3Controller::class, 'index'])->name('layer3.index');

// ===== EP Slides Editor (Konva.js, Phase 3) =====
Route::get('/ep/{planId}/slides', [EpEditorController::class, 'index'])->name('ep.slides');
