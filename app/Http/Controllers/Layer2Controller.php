<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

/** Layer 2 — Division Task Tracker (mockup frontend-first, data dari lensagramMock.js) */
class Layer2Controller extends Controller
{
    public function index(): View
    {
        return view('layer2.tracker');
    }
}
