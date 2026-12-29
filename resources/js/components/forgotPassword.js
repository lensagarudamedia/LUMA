/**
 * forgotPassword — simulasi kirim tautan reset ke email (mock, tanpa email/DB).
 * Menampilkan notifikasi sukses mock + tombol kembali & preview halaman ganti password.
 */
export default function forgotPassword() {
  return {
    email: '',
    busy: false,
    sent: false,

    submit() {
      if (this.busy || !this.email) return;
      this.busy = true;

      // Simulasi jeda pengiriman tautan reset
      window.setTimeout(() => {
        this.busy = false;
        this.sent = true;
      }, 500);
    },

    reset() {
      this.sent = false;
    },
  };
}
