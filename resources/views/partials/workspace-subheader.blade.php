{{--
    Sub-header ruang kerja: judul + badge layer + tim + kontrol mock.
    Variabel yang diterima:
      - $title      : judul ruang kerja
      - $badge      : teks badge layer (mis. "Layer 1 · Leader (Rahasia)")
      - $badgeIcon  : (opsional) nama ikon Material, default "layers"
      - $team       : (opsional) array inisial anggota tim
      - $breadcrumb : (opsional) array ['label' => ..., 'url' => ...]
--}}
@php
    $badgeIcon = $badgeIcon ?? 'layers';
    $team = $team ?? [];
    $breadcrumb = $breadcrumb ?? [];
@endphp

<div class="relative z-20 bg-light-board-surface/85 dark:bg-dark-surface/90 border-b border-light-board-border dark:border-dark-border transition-colors duration-state-change">
  <div class="w-full px-page-x py-sm flex flex-wrap items-center justify-between gap-lg">

    {{-- Kiri: breadcrumb / judul ruang kerja + badge layer --}}
    <div class="flex flex-wrap items-center gap-md">
      @if (count($breadcrumb))
        <nav aria-label="Breadcrumb" class="inline-flex items-center gap-xs text-light-text-muted dark:text-dark-text-muted">
          @foreach ($breadcrumb as $crumb)
            @if (!empty($crumb['url']))
              <a href="{{ $crumb['url'] }}" class="font-label text-label-sm hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">{{ $crumb['label'] }}</a>
            @else
              <span class="font-label text-label-sm">{{ $crumb['label'] }}</span>
            @endif
            @if (!$loop->last)
              <span class="material-symbols-outlined text-[14px]" aria-hidden="true">chevron_right</span>
            @endif
          @endforeach
        </nav>
      @endif

      <h1 class="font-headline text-headline-md text-light-on-board-surface dark:text-dark-on-board-surface">{{ $title }}</h1>

      <span class="inline-flex items-center gap-xs px-md py-xs rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft border border-light-board-border dark:border-dark-border">
        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">{{ $badgeIcon }}</span>
        <span class="font-label text-label-sm">{{ $badge }}</span>
      </span>
    </div>

    {{-- Kanan: avatar tim + kontrol mock --}}
    <div class="flex flex-wrap items-center gap-md">
      @if (count($team))
        <div class="flex items-center -space-x-2" aria-label="Anggota tim aktif">
          @foreach ($team as $index => $member)
            <span class="w-7 h-7 rounded-full ring-2 ring-light-surface dark:ring-dark-surface inline-flex items-center justify-center
              {{ ['bg-light-status-progress dark:bg-dark-status-progress text-light-on-status-progress dark:text-dark-on-status-progress',
                   'bg-light-status-review dark:bg-dark-status-review text-light-on-status-review dark:text-dark-on-status-review',
                   'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
                   'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'][$index % 4] }}">
              <span class="font-label text-label-sm">{{ $member }}</span>
            </span>
          @endforeach
        </div>
      @endif

      <button type="button" class="inline-flex items-center gap-sm px-md py-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border text-light-text-muted dark:text-dark-text-muted hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
        <span class="material-symbols-outlined text-[17px]" aria-hidden="true">filter_list</span>
        <span class="font-label text-label-md">Filter</span>
      </button>

      <button type="button" class="inline-flex items-center gap-sm px-md py-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border text-light-text-muted dark:text-dark-text-muted hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
        <span class="material-symbols-outlined text-[17px]" aria-hidden="true">view_kanban</span>
        <span class="font-label text-label-md">Papan</span>
      </button>
    </div>

  </div>
</div>
