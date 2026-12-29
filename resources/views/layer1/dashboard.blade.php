@extends('layouts.app')

@section('title', 'Layer 1 — Ruang Kerja Leader')

@section('subheader')
    @include('partials.workspace-subheader', [
        'title' => 'Ruang Kerja Lensagram',
        'badge' => 'Layer 1 · Leader (Rahasia)',
        'badgeIcon' => 'lock',
        'team' => ['LM', 'RP', 'LV', 'NE'],
    ])
@endsection

@section('content')
<div x-data="layer1Workspace" class="w-full px-page-x pt-lg pb-28">
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-lg items-start">

        {{-- ===== Kolom 1: Papan Rahasia ===== --}}
        <section aria-labelledby="col-confidential"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="material-symbols-outlined text-[19px] text-light-on-board-surface dark:text-dark-on-board-surface" aria-hidden="true">lock</span>
                    <h2 id="col-confidential" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Papan Rahasia</h2>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                      x-text="confidentialBoards.length"></span>
            </header>

            <div class="flex flex-col gap-md">
                <template x-for="board in confidentialBoards" :key="board.id">
                    <article @click="openDetail('board', board.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="board.title"></h3>
                        <div class="flex items-center justify-between mt-sm">
                            <div class="flex items-center -space-x-1.5">
                                <template x-for="owner in board.owners" :key="owner">
                                    <span class="w-6 h-6 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft ring-2 ring-light-surface dark:ring-dark-board-card inline-flex items-center justify-center">
                                        <span class="font-label text-label-sm" x-text="owner"></span>
                                    </span>
                                </template>
                            </div>
                            <span class="font-body text-body-sm text-light-text-muted dark:text-dark-board-muted tabular-nums" x-text="board.meta"></span>
                        </div>
                    </article>
                </template>

                <button type="button" class="w-full flex items-center gap-sm px-md py-sm rounded text-light-text-muted dark:text-dark-board-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-surface-alt hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[17px]" aria-hidden="true">add</span>
                    <span class="font-label text-label-md">Tambah kartu</span>
                </button>
            </div>
        </section>

        {{-- ===== Kolom 2: Semua Klien — Eksternal ===== --}}
        <section aria-labelledby="col-external"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="material-symbols-outlined text-[19px] text-light-on-board-surface dark:text-dark-on-board-surface" aria-hidden="true">public</span>
                    <h2 id="col-external" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Semua Klien — Eksternal</h2>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                      x-text="externalClients.length"></span>
            </header>

            <div class="flex flex-col gap-md">
                <template x-for="client in externalClients" :key="client.id">
                    <article @click="openDetail('client', client.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="client.name"></h3>
                        <div class="flex items-center justify-between mt-sm">
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full"
                                  :class="statusPillClass(client.aggregateStatus)"
                                  x-text="statusLabel(client.aggregateStatus)"></span>
                            <span class="font-body text-body-sm text-light-text-muted dark:text-dark-board-muted tabular-nums"
                                  x-text="client.counts.total + ' tugas'"></span>
                        </div>
                    </article>
                </template>

                <button type="button" class="w-full flex items-center gap-sm px-md py-sm rounded text-light-text-muted dark:text-dark-board-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-surface-alt hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[17px]" aria-hidden="true">add</span>
                    <span class="font-label text-label-md">Tambah kartu</span>
                </button>
            </div>
        </section>

        {{-- ===== Kolom 3: Semua Klien — Grup Internal ===== --}}
        <section aria-labelledby="col-internal"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="material-symbols-outlined text-[19px] text-light-on-board-surface dark:text-dark-on-board-surface" aria-hidden="true">apartment</span>
                    <h2 id="col-internal" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Semua Klien — Grup Internal</h2>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                      x-text="internalClients.length"></span>
            </header>

            <div class="flex flex-col gap-md">
                <template x-for="client in internalClients" :key="client.id">
                    <article @click="openDetail('client', client.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <div class="flex items-center justify-between gap-sm">
                            <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="client.name"></h3>
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft">
                                Internal
                            </span>
                        </div>
                        <div class="flex items-center justify-between mt-sm">
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full"
                                  :class="statusPillClass(client.aggregateStatus)"
                                  x-text="statusLabel(client.aggregateStatus)"></span>
                            <span class="font-body text-body-sm text-light-text-muted dark:text-dark-board-muted tabular-nums"
                                  x-text="client.counts.active + ' tugas aktif'"></span>
                        </div>
                    </article>
                </template>

                <button type="button" class="w-full flex items-center gap-sm px-md py-sm rounded text-light-text-muted dark:text-dark-board-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-surface-alt hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[17px]" aria-hidden="true">add</span>
                    <span class="font-label text-label-md">Tambah kartu</span>
                </button>
            </div>
        </section>

        {{-- ===== Kolom 4: Snapshot Divisi ===== --}}
        <section aria-labelledby="col-division"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="material-symbols-outlined text-[19px] text-light-on-board-surface dark:text-dark-on-board-surface" aria-hidden="true">monitoring</span>
                    <h2 id="col-division" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Snapshot Divisi</h2>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                      x-text="divisionSnapshots.length"></span>
            </header>

            <div class="flex flex-col gap-md">
                <template x-for="division in divisionSnapshots" :key="division.division_id">
                    <article @click="openDetail('division', division.division_id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <div class="flex items-center justify-between">
                            <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="division.name"></h3>
                            <span class="font-label text-label-md text-light-on-surface dark:text-dark-on-board-card tabular-nums"
                                  x-text="division.percent + '%'"></span>
                        </div>
                        <div class="w-full h-2 rounded-full bg-light-board-surface-alt dark:bg-dark-board-surface-alt overflow-hidden mt-sm" role="progressbar"
                             :aria-valuenow="division.percent" aria-valuemin="0" aria-valuemax="100">
                            <div class="h-full rounded-full bg-calm-indigo transition-all duration-surface-enter" :style="'width: ' + division.percent + '%'"></div>
                        </div>
                        <p class="font-body text-body-sm text-light-text-muted dark:text-dark-board-muted tabular-nums mt-sm"
                           x-text="division.done + ' / ' + division.total + ' ' + division.unit"></p>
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
