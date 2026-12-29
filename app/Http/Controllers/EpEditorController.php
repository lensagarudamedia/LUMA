<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

/**
 * EP Slides Editor (Phase 3 — Konva.js, frontend-first).
 * Data slide diambil dari mock (lensagramMock.js) + localStorage;
 * query string ?slide={slideId} untuk deep-link dari Modal Trello.
 */
class EpEditorController extends Controller
{
    public function index(int $planId): View
    {
        return view('ep.editor', [
            'planId' => $planId,
            'planTitle' => 'Editorial Plan',
        ]);
    }
}
