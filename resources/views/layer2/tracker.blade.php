@extends('layouts.app')

@section('title', 'Layer 2 — Pelacak Tugas Divisi')

@section('subheader')
    @include('partials.workspace-subheader', [
        'title' => 'Ruang Kerja Divisi',
        'badge' => 'Layer 2 · Pelacak Tugas (Scope Terisolasi)',
        'badgeIcon' => 'dashboard',
        'team' => ['LV', 'RP', 'SK', 'NE'],
    ])
@endsection

@section('content')
<div x-data="layer2Tracker" class="w-full px-page-x pt-lg pb-28 flex flex-col gap-lg">

    {{-- ===== Split tegas: Klien Eksternal vs Klien Grup Internal ===== --}}
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-lg items-start">

        {{-- Subbagian A: Klien Eksternal --}}
        <section aria-labelledby="scope-external"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="w-2.5 h-2.5 rounded-full bg-calm-indigo" aria-hidden="true"></span>
                    <h2 id="scope-external" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Klien Eksternal</h2>
                    <span class="font-label text-label-sm px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft tabular-nums"
                          x-text="externalClients.length + ' Aktif'"></span>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Cakupan Video &amp; Grafis</span>
            </header>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <template x-for="client in externalClients" :key="client.id">
                    <article @click="openDetail('client', client.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="client.name"></h3>
                        <div class="w-full h-2 rounded-full bg-light-board-surface-alt dark:bg-dark-board-surface-alt overflow-hidden mt-sm" role="progressbar"
                             :aria-valuenow="client.percent" aria-valuemin="0" aria-valuemax="100">
                            <div class="h-full rounded-full bg-calm-indigo transition-all duration-surface-enter" :style="'width: ' + client.percent + '%'"></div>
                        </div>
                        <p class="font-body text-body-sm text-light-text-muted dark:text-dark-board-muted tabular-nums mt-sm"
                           x-text="client.taskCount + ' tugas · ' + client.percent + '% selesai'"></p>
                    </article>
                </template>
            </div>
        </section>

        {{-- Subbagian B: Klien Grup Internal --}}
        <section aria-labelledby="scope-internal"
                 class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">
            <header class="flex items-center justify-between mb-md">
                <div class="flex items-center gap-sm">
                    <span class="w-2.5 h-2.5 rounded-full bg-light-on-status-complete dark:bg-dark-on-status-complete" aria-hidden="true"></span>
                    <h2 id="scope-internal" class="font-title text-title-lg text-light-on-board-surface dark:text-dark-on-board-surface">Klien Grup Internal</h2>
                    <span class="font-label text-label-sm px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft tabular-nums"
                          x-text="internalClients.length + ' Brand'"></span>
                </div>
                <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Merek Grup Internal</span>
            </header>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <template x-for="client in internalClients" :key="client.id">
                    <article @click="openDetail('client', client.id)"
                             class="cursor-pointer rounded-md bg-light-surface dark:bg-dark-board-card border border-light-board-border dark:border-dark-board-column-border p-md hover:border-calm-indigo/50 hover:shadow-card transition-all duration-state-change">
                        <div class="flex items-center justify-between gap-sm">
                            <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-board-card" x-text="client.name"></h3>
                            <span class="font-label text-label-sm px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft">
                                Internal
                            </span>
                        </div>
                        <div class="w-full h-2 rounded-full bg-light-board-surface-alt dark:bg-dark-board-surface-alt overflow-hidden mt-sm" role="progressbar"
                             :aria-valuenow="client.percent" aria-valuemin="0" aria-valuemax="100">
                            <div class="h-full rounded-full bg-calm-indigo transition-all duration-surface-enter" :style="'width: ' + client.percent + '%'"></div>
                        </div>
                        <p class="font-body text-body-sm text-light-text-muted dark:text-dark-board-muted tabular-nums mt-sm"
                           x-text="client.taskCount + ' tugas · ' + client.percent + '% selesai'"></p>
                    </article>
                </template>
            </div>
        </section>

    </div>

    {{-- ===== Pelacak Tugas Divisi ===== --}}
    <section id="pelacak-tugas" aria-labelledby="tracker-title"
             class="rounded-lg bg-light-board-surface/95 dark:bg-dark-board-surface/95 border border-light-board-border dark:border-dark-board-border p-lg transition-colors duration-state-change">

        <header class="flex flex-wrap items-center justify-between gap-md mb-md">
            <div>
                <h2 id="tracker-title" class="font-headline text-headline-md text-light-on-board-surface dark:text-dark-on-board-surface">Pelacak Tugas Divisi</h2>
                <p class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted mt-xs">
                    Klik baris tugas untuk membuka detail &amp; thread revisi.
                </p>
            </div>
            <button type="button"
                    class="inline-flex items-center gap-sm px-md py-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:opacity-90 transition-opacity duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">add_task</span>
                <span class="font-label text-label-md">Buat Tugas Manual</span>
            </button>
        </header>

        {{-- Filter chips: divisi --}}
        <div class="flex flex-wrap items-center gap-sm mb-sm">
            <span class="material-symbols-outlined text-[17px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">dashboard_customize</span>
            <template x-for="chip in divisionChips" :key="chip.value">
                <button type="button" @click="divisionFilter = chip.value"
                        class="font-label text-label-md px-md py-xs rounded-full border transition-colors duration-state-change"
                        :class="divisionFilter === chip.value
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                            : 'bg-light-surface dark:bg-dark-surface text-light-text-muted dark:text-dark-text-muted border-light-board-border dark:border-dark-border hover:text-light-on-surface dark:hover:text-dark-on-surface'"
                        x-text="chip.label"></button>
            </template>
        </div>

        {{-- Filter chips: status (4 status, tanpa in_progress) --}}
        <div class="flex flex-wrap items-center gap-sm mb-md">
            <span class="material-symbols-outlined text-[17px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">filter_alt</span>
            <template x-for="chip in statusChips" :key="chip.value">
                <button type="button" @click="statusFilter = chip.value"
                        class="font-label text-label-md px-md py-xs rounded-full border transition-colors duration-state-change"
                        :class="statusFilter === chip.value
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent'
                            : 'bg-light-surface dark:bg-dark-surface text-light-text-muted dark:text-dark-text-muted border-light-board-border dark:border-dark-border hover:text-light-on-surface dark:hover:text-dark-on-surface'"
                        x-text="chip.label"></button>
            </template>
        </div>

        {{-- Tabel tugas --}}
        <div class="overflow-x-auto rounded-md border border-light-board-border dark:border-dark-border">
            <table class="w-full text-left border-collapse">
                <thead>
                    <tr class="bg-light-board-surface dark:bg-dark-surface-subtle border-b border-light-board-border dark:border-dark-border">
                        <th scope="col" class="py-sm px-lg"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Nama Tugas &amp; Sumber</span></th>
                        <th scope="col" class="py-sm px-md"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Scope</span></th>
                        <th scope="col" class="py-sm px-md"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Klien / Proyek</span></th>
                        <th scope="col" class="py-sm px-md"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Prioritas</span></th>
                        <th scope="col" class="py-sm px-md"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">PIC</span></th>
                        <th scope="col" class="py-sm px-md"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Status</span></th>
                        <th scope="col" class="py-sm px-md"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Tanggal</span></th>
                        <th scope="col" class="py-sm px-lg text-right"><span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Hasil</span></th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-light-board-border dark:divide-dark-border">
                    <template x-for="task in filteredTasks" :key="task.id">
                        <tr @click="openDetail('task', task.id)"
                            class="hover:bg-light-primary-soft/50 dark:hover:bg-dark-primary-soft/40 cursor-pointer transition-colors duration-state-change">
                            <td class="py-md px-lg">
                                <div class="flex flex-col gap-xs">
                                    <span class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface" x-text="task.title"></span>
                                    <div class="inline-flex items-center gap-xs">
                                        <span class="font-label text-label-sm px-sm py-0.5 rounded-sm bg-light-board-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border text-light-text-muted dark:text-dark-text-muted whitespace-nowrap"
                                              x-text="task.source_type === 'editorial_plan' ? 'Dari EP' : 'Manual'"></span>
                                        <span x-show="task.source_type === 'editorial_plan'" x-cloak
                                              class="material-symbols-outlined text-[14px] text-light-primary dark:text-dark-on-primary-soft" aria-hidden="true">open_in_new</span>
                                        <span x-show="task.commentCount > 0" x-cloak
                                              class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted whitespace-nowrap tabular-nums">
                                            <span class="material-symbols-outlined text-[14px] align-middle" aria-hidden="true">forum</span>
                                            <span x-text="task.commentCount"></span>
                                        </span>
                                    </div>
                                </div>
                            </td>
                            <td class="py-md px-md">
                                <span class="font-label text-label-sm px-sm py-0.5 rounded-full whitespace-nowrap"
                                      :class="scopePillClass(task.client?.scope)"
                                      x-text="scopeLabel(task.client?.scope)"></span>
                            </td>
                            <td class="py-md px-md">
                                <span class="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface" x-text="task.client?.name ?? '—'"></span>
                            </td>
                            <td class="py-md px-md">
                                <span class="font-label text-label-sm px-sm py-0.5 rounded-sm whitespace-nowrap"
                                      :class="priorityPillClass(task.priority)"
                                      x-text="priorityLabel(task.priority)"></span>
                            </td>
                            <td class="py-md px-md">
                                <div x-show="task.pic" class="inline-flex items-center gap-sm">
                                    <span class="w-6 h-6 rounded-full bg-light-status-review dark:bg-dark-status-review text-light-on-status-review dark:text-dark-on-status-review inline-flex items-center justify-center shrink-0">
                                        <span class="font-label text-label-sm" x-text="initials(task.pic?.name)"></span>
                                    </span>
                                    <span class="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap" x-text="task.pic?.name"></span>
                                </div>
                                <span x-show="!task.pic" x-cloak class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">Belum ada PIC</span>
                            </td>
                            <td class="py-md px-md">
                                <span class="font-label text-label-sm px-md py-xs rounded-full whitespace-nowrap"
                                      :class="statusPillClass(task.status)"
                                      x-text="statusLabel(task.status)"></span>
                            </td>
                            <td class="py-md px-md">
                                <span class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted tabular-nums whitespace-nowrap"
                                      x-text="dateRange(task.start_date, task.due_date)"></span>
                            </td>
                            <td class="py-md px-lg text-right">
                                <a x-show="task.result_url" x-cloak :href="task.result_url" @click.stop
                                   class="inline-flex items-center gap-xs text-light-primary dark:text-dark-on-primary-soft hover:underline">
                                    <span class="material-symbols-outlined text-[15px]" aria-hidden="true">link</span>
                                    <span class="font-label text-label-sm whitespace-nowrap" x-text="task.result_url"></span>
                                </a>
                                <span x-show="!task.result_url" x-cloak class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">—</span>
                            </td>
                        </tr>
                    </template>
                </tbody>
            </table>

            {{-- Empty state --}}
            <div x-show="filteredTasks.length === 0" x-cloak class="p-2xl text-center">
                <span class="material-symbols-outlined text-[28px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">search_off</span>
                <p class="font-body text-body-md text-light-text-muted dark:text-dark-text-muted mt-sm">
                    Tidak ada tugas yang cocok dengan filter ini.
                </p>
            </div>
        </div>
    </section>

</div>
@endsection
