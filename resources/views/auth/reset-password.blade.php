@extends('layouts.guest')

@section('title', 'Ganti Password')

@section('content')
<div x-data="resetPassword">

    {{-- State sukses --}}
    <div x-show="success"
         x-transition:enter="transition ease-surface-enter duration-surface-enter"
         x-transition:enter-start="opacity-0 scale-95"
         x-transition:enter-end="opacity-100 scale-100"
         x-cloak
         class="rounded-md bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete p-lg text-center">
        <div class="w-10 h-10 mx-auto rounded-full bg-white/25 flex items-center justify-center">
            <span class="material-symbols-outlined text-[21px]" aria-hidden="true">task_alt</span>
        </div>
        <h1 class="mt-md font-headline text-headline-md">Password Berhasil Diperbarui!</h1>
        <p class="mt-xs font-body text-body-sm">
            Password baru Anda sudah aktif (simulasi). Anda akan segera diarahkan kembali ke halaman Login...
        </p>
        <a href="{{ route('login') }}"
           class="mt-md inline-flex items-center justify-center gap-xs w-full h-11 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change">
            <span class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
            Kembali ke Login
        </a>
    </div>

    {{-- Formulir ganti password --}}
    <div x-show="!success">
        <a href="{{ route('login') }}" class="inline-flex items-center gap-xs font-label text-label-sm text-light-primary dark:text-dark-on-primary-soft hover:underline">
            <span class="material-symbols-outlined text-[13px]" aria-hidden="true">arrow_back</span>
            Kembali ke Login
        </a>

        <span class="mt-md inline-flex items-center gap-xs px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-label text-label-sm">
            <span class="material-symbols-outlined text-[12px]" aria-hidden="true">shield_lock</span>
            Keamanan Akun
        </span>

        <h1 class="mt-md font-headline text-[28px] leading-[1.2] tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Ganti Password
        </h1>
        <p class="mt-xs font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
            Buat password baru untuk akun internal Anda (simulasi).
        </p>

        <form @submit.prevent="submit()" class="mt-lg flex flex-col gap-md">
            <div class="flex flex-col gap-xs">
                <label for="password" class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Password Baru</label>
                <div class="relative">
                    <span class="material-symbols-outlined text-[16px] text-light-text-muted dark:text-dark-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">key</span>
                    <input id="password" :type="showPassword ? 'text' : 'password'" x-model="password" autocomplete="new-password" placeholder="Minimal 6 karakter"
                           class="w-full rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface pl-9 pr-9 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-calm-indigo focus:border-calm-indigo transition-colors duration-state-change">
                    <button type="button" @click="showPassword = !showPassword"
                            :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                            class="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true" x-text="showPassword ? 'visibility_off' : 'visibility'"></span>
                    </button>
                </div>
            </div>

            <div class="flex flex-col gap-xs">
                <label for="confirmation" class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Konfirmasi Password Baru</label>
                <div class="relative">
                    <span class="material-symbols-outlined text-[16px] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          :class="mismatch ? 'text-light-on-status-revision dark:text-dark-on-status-revision' : 'text-light-text-muted dark:text-dark-text-muted'"
                          aria-hidden="true">lock_reset</span>
                    <input id="confirmation" :type="showConfirmation ? 'text' : 'password'" x-model="confirmation" autocomplete="new-password" placeholder="Ulangi password baru"
                           class="w-full rounded-md border pl-9 pr-9 py-3 font-body text-body-md bg-light-surface dark:bg-dark-surface transition-colors duration-state-change placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2"
                           :class="mismatch
                               ? 'border-light-on-status-revision dark:border-dark-on-status-revision text-light-on-status-revision dark:text-dark-on-status-revision focus:ring-light-on-status-revision'
                               : 'border-light-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface focus:ring-calm-indigo focus:border-calm-indigo'">
                    <button type="button" @click="showConfirmation = !showConfirmation"
                            :aria-label="showConfirmation ? 'Sembunyikan password' : 'Tampilkan password'"
                            class="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                        <span class="material-symbols-outlined text-[16px]" aria-hidden="true" x-text="showConfirmation ? 'visibility_off' : 'visibility'"></span>
                    </button>
                </div>

                <p x-show="mismatch" x-cloak class="flex items-center gap-xs font-body text-body-sm text-light-on-status-revision dark:text-dark-on-status-revision">
                    <span class="material-symbols-outlined text-[13px]" aria-hidden="true">error</span>
                    Konfirmasi password tidak cocok.
                </p>
                <p x-show="error && !mismatch" x-cloak x-text="error"
                   class="flex items-center gap-xs font-body text-body-sm text-light-on-status-revision dark:text-dark-on-status-revision"></p>
            </div>

            <button type="submit" :disabled="!canSubmit"
                    class="w-full h-11 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg flex items-center justify-center gap-xs shadow-sm transition-opacity duration-state-change hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
                <span x-show="busy" x-cloak class="material-symbols-outlined text-[15px] animate-spin" aria-hidden="true">progress_activity</span>
                <span x-text="busy ? 'Menyimpan...' : 'Simpan Password Baru'"></span>
                <span x-show="!busy" class="material-symbols-outlined text-[15px]" aria-hidden="true">save</span>
            </button>
        </form>
    </div>

    <p class="mt-lg text-center font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">
        © 2026 Lensagram · Simulasi frontend — password tidak disimpan ke database.
    </p>

</div>
@endsection
