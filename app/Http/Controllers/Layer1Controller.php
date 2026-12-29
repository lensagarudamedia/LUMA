<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

/** Layer 1 — Leader Workspace (mockup frontend-first, data dari lensagramMock.js) */
class Layer1Controller extends Controller
{
    public function index(): View
    {
        return view('layer1.dashboard');
    }
}
