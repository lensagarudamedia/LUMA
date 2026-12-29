@extends('layouts.app')

@section('title', 'Layer 3 — Papan Detail Klien')

@section('subheader')
    @include('partials.workspace-subheader', [
        'title' => 'Jan & Clift — Ruang Kerja Klien',
        'badge' => 'Layer 3 · Detail Klien (Klien Eksternal)',
        'badgeIcon' => 'folder_open',
        'team' => ['NE', 'LV', 'SK', 'RP'],
        'breadcrumb' => [
            ['label' => 'Layer 1', 'url' => route('layer1.index')],
            ['label' => 'Layer 2', 'url' => route('layer2.index')],
        ],
    ])
@endsection

@section('content')
<div x-data="layer3Board" class="w-full px-page-x pt-lg pb-28">
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-lg items-start">

        {{-- ===== Board 1: Administrasi (Quotation, Invoice, PKS) ===== --}}
        <section aria-labelledby="col-admin"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="material-symbols-outlined text-[19px] text-light-on-board-surface dark:text-dark-on-board-surface" aria-hidden="true">folder_open</span>
                    <h2 id="col-admin" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Administrasi</h2>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                      x-text="adminDocs.length"></span>
            </header>

            <div class="flex flex-col gap-md">
                <template x-for="doc in adminDocs" :key="doc.id">
                    <article @click="openDetail('adminDoc', doc.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="doc.typeLabel"></h3>
                        <div class="flex items-center justify-between mt-sm">
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full" :class="doc.statusPill" x-text="doc.statusLabel"></span>
                            <span class="font-body text-body-sm text-light-text-muted dark:text-dark-board-muted tabular-nums"
                                  x-text="doc.amount ? rupiahCompact(doc.amount) : '—'"></span>
                        </div>
                    </article>
                </template>

                <button type="button" class="w-full flex items-center gap-sm px-md py-sm rounded text-light-text-muted dark:text-dark-board-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-surface-alt hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[17px]" aria-hidden="true">add</span>
                    <span class="font-label text-label-md">Tambah kartu</span>
                </button>
            </div>
        </section>

        {{-- ===== Board 2: Editorial Plan (1 klien = 1 deck EP berkelanjutan) ===== --}}
        <section aria-labelledby="col-ep"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="material-symbols-outlined text-[19px] text-light-on-board-surface dark:text-dark-on-board-surface" aria-hidden="true">view_carousel</span>
                    <h2 id="col-ep" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Editorial Plan</h2>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                      x-text="epCards.length"></span>
            </header>

            <div class="flex flex-col gap-md">
                {{-- Kartu utama EP --}}
                <template x-for="plan in epCards" :key="plan.id">
                    <article @click="openDetail('ep', plan.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="plan.title"></h3>
                        <div class="flex items-center justify-between mt-sm">
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft tabular-nums"
                                  x-text="plan.slideCount + ' slide · ' + plan.taskCount + ' tugas'"></span>
                            <div class="flex items-center gap-xs text-light-text-muted dark:text-dark-board-muted">
                                <span x-show="plan.guideline_url" class="material-symbols-outlined text-[16px]" title="Guideline" aria-hidden="true">menu_book</span>
                                <span x-show="plan.asset_digital_url" class="material-symbols-outlined text-[16px]" title="Asset Digital" aria-hidden="true">cloud</span>
                                <a :href="'/ep/' + plan.id + '/slides'" @click.stop title="Buka Slides Editor"
                                   class="inline-flex items-center gap-xs text-light-primary dark:text-dark-on-primary-soft hover:underline">
                                    <span class="material-symbols-outlined text-[16px]" aria-hidden="true">slideshow</span>
                                    <span class="font-label text-label-sm">Buka Slides Editor</span>
                                </a>
                            </div>
                        </div>
                    </article>
                </template>

                {{-- Kartu pendukung EP (minimal) --}}
                <article @click="openDetail('support', 'jadwal')"
                         class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                    <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card">Kalender Konten Interaktif</h3>
                    <div class="flex items-center justify-between mt-sm">
                        <span class="font-label text-label-sm px-sm py-0.5 rounded-full bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral">
                            Jadwal
                        </span>
                        <span class="material-symbols-outlined text-[16px] text-light-text-muted dark:text-dark-board-muted" aria-hidden="true">calendar_month</span>
                    </div>
                </article>

                <article @click="openDetail('support', 'panduan')"
                         class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                    <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card">Panduan Brand &amp; Copywriting</h3>
                    <div class="flex items-center justify-between mt-sm">
                        <span class="font-label text-label-sm px-sm py-0.5 rounded-full bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral">
                            Panduan
                        </span>
                        <span class="material-symbols-outlined text-[16px] text-light-text-muted dark:text-dark-board-muted" aria-hidden="true">tune</span>
                    </div>
                </article>

                <button type="button" class="w-full flex items-center gap-sm px-md py-sm rounded text-light-text-muted dark:text-dark-board-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-surface-alt hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[17px]" aria-hidden="true">add</span>
                    <span class="font-label text-label-md">Tambah kartu</span>
                </button>
            </div>
        </section>

        {{-- ===== Board 3: Requirement (brief masuk, prioritas, status scope) ===== --}}
        <section aria-labelledby="col-requirement"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="material-symbols-outlined text-[19px] text-light-on-board-surface dark:text-dark-on-board-surface" aria-hidden="true">assignment</span>
                    <h2 id="col-requirement" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Requirement</h2>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                      x-text="requirements.length"></span>
            </header>

            <div class="flex flex-col gap-md">
                <template x-for="requirement in requirements" :key="requirement.id">
                    <article @click="openDetail('requirement', requirement.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="requirement.title"></h3>
                        <div class="flex items-center justify-between mt-sm">
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full"
                                  :class="priorityPillClass(requirement.priority)"
                                  x-text="'Prioritas: ' + priorityLabel(requirement.priority)"></span>
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full" :class="requirement.statusPill" x-text="requirement.statusLabel"></span>
                        </div>
                    </article>
                </template>

                <button type="button" class="w-full flex items-center gap-sm px-md py-sm rounded text-light-text-muted dark:text-dark-board-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-surface-alt hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[17px]" aria-hidden="true">add</span>
                    <span class="font-label text-label-md">Tambah kartu</span>
                </button>
            </div>
        </section>

    </div>
</div>
@endsection
