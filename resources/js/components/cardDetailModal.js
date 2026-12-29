/**
 * cardDetailModal — modal detail ala Trello.
 * Board dibuat minimal; seluruh informasi lengkap + komentar/activity
 * ditampilkan di modal saat kartu diklik.
 *
 * Event masuk:  window event 'open-card-detail' dengan payload dari utils/detail.js
 * Event keluar: state lokal + dispatch 'card-detail-closed' (opsional).
 */
export default function cardDetailModal() {
  return {
    visible: false,
    detail: null,
    draft: '',

    /** Terima payload detail lalu tampilkan modal */
    show(detail) {
      this.detail = detail;
      this.draft = '';
      this.visible = true;
      document.body.style.overflow = 'hidden';
    },

    close() {
      this.visible = false;
      document.body.style.overflow = '';
    },

    /** Kirim komentar mock (tersimpan di memori sesi saja) */
    send() {
      const text = this.draft.trim();
      if (!text || !this.detail) return;

      this.detail.comments.push({
        initials: 'AR',
        name: 'Anda',
        role: '',
        text,
        time: 'Baru saja',
        typeLabel: 'Komentar',
      });
      this.draft = '';
    },
  };
}
