# Build Plan — Lensagram Hub (Frontend-First)

> Checklist bertahap untuk mengarahkan **OpenCode**. Kerjakan satu phase sampai selesai dan tervalidasi sebelum lanjut ke phase berikutnya.

## Phase 1: Global Shell, Theme & Mock Data
- [ ] Pastikan `konva` terinstall dan terhubung di `resources/js/app.js`.
- [ ] Buat `resources/js/mocks/lensagramMock.js` sesuai skema di `docs/ARCHITECTURE_AND_ERD.md` (termasuk minimal 1 klien dengan **25+ mock slides** untuk menguji pagination 10 + Load more + Search).
- [ ] Buat `resources/views/layouts/app.blade.php` dengan **Light/Dark Mode**, Top Header + **Role Switcher**, dan **Floating Bottom Navigation Dock**.
- [ ] Daftarkan route dasar di `routes/web.php`.

## Phase 2: Layer 3 — Client Board & Modal Trello EP
- [ ] Bangun `resources/views/layer3/client-board.blade.php` dengan tepat **3 board**: Administrasi, Editorial Plan, Requirement.
- [ ] Bangun `resources/views/layer3/partials/ep-modal.blade.php` & `resources/js/components/epModal.js`.
- [ ] Validasi: List slide menampilkan **10 item pertama**, ada tombol **`Load more`**, ada **`Search`**, ada **`Open Slides Editor`**, ada **Comments & Activity**, dan **tidak ada blok Attachments**.

## Phase 3: Full-Screen Konva.js Editor (Google Slides Style)
- [ ] Bangun `resources/views/ep/editor.blade.php` & `resources/js/components/epCanvasEditor.js`.
- [ ] Pastikan `Konva.Stage` / `Layer` / `Transformer` berada di luar reactive proxy Alpine.js.
- [ ] Implementasikan *filmstrip* kiri (`+ Slide`, pilih slide, indikator `is_task`), toolbar dasar (Text, Shape, Image, Ratio), simpan ke `localStorage`, dan *inspector* kanan (`title`, `is_task`, PIC, revision history).
- [ ] Validasi deep-link `/ep/{planId}/slides?slide={slideId}`.

## Phase 4: Layer 2 — Division Task Tracker & Sinkronisasi
- [ ] Bangun `resources/views/layer2/tracker.blade.php` dengan split **External** / **Internal**.
- [ ] Implementasikan 4 status wajib (`not_started`, `done`, `revision`, `finished`), modal detail tugas + thread komentar revisi, dan link balik ke slide EP.
- [ ] Validasi sinkronisasi judul `ep_slides.title` → `tasks.title`.

## Phase 5: Layer 1 — Leader Workspace
- [ ] Bangun `resources/views/layer1/dashboard.blade.php` berisi ringkasan lintas divisi dan daftar semua klien (External & Internal).
- [ ] Rapikan responsivitas, kontras Dark/Light mode, dan transisi antar layer.