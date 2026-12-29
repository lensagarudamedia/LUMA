# AGENTS.md — Lensagram Hub (OpenCode Context)

> File ini adalah panduan aturan main utama untuk **OpenCode**. Baca file ini **pertama kali** di setiap sesi sebelum menulis atau mengubah kode.

## 1. Tech Stack Wajib
* **Framework:** Laravel (Blade Views, Named Routes, Controllers).
* **Styling:** Tailwind CSS (mendukung `dark:` class untuk **Light Mode** & **Dark Mode**).
* **Interaktivitas:** Alpine.js (didaftarkan via `Alpine.data(...)` di `resources/js/components/`).
* **Canvas Editor:** Konva.js (`npm install konva`, dijalankan sebagai Vanilla JS di dalam komponen Alpine).
* **Fase Saat Ini:** **Frontend-first** menggunakan *mock data* (selaras dengan ERD v1) dan `localStorage` untuk menyimpan state kanvas sebelum migrasi database & Eloquent disambungkan.

## 2. Perintah Penting
* Menjalankan server Laravel: `php artisan serve`
* Build / watch aset frontend: `npm run dev` / `npm run build`
* Install Konva.js (jika belum): `npm install konva`

## 3. Aturan & Larangan Tegas (Non-Negotiable)
1. **Jangan** membuat SPA React/Vue/Next.js. Seluruh UI wajib berbasis **Laravel Blade + Tailwind + Alpine.js**.
2. **Jangan** menyimpan instance `Konva.Stage`, `Konva.Layer`, atau `Konva.Transformer` di dalam object reactive `return { ... }` Alpine.js. Simpan di luar proxy Alpine agar performa *drag/resize* tetap 60fps.
3. **Jangan** menambahkan kolom `KPI Client` di Layer 3, `period_month` di `editorial_plans`, atau blok `Attachments` di dalam modal Editorial Plan.
4. **Status Tugas (`tasks.status`) wajib hanya 4 state:** `not_started`, `done`, `revision`, `finished`. **Jangan** gunakan `in_progress`.
5. **1 Klien = 1 Editorial Plan berkelanjutan** (tidak membuat deck EP baru setiap bulan; bulan baru cukup tambah slide baru di deck yang sama).
6. **Jangan** menarik `konva_json` saat merender daftar slide di Modal Trello atau *filmstrip* kiri; cukup gunakan metadata `ep_slides` + `thumbnail_url`.
7. **Wajib** menjaga sinkronisasi judul: saat `ep_slides.title` berubah, `tasks.title` (dan `canvas_designs.title` bila terhubung) yang memiliki `ep_slide_id` sama ikut ter-update.

## 4. Peta Dokumentasi Proyek
Baca dokumen yang relevan sesuai tugas yang sedang dikerjakan:
* `docs/lensagram_hub_prd.md` — Visi produk, 3 layer, route Laravel, dan spesifikasi umum.
* `docs/ARCHITECTURE_AND_ERD.md` — Skema tabel Final ERD v1, relasi, dan format *mock data*.
* `docs/UI_UX_GUIDELINES.md` — Standar visual Light/Dark mode, Floating Dock, Layer 3, dan Modal Trello 2 kolom.
* `docs/KONVA_EDITOR_SPEC.md` — Spesifikasi teknis editor slide ala Google Slides berbasis Konva.js.
* `docs/BUILD_PLAN.md` — Urutan pengerjaan (*milestones*) bertahap.