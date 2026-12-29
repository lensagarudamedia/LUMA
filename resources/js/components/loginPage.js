/**
 * loginPage — form login mockup (tanpa auth DB).
 * Submit utama & tombol cepat peran (Leader / Marketing / PIC Divisi)
 * dikirim ke MockAuthController yang me-redirect sesuai peran.
 */
export default function loginPage() {
  return {
    role: 'leader',
    busy: false,
    showPassword: false,

    submit() {
      this.busy = true;
    },

    /** Tombol cepat simulasi login: kunci peran lalu submit form */
    pickRole(role) {
      this.role = role;
      this.busy = true;
      this.$nextTick(() => {
        this.$refs.loginForm?.requestSubmit
          ? this.$refs.loginForm.requestSubmit()
          : this.$refs.loginForm?.submit();
      });
    },
  };
}
