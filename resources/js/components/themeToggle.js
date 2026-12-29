/**
 * themeToggle — Light/Dark mode.
 * Preferensi disimpan di localStorage['lensagram-theme'] (dibaca inline
 * script anti-FOUC di layout sebelum Alpine hidup).
 */
export default function themeToggle() {
  return {
    isDark: false,

    init() {
      this.isDark = document.documentElement.classList.contains('dark');
    },

    toggle() {
      this.isDark = document.documentElement.classList.toggle('dark');
      try {
        localStorage.setItem('lensagram-theme', this.isDark ? 'dark' : 'light');
      } catch (e) {
        /* localStorage tidak tersedia — abaikan */
      }
    },
  };
}
