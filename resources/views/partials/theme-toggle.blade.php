{{-- Toggle Light/Dark Mode — preferensi disimpan di localStorage['lensagram-theme'] --}}
<div x-data="themeToggle"
     class="inline-flex items-center gap-sm px-md py-xs rounded-full bg-light-surface dark:bg-dark-surface border border-light-board-border dark:border-dark-border transition-colors duration-state-change">
  <span class="material-symbols-outlined text-[18px] transition-colors duration-state-change"
        :class="isDark ? 'text-light-text-muted dark:text-dark-text-muted' : 'text-calm-indigo'"
        aria-hidden="true">light_mode</span>

  <button type="button"
          role="switch"
          :aria-checked="isDark"
          aria-label="Ganti mode terang / gelap"
          @click="toggle()"
          class="relative w-10 h-6 rounded-full transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo"
          :class="isDark ? 'bg-calm-indigo' : 'bg-light-board-surface-alt dark:bg-dark-surface-subtle'">
    <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-state-change"
          :class="isDark ? 'translate-x-4' : 'translate-x-0'"></span>
  </button>

  <span class="material-symbols-outlined text-[18px] transition-colors duration-state-change"
        :class="isDark ? 'text-calm-indigo' : 'text-light-text-muted dark:text-dark-text-muted'"
        aria-hidden="true">dark_mode</span>
</div>
