/**
 * roleSwitcher — simulasi peran untuk fase mock/testing
 * (leader / marketing / pic), sesuai UI_UX_GUIDELINES §2.
 * Preferensi disimpan di localStorage['lensagram-role'].
 */
export default function roleSwitcher() {
  return {
    open: false,
    role: 'leader',

    roles: [
      { value: 'leader', label: 'Leader', hint: 'Akses lintas layer' },
      { value: 'marketing', label: 'Marketing', hint: 'Fokus klien & Editorial Plan' },
      { value: 'pic', label: 'PIC Divisi', hint: 'Fokus tugas divisi' },
    ],

    init() {
      try {
        this.role = localStorage.getItem('lensagram-role') || 'leader';
      } catch (e) {
        this.role = 'leader';
      }
    },

    get current() {
      return this.roles.find((item) => item.value === this.role) ?? this.roles[0];
    },

    toggle() {
      this.open = !this.open;
    },

    set(value) {
      this.role = value;
      this.open = false;
      try {
        localStorage.setItem('lensagram-role', value);
      } catch (e) {
        /* abaikan */
      }
    },
  };
}
