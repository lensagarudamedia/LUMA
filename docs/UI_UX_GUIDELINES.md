# UI/UX Guidelines — Lensagram Hub

> Panduan visual dan interaksi agar antarmuka terasa bersih, artistik, ramah staf awam, dan konsisten di seluruh layer.

## 1. Tema & Estetika
* **Dual Theme:** Mendukung **Light Mode** dan **Dark Mode** penuh menggunakan Tailwind `dark:` class (simpan preferensi user di `localStorage`).
* **Gaya Visual:** Bersih, *spacious*, modern, ala kombinasi **Trello** (untuk board & modal cepat) dan **Google Slides** (untuk editor Editorial Plan).
* **Ramah Staf Awam:** Hindari istilah teknis database di UI. Gunakan label yang jelas (*"Open Slides Editor"*, *"Load more slides"*, *"Assign as Task"*).

## 2. Navigasi Global
* **Top Header Ringkas:** Breadcrumb posisi saat ini (Layer / Klien), **Role Switcher** (khusus fase mock/testing: `leader` / `marketing` / `pic`), tombol toggle **Light/Dark Mode**, dan ikon **Notifikasi**.
* **Floating Bottom Navigation Dock:** Posisi `fixed bottom-5 left-1/2 -translate-x-1/2`, efek *glassmorphism* / *elevated*, berisi pintasan ke:
  1. **Layer 1** (Leader Workspace)
  2. **Layer 2** (Task Tracker)
  3. **Layer 3** (Client Board)
  4. **Calendar** (Global Calendar Drawer)

## 3. Layer 3 — Client Detail Board
Tampilkan tepat **3 board/kolom utama**:
1. **Administrasi** (Quotation, Invoice, PKS).
2. **Editorial Plan** (Kartu utama `EP — [Nama Brand]`, mis. *EP — Kentara Coffe*, *EP — Jan & Clift*).
3. **Requirement** (Brief masuk, prioritas, status scope).

## 4. Modal Trello — Editorial Plan (`ep-modal.blade.php`)
Saat kartu **Editorial Plan** diklik, buka modal pop-up **2 kolom**:
* **Kolom Kiri (60–65%):**
  * Nama klien/EP & tombol menonjol **`Open Slides Editor`** → `/ep/{planId}/slides`.
  * Shortcut link opsional (jika ada): `Guideline` & `Asset Digital`.
  * Input **`Search slide...`** (filter real-time berdasarkan `title`).
  * Daftar slide: default tampil **10 item pertama**, disertai tombol **`Load more` / `Show more`** jika total slide > 10 (harus tetap mulus untuk 100+ slide).
  * Setiap baris slide memuat nomor urut, `title`, badge `Task` (jika `is_task = true`), dan nama PIC. Klik baris → `/ep/{planId}/slides?slide={slideId}`.
  * **DILARANG** menampilkan bagian/blok **`Attachments`**.
* **Kolom Kanan (35–40%):**
  * Header **`Comments & Activity`**.
  * Input komentar baru (mendukung simulasi mention `@user`).
  * Stream gabungan komentar manusia & log aktivitas otomatis.

## 5. Layer 2 — Task Tracker
* Pisahkan tampilan dengan tegas antara **External Clients** dan **Internal Group Clients**.
* Gunakan warna badge konsisten untuk 4 status:
  * `not_started` — Netral / Slate
  * `done` — Biru / Indigo (menunggu review)
  * `revision` — Amber / Oranye
  * `finished` — Hijau / Emerald