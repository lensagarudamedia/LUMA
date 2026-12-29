<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

/** Layer 3 — Client Detail Board (mockup frontend-first, data dari lensagramMock.js) */
class Layer3Controller extends Controller
{
    public function index(): View
    {
        return view('layer3.client-board');
    }
}
