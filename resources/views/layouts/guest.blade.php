{{-- Layout halaman auth (mockup) — Split Hero Modern.
     Panel kiri = identitas brand (gelap konstan, beda dari interior aplikasi).
     Panel kanan = formulir (mengikuti Light/Dark mode). --}}
<!DOCTYPE html>
<html lang="id">
<head>
    @include('partials.head-assets')
    <title>@yield('title', 'Masuk') — Lensagram Hub</title>
</head>
<body class="bg-light-canvas dark:bg-dark-canvas text-light-on-canvas dark:text-dark-on-canvas font-body antialiased transition-colors duration-state-change ease-state-change">
  <div class="min-h-screen flex flex-col lg:flex-row">

    {{-- ===== Panel Kiri — Brand Hero ===== --}}
    <aside class="relative flex flex-col justify-between overflow-hidden px-8 py-10 min-h-[340px] lg:min-h-screen lg:w-[44%] lg:px-12 lg:py-12">
      <img src="{{ asset('images/wallpaper-dark.png') }}" alt="" aria-hidden="true"
           class="absolute inset-0 w-full h-full object-cover">
      <div class="absolute inset-0 bg-[linear-gradient(135deg,rgba(24,24,27,0.96)_0%,rgba(16,16,19,0.97)_45%,rgba(9,9,11,0.98)_100%)]"></div>
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(99,102,241,0.20),transparent_55%)]"></div>

      {{-- Logo --}}
      <div class="relative z-10 flex items-center gap-sm">
        <div class="w-10 h-10 rounded-md bg-white/10 border border-white/15 flex items-center justify-center text-white">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="4" stroke="currentColor" stroke-width="2"></rect>
            <circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="2"></circle>
            <circle cx="17.2" cy="8.2" r="1" fill="currentColor"></circle>
          </svg>
        </div>
        <span class="font-title text-title-lg text-white tracking-tight">Lensagram Hub</span>
      </div>

      {{-- Pesan utama --}}
      <div class="relative z-10 my-10 lg:my-0">
        <span class="inline-flex items-center gap-xs px-md py-xs rounded-full bg-white/10 border border-white/15 text-zinc-300 font-label text-label-sm">
          <span class="material-symbols-outlined text-[14px]" aria-hidden="true">shield</span>
          Sistem Operasional Internal
        </span>

        <h1 class="mt-lg font-headline text-[24px] lg:text-[28px] leading-[1.15] tracking-tight text-white">
          Satu ruang kerja untuk tim kreatif &amp; marketing.
        </h1>

        <p class="mt-md font-body text-body-lg text-zinc-300/85 max-w-[30rem]">
          Kelola klien, editorial plan, dan tugas divisi dalam satu tempat yang tenang, terstruktur, dan mudah dipakai semua staf.
        </p>

        <ul class="mt-2xl flex flex-col gap-md">
          <li class="flex items-start gap-sm">
            <span class="material-symbols-outlined text-[17px] text-zinc-300 mt-0.5" aria-hidden="true">check_circle</span>
            <span class="font-body text-body-md text-zinc-300/90">Papan klien terpadu — Eksternal &amp; Internal</span>
          </li>
          <li class="flex items-start gap-sm">
            <span class="material-symbols-outlined text-[17px] text-zinc-300 mt-0.5" aria-hidden="true">check_circle</span>
            <span class="font-body text-body-md text-zinc-300/90">Editorial Plan bergaya Google Slides</span>
          </li>
          <li class="flex items-start gap-sm">
            <span class="material-symbols-outlined text-[17px] text-zinc-300 mt-0.5" aria-hidden="true">check_circle</span>
            <span class="font-body text-body-md text-zinc-300/90">Pelacak tugas dengan 4 status yang jelas</span>
          </li>
        </ul>
      </div>

      {{-- Statistik kecil --}}
      <div class="relative z-10">
        <div class="flex flex-wrap items-center gap-x-lg gap-y-sm">
          <div class="flex items-baseline gap-xs">
            <span class="font-metric text-title-lg text-white tabular-nums">7</span>
            <span class="font-label text-label-sm text-zinc-300/70">Klien Aktif</span>
          </div>
          <div class="h-4 w-px bg-white/15" aria-hidden="true"></div>
          <div class="flex items-baseline gap-xs">
            <span class="font-metric text-title-lg text-white tabular-nums">4</span>
            <span class="font-label text-label-sm text-zinc-300/70">Divisi</span>
          </div>
          <div class="h-4 w-px bg-white/15" aria-hidden="true"></div>
          <div class="flex items-baseline gap-xs">
            <span class="font-metric text-title-lg text-white tabular-nums">104</span>
            <span class="font-label text-label-sm text-zinc-300/70">Tugas Terpantau</span>
          </div>
        </div>
        <p class="mt-sm font-body text-body-sm text-zinc-300/60">
          Dipakai tim produksi, desain, web &amp; marketing Lensagram.
        </p>
      </div>
    </aside>

    {{-- ===== Panel Kanan — Formulir ===== --}}
    <main class="relative flex flex-1 items-center justify-center px-6 py-12 lg:py-10">
      <div class="absolute top-6 right-6">
        @include('partials.theme-toggle')
      </div>

      <div class="w-full max-w-[27rem]">
        @yield('content')
      </div>
    </main>

  </div>
</body>
</html>
