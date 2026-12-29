@extends('layouts.guest')

@section('title', 'Masuk')

@section('content')
<div x-data="loginPage">

    <span class="inline-flex items-center gap-xs px-sm py-0.5 rounded-full bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft font-label text-label-sm">
        <span class="material-symbols-outlined text-[12px]" aria-hidden="true">lock</span>
        Sistem Internal · Karyawan Lensagram
    </span>

    <h1 class="mt-md font-headline text-[28px] leading-[1.2] tracking-tight text-light-on-surface dark:text-dark-on-surface">
        Selamat Datang Kembali
    </h1>
    <p class="mt-xs font-body text-body-md text-light-text-muted dark:text-dark-text-muted">
        Masuk ke ruang kerja internal Lensagram Hub.
    </p>

    {{-- Form login mock --}}
    <form x-ref="loginForm" method="POST" action="{{ route('login.submit') }}" @submit="submit()" class="mt-lg flex flex-col gap-md">
        @csrf
        <input type="hidden" name="role" :value="role">

        <div class="flex flex-col gap-xs">
            <label for="email" class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Alamat Email</label>
            <div class="relative">
                <span class="material-symbols-outlined text-[16px] text-light-text-muted dark:text-dark-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">mail</span>
                <input id="email" name="email" type="email" autocomplete="email" placeholder="nama@lensagram.id"
                       class="w-full rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface pl-9 pr-3 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-calm-indigo focus:border-calm-indigo transition-colors duration-state-change">
            </div>
        </div>

        <div class="flex flex-col gap-xs">
            <div class="flex items-center justify-between">
                <label for="password" class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Kata Sandi</label>
                <a href="{{ route('password.request') }}" class="font-label text-label-sm text-light-primary dark:text-dark-on-primary-soft hover:underline">
                    Lupa Password?
                </a>
            </div>
            <div class="relative">
                <span class="material-symbols-outlined text-[16px] text-light-text-muted dark:text-dark-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">key</span>
                <input id="password" name="password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Masukkan kata sandi"
                       class="w-full rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface pl-9 pr-9 py-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-calm-indigo focus:border-calm-indigo transition-colors duration-state-change">
                <button type="button" @click="showPassword = !showPassword"
                        :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                        class="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[16px]" aria-hidden="true" x-text="showPassword ? 'visibility_off' : 'visibility'"></span>
                </button>
            </div>
        </div>

        <button type="submit" :disabled="busy"
                class="w-full h-11 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg flex items-center justify-center gap-xs shadow-sm transition-opacity duration-state-change hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span x-show="busy" x-cloak class="material-symbols-outlined text-[15px] animate-spin" aria-hidden="true">progress_activity</span>
            <span x-text="busy ? 'Memproses...' : 'Masuk ke Akun'"></span>
            <span x-show="!busy" class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_forward</span>
        </button>
    </form>

    {{-- Pemisah --}}
    <div class="flex items-center gap-md my-lg">
        <div class="h-px flex-1 bg-light-border dark:bg-dark-border"></div>
        <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">atau coba cepat</span>
        <div class="h-px flex-1 bg-light-border dark:bg-dark-border"></div>
    </div>

    {{-- Simulasi login cepat per peran --}}
    <div class="flex flex-col gap-xs">
        <p class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Simulasi Login Cepat</p>

        <button type="button" @click="pickRole('leader')"
                class="group w-full flex items-center gap-sm rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-sm py-xs text-left hover:border-calm-indigo/60 hover:shadow-card transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span class="w-8 h-8 shrink-0 rounded-md bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft flex items-center justify-center">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">verified_user</span>
            </span>
            <span class="flex-1 flex flex-col">
                <span class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Masuk sebagai Leader</span>
                <span class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">Langsung ke Layer 1 — Ruang Kerja Leader</span>
            </span>
            <span class="material-symbols-outlined text-[15px] text-light-primary dark:text-dark-on-primary-soft opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-state-change" aria-hidden="true">arrow_forward</span>
        </button>

        <button type="button" @click="pickRole('marketing')"
                class="group w-full flex items-center gap-sm rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-sm py-xs text-left hover:border-calm-indigo/60 hover:shadow-card transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span class="w-8 h-8 shrink-0 rounded-md bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft flex items-center justify-center">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">campaign</span>
            </span>
            <span class="flex-1 flex flex-col">
                <span class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Masuk sebagai Marketing</span>
                <span class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">Langsung ke Layer 3 — Papan Detail Klien</span>
            </span>
            <span class="material-symbols-outlined text-[15px] text-light-primary dark:text-dark-on-primary-soft opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-state-change" aria-hidden="true">arrow_forward</span>
        </button>

        <button type="button" @click="pickRole('pic')"
                class="group w-full flex items-center gap-sm rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-sm py-xs text-left hover:border-calm-indigo/60 hover:shadow-card transition-all duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calm-indigo">
            <span class="w-8 h-8 shrink-0 rounded-md bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft flex items-center justify-center">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">engineering</span>
            </span>
            <span class="flex-1 flex flex-col">
                <span class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">Masuk sebagai PIC Divisi</span>
                <span class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">Langsung ke Layer 2 — Pelacak Tugas Divisi</span>
            </span>
            <span class="material-symbols-outlined text-[15px] text-light-primary dark:text-dark-on-primary-soft opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-state-change" aria-hidden="true">arrow_forward</span>
        </button>
    </div>

    <p class="mt-lg text-center font-body text-body-sm text-light-text-muted dark:text-dark-text-muted">
        © 2026 Lensagram · Sistem internal — tidak tersedia pendaftaran akun baru.
    </p>

</div>
@endsection
