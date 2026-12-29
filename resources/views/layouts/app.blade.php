{{-- Layout utama aplikasi: Top Header + Role Switcher + Floating Bottom Dock --}}
<!DOCTYPE html>
<html lang="id">
<head>
    @include('partials.head-assets')
    <title>@yield('title', 'Lensagram Hub')</title>
</head>
<body class="bg-light-canvas dark:bg-dark-canvas text-light-on-canvas dark:text-dark-on-canvas font-body antialiased transition-colors duration-state-change ease-state-change">
  <div class="relative min-h-screen flex flex-col">

    {{-- Wallpaper artistik full-bleed (Light / Dark) — menutupi seluruh layar device --}}
    <img src="{{ asset('images/wallpaper-light.png') }}" alt="" aria-hidden="true"
         class="fixed inset-0 w-full h-full object-cover pointer-events-none dark:hidden">
    <img src="{{ asset('images/wallpaper-dark.png') }}" alt="" aria-hidden="true"
         class="fixed inset-0 w-full h-full object-cover pointer-events-none hidden dark:block">

    {{-- ===== Top Utility Bar ===== --}}
    <header class="relative z-30 h-header-h bg-light-surface/95 dark:bg-dark-surface/95 border-b border-light-board-border dark:border-dark-border transition-colors duration-state-change">
      <div class="w-full h-full px-page-x flex items-center justify-between gap-md">

        {{-- Kiri: app switcher + logo --}}
        <div class="flex items-center gap-md">
          <button type="button" aria-label="Buka pengalih aplikasi"
                  class="inline-flex items-center justify-center w-9 h-9 rounded-md text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">apps</span>
          </button>

          <a href="{{ route('layer1.index') }}" class="inline-flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo rounded">
            <div class="w-8 h-8 rounded-md bg-calm-indigo flex items-center justify-center text-on-calm-indigo shadow-sm">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="4" stroke="currentColor" stroke-width="2"></rect>
                <circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="2"></circle>
                <circle cx="17.2" cy="8.2" r="1" fill="currentColor"></circle>
              </svg>
            </div>
            <span class="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface tracking-tight">Lensagram Hub</span>
          </a>
        </div>

        {{-- Tengah: pencarian global --}}
        <div class="flex-1 max-w-[32rem] hidden md:block">
          <label for="global-search" class="sr-only">Cari papan, klien, tugas</label>
          <div class="relative flex items-center">
            <span class="material-symbols-outlined text-[15px] text-light-text-muted dark:text-dark-text-muted absolute left-md pointer-events-none" aria-hidden="true">search</span>
            <input id="global-search" type="search" placeholder="Cari papan, klien, tugas..."
                   class="w-full pl-3xl pr-3xl py-sm rounded-md bg-light-board-surface dark:bg-dark-surface-subtle border border-light-board-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted font-body text-body-sm focus:outline-none focus:ring-2 focus:ring-calm-indigo focus:border-calm-indigo transition-colors duration-state-change">
            <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted absolute right-md px-xs py-0.5 rounded-sm bg-light-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border pointer-events-none">Ctrl K</span>
          </div>
        </div>

        {{-- Kanan: toggle tema, role switcher, buat, notifikasi, avatar --}}
        <div class="flex items-center gap-md">

          @include('partials.theme-toggle')

          {{-- Role Switcher (khusus fase mock/testing) --}}
          <div x-data="roleSwitcher" @click.outside="open = false" class="relative">
            <button type="button" @click="toggle()"
                    class="inline-flex items-center gap-sm px-md py-sm rounded-full bg-light-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
              <span class="material-symbols-outlined text-[15px] text-calm-indigo" aria-hidden="true">swap_horiz</span>
              <span class="font-label text-label-md">Peran: <span x-text="current.label"></span></span>
              <span class="material-symbols-outlined text-[13px]" aria-hidden="true">expand_more</span>
            </button>

            <div x-show="open"
                 x-transition:enter="transition ease-surface-enter duration-surface-enter"
                 x-transition:enter-start="opacity-0 -translate-y-1"
                 x-transition:enter-end="opacity-100 translate-y-0"
                 x-transition:leave="transition ease-surface-exit duration-surface-exit"
                 x-transition:leave-start="opacity-100 translate-y-0"
                 x-transition:leave-end="opacity-0 -translate-y-1"
                 x-cloak
                 class="absolute right-0 mt-sm w-64 p-sm rounded-md bg-light-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border shadow-card z-40">
              <template x-for="item in roles" :key="item.value">
                <button type="button" @click="set(item.value)"
                        class="w-full text-left px-md py-sm rounded transition-colors duration-state-change"
                        :class="role === item.value ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft' : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">
                  <span class="font-label text-label-md block" x-text="item.label"></span>
                  <span class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted block" x-text="item.hint"></span>
                </button>
              </template>
            </div>
          </div>

          <button type="button"
                  class="inline-flex items-center gap-xs px-lg py-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span class="material-symbols-outlined text-[15px]" aria-hidden="true">add</span>
            <span class="font-label text-label-lg">Buat</span>
          </button>

          <button type="button" aria-label="Notifikasi (3 belum dibaca)"
                  class="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-board-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">notifications</span>
            <span role="status" aria-hidden="true" class="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-calm-indigo ring-2 ring-light-surface dark:ring-dark-surface"></span>
          </button>

          <form method="POST" action="{{ route('logout') }}">
            @csrf
            <button type="submit" aria-label="Keluar dari akun mock"
                    class="w-9 h-9 rounded-full bg-calm-indigo text-on-calm-indigo inline-flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
              <span class="font-label text-label-sm">AR</span>
            </button>
          </form>
        </div>

      </div>
    </header>

    {{-- Sub-header ruang kerja (per halaman) --}}
    @yield('subheader')

    {{-- ===== Konten utama ===== --}}
    <main class="relative z-10 flex-1 w-full pb-24">
      @yield('content')
    </main>

    {{-- ===== Modal Detail Kartu (Trello-style) ===== --}}
    @include('partials.card-detail-modal')

    {{-- ===== Floating Bottom Navigation Dock ===== --}}
    <nav aria-label="Navigasi ruang kerja"
         class="fixed bottom-5 left-1/2 -translate-x-1/2 z-40">      <div class="inline-flex items-center gap-xs p-xs rounded-full bg-light-surface dark:bg-dark-board-dock border border-light-board-border dark:border-dark-board-border shadow-dock">
        <a href="{{ route('layer1.index') }}"
           @class([
             'inline-flex items-center gap-sm px-lg py-sm rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo',
             'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' => request()->routeIs('layer1.*'),
             'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-card hover:text-light-on-surface dark:hover:text-dark-on-surface' => ! request()->routeIs('layer1.*'),
           ])
           @if(request()->routeIs('layer1.*')) aria-current="page" @endif>
          <span class="material-symbols-outlined text-[15px]" aria-hidden="true">space_dashboard</span>
          <span class="font-label text-label-sm">Layer 1 · Leader</span>
        </a>

        <a href="{{ route('layer2.index') }}"
           @class([
             'inline-flex items-center gap-sm px-lg py-sm rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo',
             'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' => request()->routeIs('layer2.*'),
             'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-card hover:text-light-on-surface dark:hover:text-dark-on-surface' => ! request()->routeIs('layer2.*'),
           ])
           @if(request()->routeIs('layer2.*')) aria-current="page" @endif>
          <span class="material-symbols-outlined text-[15px]" aria-hidden="true">checklist</span>
          <span class="font-label text-label-sm">Layer 2 · Divisi</span>
        </a>

        <a href="{{ route('layer3.index') }}"
           @class([
             'inline-flex items-center gap-sm px-lg py-sm rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo',
             'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' => request()->routeIs('layer3.*'),
             'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-board-card hover:text-light-on-surface dark:hover:text-dark-on-surface' => ! request()->routeIs('layer3.*'),
           ])
           @if(request()->routeIs('layer3.*')) aria-current="page" @endif>
          <span class="material-symbols-outlined text-[15px]" aria-hidden="true">view_kanban</span>
          <span class="font-label text-label-sm">Layer 3 · Klien</span>
        </a>

        <div class="h-5 w-px bg-light-board-border dark:bg-dark-border mx-xs" aria-hidden="true"></div>

        <button type="button" title="Kalender Global — segera hadir" aria-disabled="true"
                class="inline-flex items-center gap-sm px-lg py-sm rounded-full text-light-text-muted dark:text-dark-text-muted opacity-60 cursor-not-allowed">
          <span class="material-symbols-outlined text-[15px]" aria-hidden="true">calendar_month</span>
          <span class="font-label text-label-sm">Kalender</span>
        </button>
      </div>
    </nav>

  </div>
</body>
</html>
