# Konva.js Editor Specification — Editorial Plan (Google Slides Style)

> Spesifikasi teknis khusus halaman `/ep/{planId}/slides` (`resources/views/ep/editor.blade.php` & `resources/js/components/epCanvasEditor.js`).

## 1. Tata Letak Full-Screen Workspace
* **Top Toolbar:**
  * Tombol **`Back to Board`** (kembali ke Layer 3).
  * Nama EP / Klien.
  * Alat kanvas: **Add Text**, **Add Rectangle**, **Add Circle**, **Add Image**, **Delete Selected**.
  * Toggle **Aspect Ratio** (`16:9`, `4:5`, `9:16`, `1:1`).
  * **Undo / Redo** sederhana.
  * Tombol utama **`Save Revision`**.
* **Panel Kiri — Filmstrip Slide:**
  * Daftar thumbnail ringan & nomor urut `ep_slides` (urut `slide_order`).
  * Tombol **`+ Add Slide`**, **Duplicate**, **Delete**, dan **drag-reorder**.
  * Indikator badge kecil bila slide memiliki `is_task = true`.
* **Area Tengah — Konva.js Canvas Stage:**
  * Mendukung *drag*, *resize*, *rotate* via `Konva.Transformer`.
  * *Double-click* pada `Konva.Text` membuka textarea overlay untuk mengedit teks langsung.
  * Pastikan kanvas otomatis *scale/fit* terhadap ruang kosong viewport.
* **Panel Kanan — Inspector & Task Sync (Collapsible):**
  * Input **`Title` (Wajib):** Sinkron ke `ep_slides.title` → `tasks.title`.
  * Toggle **`Assign as Task` (`is_task`)**: Jika aktif, munculkan dropdown **`Target Division`**, **`PIC`**, dan **`Due Date`**.
  * **Revision History:** Daftar versi (`version_no`, waktu simpan, pembuat) dari `ep_slide_revisions`.

## 2. Aturan Performa Alpine.js + Konva.js (WAJIB)
* **Jangan** menyimpan objek `Konva.Stage`, `Konva.Layer`, atau `Konva.Transformer` di dalam object `return { ... }` reactive Alpine.js.
* Gunakan variabel modul di luar `Alpine.data('epCanvasEditor', () => { ... })` untuk menyimpan referensi Konva instance agar *frame rate* tetap halus.
* Pada fase frontend-first, simpan hasil `stage.toJSON()` ke `localStorage` dengan key `lensagram_ep_{planId}_revisions` dan buat `thumbnail_url` ringan via `stage.toDataURL({ pixelRatio: 0.25 })`.
* Jangan pernah menyimpan gambar *base64* resolusi tinggi di dalam `konva_json`; gunakan URL gambar.

## 3. Alur Query String `?slide={slideId}`
* Jika user datang dari Modal Trello dengan mengklik slide tertentu (`/ep/1/slides?slide=12`), editor otomatis memilih dan merender slide `id = 12` saat halaman selesai dimuat.

## 4. Konvensi Hasil Impor PPTX (`resources/js/utils/pptxImporter.js`)
* **Tabel** (`p:graphicFrame` → `a:tbl`) tidak punya node bawaan Konva — dirender sebagai `Konva.Group` berisi `Konva.Rect` per sel + `Konva.Text` per paragraf (helper `buildTextBlockGroup`). Teks sel dapat diedit lewat *double-click* yang sama seperti text box biasa.
* **Teks** (`buildTextBlockGroup`): 1 sub-grup `Konva.Group` (`name: 'ep-paragraph'`) per paragraf, berisi `Konva.Text` per segmen gaya. Wrapping dilakukan sendiri (lintas run, kata tidak terbelah) dengan pengukuran nyata, sehingga **tinggi paragraf = tinggi terukur** dan paragraf tidak pernah saling tumpuk; anchor `t/ctr/b` dihitung dari total tinggi nyata. Hanging indent bullet memakai `indent` (baris pertama digeser). Spasi antar baris dari `a:lnSpc` (`lineHeightFactor`/`lineHeightPx`).
* **Edit teks**: klik-ganda segmen mana pun → edit **seluruh paragraf** via textarea (teks asli disimpan di attr grup `plainText`); saat disimpan, gaya per-run disederhanakan menjadi satu segmen bergaya run pertama.
* **Elemen latar layout/master** (footer, dekorasi non-placeholder) ikut dirender di z-order paling belakang dengan `name: 'ep-locked'`, `draggable: false`, `listening: false`. Saat restore dari JSON, flag kunci diterapkan ulang via `contentLayer.find('.ep-locked')`, dan **Select All** mengecualikannya.
* **Background slide** mengikuti rantai warisan `p:bg` slide → `slideLayout` → `slideMaster` (fallback putih), disimpan di `_store.bgs[slideId]` — bukan di `konva_json`.
* **Gambar** tetap memakai referensi `media://...` di `konva_json`; base64 hidup di peta media (aturan §2). Gambar di dalam grup ikut di-*hydrate* via `contentLayer.find('Image')`.
* **Nomor slide** (`a:fld type="slidenum"`) di-resolve menjadi nomor slide asli saat parsing — placeholder `‹#›` tidak pernah tampil.

## 5. Smoke Test PPTX
* `node scripts/test-pptx-import.mjs` — parser: teks, bentuk, tabel (merge/fill/border), background layout/master, field slidenum.
* `node scripts/test-ep-render.mjs` — konverter Konva: struktur tabel, node `ep-locked`, round-trip `Konva.Node.create`.
* `node scripts/debug-pptx.mjs <file.pptx>` / `node scripts/inventory-pptx.mjs <file.pptx>` — diagnostik deck nyata.