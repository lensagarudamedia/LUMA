<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;
use Illuminate\View\View;

/**
 * Autentikasi mockup (frontend-first) — TANPA database.
 * Form login & tombol cepat peran menyimpan sesi mock lalu me-redirect
 * ke layer yang sesuai: Leader → Layer 1, Marketing → Layer 3, PIC Divisi → Layer 2.
 */
class MockAuthController extends Controller
{
    public function showLogin(): View
    {
        return view('auth.login');
    }

    public function mockLogin(Request $request): RedirectResponse
    {
        $role = (string) $request->input('role', 'leader');

        if (! in_array($role, ['leader', 'marketing', 'pic'], true)) {
            $role = 'leader';
        }

        Session::put('mockUser', [
            'name' => $request->input('email') ?: 'staf@lensagram.id',
            'system_role' => $role === 'leader' ? 'leader' : 'staff',
            'mock_role' => $role,
        ]);

        return redirect(match ($role) {
            'marketing' => route('layer3.index'),
            'pic' => route('layer2.index'),
            default => route('layer1.index'),
        });
    }

    public function logout(): RedirectResponse
    {
        Session::forget('mockUser');

        return redirect()->route('login');
    }
}
