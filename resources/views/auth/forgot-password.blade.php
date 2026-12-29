@extends('layouts.guest')

@section('title', 'Lupa Password')

@section('content')
<div x-data="forgotPassword">

    <a href="{{ route('login') }}" class="inline-flex items-center gap-xs font-label text-label-sm text-light-primary dark:text-dark-on-primary-soft hover:underline">
        <span class="material-symbols-outlined text-[13px]" aria-hidden="true">arrow_back</span>
        Kembali ke Login
    </a>

    <span class="mt-md inline-flex items-center gap-xs px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-label text-label-sm">
        <span class="material-symbols-outlined text-[12px]" aria-hidden="true">support_agent</span>
        Bantuan Akun
    </span>

    <h1 class="mt-md font-headline text-[28px] leading-[1.2] tracking-tight text-light-on-surface dark:text-dark-on-surface">
        Lupa Password?
    </h1>
    <p class="mt-xs font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
        Masukkan email kantor Anda — kami akan mengirim tautan reset password (simulasi).
    </p>

    {{-- Notifikasi sukses mock --}}
    <div x-show="sent"
         x-transition:enter="transition ease-surface-enter duration-surface-enter"
         x-transition:enter-start="opacity-0 -translate-y-2"
         x-transition:enter-end="opacity-100 translate-y-0"
         x-cloak
         class="mt-lg rounded-md bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete p-md text-center">
        <div class="w-9 h-11 mx-auto rounded-full bg-white/25 flex items-center justify-center">
            <span class="material-symbols-outlined text-[19px]" aria-hidden="true">mark_email_read</span>
        </div>
        <h2 class="mt-sm font-headline text-headline-md">Tautan Reset Terkirim!</h2>
        <p class="mt-xs font-body text-body-sm">
            Kami mengirim tautan reset password ke <strong x-text="email"></strong>. Silakan periksa kotak masuk email Anda.
        </p>
        <div class="mt-md flex flex-col gap-xs">
            <a href="{{ route('login') }}"
               class="w-full h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm flex items-center justify-center gap-xs hover:opacity-90 transition-opacity duration-state-change">
                <span class="material-symbols-outlined text-[14px]" aria-hidden="true">arrow_forward</span>
                Lanjut ke Login
            </a>
            <a href="{{ route('password.reset') }}"
               class="w-full h-10 rounded-md border border-light-board-border dark:border-dark-border font-label text-label-sm flex items-center justify-center gap-xs hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                Preview Halaman Ganti Password
            </a>
        </div>
    </div>

    {{-- Formulir --}}
    <form x-show="!sent" @submit.prevent="submit()" class="mt-lg flex flex-col gap-md">
        <div class="flex flex-col gap-xs">
            <label for="email" class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Alamat Email</label>
            <div class="relative">
                <span class="material-symbols-outlined text-[16px] text-light-text-muted dark:text-dark-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">mail</span>
                <input id="email" name="email" type="email" x-model="email" autocomplete="email" placeholder="nama@lensagram.id"
                       class="w-full rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface pl-9 pr-3 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-calm-indigo focus:border-calm-indigo transition-colors duration-state-change">
            </div>
            <p class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">
                Pastikan memakai email kantor yang terdaftar di sistem.
            </p>
        </div>

        <button type="submit" :disabled="busy || !email"
                class="w-full h-11 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg flex items-center justify-center gap-xs shadow-sm transition-opacity duration-state-change hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span x-show="busy" x-cloak class="material-symbols-outlined text-[15px] animate-spin" aria-hidden="true">progress_activity</span>
            <span x-text="busy ? 'Mengirim...' : 'Kirim Tautan Reset'"></span>
            <span x-show="!busy" class="material-symbols-outlined text-[15px]" aria-hidden="true">send</span>
        </button>

        <a href="{{ route('password.reset') }}"
           class="w-full h-10 rounded-md border border-dashed border-light-board-border dark:border-dark-border font-label text-label-sm text-light-primary dark:text-dark-on-primary-soft flex items-center justify-center gap-xs hover:bg-light-primary-soft dark:hover:bg-dark-primary-soft transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
            Preview Halaman Ganti Password
        </a>
    </form>

    <p class="mt-lg text-center font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">
        © 2026 Lensagram · Simulasi frontend — tidak ada email yang benar-benar dikirim.
    </p>

</div>
@endsection
