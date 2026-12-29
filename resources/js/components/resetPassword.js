/**
 * resetPassword — form ganti password mockup.
 * Validasi kecocokan Password Baru + Konfirmasi via Alpine,
 * lalu tampilkan state sukses dan kembali ke Login.
 */
export default function resetPassword() {
  return {
    password: '',
    confirmation: '',
    busy: false,
    success: false,
    error: '',
    showPassword: false,
    showConfirmation: false,

    get mismatch() {
      return this.confirmation.length > 0 && this.password !== this.confirmation;
    },

    get canSubmit() {
      return this.password.length >= 6 && this.password === this.confirmation && !this.busy;
    },

    submit() {
      if (this.mismatch) {
        this.error = 'Konfirmasi password tidak cocok.';
        return;
      }
      if (this.password.length < 6) {
        this.error = 'Password minimal 6 karakter.';
        return;
      }

      this.error = '';
      this.busy = true;

      // Simulasi penyimpanan password baru (mock)
      window.setTimeout(() => {
        this.busy = false;
        this.success = true;

        // Setelah menampilkan state sukses, kembali ke halaman Login
        window.setTimeout(() => {
          window.location.href = '/login';
        }, 1800);
      }, 500);
    },
  };
}
