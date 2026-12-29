{{--
    Modal detail kartu ala Trello (2 kolom):
    kiri = info lengkap kartu, kanan = Komentar & Aktivitas.
    Dipakai bersama oleh Layer 1–3; payload dibangun oleh utils/detail.js.
--}}
<div x-data="cardDetailModal"
     @open-card-detail.window="show($event.detail)"
     @keydown.escape.window="close()"
     x-cloak>

  <div x-show="visible"
       x-transition:enter="transition ease-surface-enter duration-surface-enter"
       x-transition:enter-start="opacity-0"
       x-transition:enter-end="opacity-100"
       x-transition:leave="transition ease-surface-exit duration-surface-exit"
       x-transition:leave-start="opacity-100"
       x-transition:leave-end="opacity-0"
       class="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
       @click.self="close()">

    <div x-show="visible"
         x-transition:enter="transition ease-surface-enter duration-surface-enter"
         x-transition:enter-start="opacity-0 scale-95 translate-y-2"
         x-transition:enter-end="opacity-100 scale-100 translate-y-0"
         x-transition:leave="transition ease-surface-exit duration-surface-exit"
         x-transition:leave-start="opacity-100 scale-100 translate-y-0"
         x-transition:leave-end="opacity-0 scale-95 translate-y-2"
         class="w-full max-w-[880px] my-auto rounded-xl bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-2xl overflow-hidden"
         @click.stop>

        {{-- Header modal --}}
        <header class="flex items-center justify-between gap-md px-lg py-md border-b border-light-border dark:border-dark-border">
            <span class="inline-flex items-center gap-xs px-md py-xs rounded-full bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface-subtle dark:text-dark-on-surface-subtle font-label text-label-sm">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true" x-text="detail?.icon ?? 'info'"></span>
                <span x-text="detail?.context ?? ''"></span>
            </span>

            <button type="button" @click="close()" aria-label="Tutup detail"
                    class="w-8 h-8 rounded-full flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
                <span class="material-symbols-outlined text-[19px]" aria-hidden="true">close</span>
            </button>
        </header>

        {{-- Isi 2 kolom --}}
        <div class="grid grid-cols-1 md:grid-cols-[1.55fr_1fr]">

            {{-- Kolom kiri: informasi lengkap --}}
            <div class="p-lg">
                <div class="flex items-start gap-md">
                    <span class="w-9 h-9 shrink-0 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft flex items-center justify-center">
                        <span class="material-symbols-outlined text-[19px]" aria-hidden="true" x-text="detail?.icon ?? 'info'"></span>
                    </span>
                    <h2 class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface" x-text="detail?.title ?? ''"></h2>
                </div>

                {{-- Chips / label --}}
                <div class="flex flex-wrap items-center gap-xs mt-md">
                    <template x-for="(item, index) in (detail?.chips ?? [])" :key="index">
                        <span class="font-label text-label-sm px-sm py-0.5 rounded-full" :class="item.pillClass" x-text="item.label"></span>
                    </template>
                </div>

                {{-- Deskripsi --}}
                <h3 class="mt-lg flex items-center gap-xs font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    <span class="material-symbols-outlined text-[18px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">notes</span>
                    Deskripsi
                </h3>
                <p class="mt-sm rounded-md bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface-subtle dark:text-dark-on-surface-subtle p-md font-body text-body-md">
                    <span x-text="detail?.description ?? ''"></span>
                </p>

                {{-- Informasi detail --}}
                <h3 class="mt-lg flex items-center gap-xs font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    <span class="material-symbols-outlined text-[18px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">info</span>
                    Informasi
                </h3>
                <dl class="mt-sm grid grid-cols-1 sm:grid-cols-2 gap-xs">
                    <template x-for="(item, index) in (detail?.meta ?? [])" :key="index">
                        <div class="flex items-center justify-between gap-md rounded-md border border-light-border dark:border-dark-border px-md py-xs">
                            <dt class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted" x-text="item.label"></dt>
                            <dd class="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface text-right tabular-nums" x-text="item.value"></dd>
                        </div>
                    </template>
                </dl>
            </div>

            {{-- Kolom kanan: Komentar & Aktivitas --}}
            <aside class="p-lg bg-light-surface-subtle/60 dark:bg-dark-surface-subtle/60 border-t md:border-t-0 md:border-l border-light-border dark:border-dark-border">
                <h3 class="flex items-center gap-xs font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    <span class="material-symbols-outlined text-[18px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">forum</span>
                    Komentar &amp; Aktivitas
                </h3>

                {{-- Input komentar mock --}}
                <div class="mt-md flex items-center gap-xs">
                    <input type="text" x-model="draft" @keydown.enter.prevent="send()" placeholder="Tulis komentar..."
                           class="flex-1 rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-md py-xs font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-calm-indigo focus:border-calm-indigo transition-colors duration-state-change">
                    <button type="button" @click="send()"
                            class="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90 transition-opacity duration-state-change">
                        <span class="material-symbols-outlined text-[15px]" aria-hidden="true">send</span>
                        Kirim
                    </button>
                </div>

                {{-- Feed komentar & aktivitas --}}
                <div class="mt-md flex flex-col gap-md max-h-[380px] overflow-y-auto pr-xs">
                    <template x-for="(item, index) in (detail?.comments ?? [])" :key="index">
                        <div class="flex items-start gap-sm">
                            <span class="w-7 h-7 shrink-0 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft flex items-center justify-center">
                                <span class="font-label text-label-sm" x-text="item.initials"></span>
                            </span>
                            <div class="flex-1 min-w-0">
                                <p class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                                    <span x-text="item.name"></span>
                                    <span class="text-light-text-muted dark:text-dark-text-muted font-body" x-text="item.typeLabel"></span>
                                </p>
                                <p class="font-body text-body-sm text-light-on-surface-subtle dark:text-dark-on-surface-subtle break-words" x-text="item.text"></p>
                                <p class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted tabular-nums" x-text="item.time"></p>
                            </div>
                        </div>
                    </template>

                    <p x-show="(detail?.comments ?? []).length === 0"
                       class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted text-center py-md">
                        Belum ada komentar atau aktivitas.
                    </p>
                </div>
            </aside>

        </div>
    </div>
  </div>
</div>
