# Architecture & Final ERD v1 — Lensagram Hub

> Dokumen ini mengunci skema data final untuk **OpenCode** sekaligus mencatat penyesuaian dari diagram **`ERD Sistem Internal Lensagram.drawio.html`** ke arsitektur **Trello-style + Google Slides Konva.js**.

## 1. Prinsip Arsitektur Data Final
* **Ramping & Fokus:** `KPI Client`, `client_assets` (terpisah), dan `attachment_url` pada komentar/EP **dihapus** dari scope v1.
* **Pemisahan `leader`:** `leader` adalah level akses lintas layer (`users.system_role`), **bukan** divisi operasional di tabel `divisions`.
* **Editorial Plan Berkelanjutan:** `period_month` **dihapus** dari `editorial_plans` karena **1 klien = 1 deck EP** yang terus dipakai dari bulan ke bulan.
* **Dual-Layer EP (Bebas Konva.js):** Metadata terstruktur (`title`, `is_task`, `target_division_id`, `assigned_pic_user_id`, `due_date`) disimpan ringan di `ep_slides`, sedangkan seluruh isi kreatif bebas hidup di `ep_slide_revisions.konva_json` (menggantikan `plan_items` & `plan_item_specs` yang kaku).

## 2. Catatan Rekonsiliasi dari `ERD Sistem Internal Lensagram.drawio.html`
Agar OpenCode tidak bingung saat membaca file draw.io lama, berikut status perubahannya:

| Tabel / Atribut di Draw.io | Status di Final v1 | Alasan |
| :--- | :--- | :--- |
| `divisions` (`id`, `code`, `name`, `is_confidential`) | **Dipakai** | Hanya untuk divisi kerja: `marketing`, `video_editor`, `graphic_design`, `web_dev`. |
| `users`, `user_division_roles`, `clients` | **Dipakai** | Tambah `users.system_role` (`leader` \| `staff`). |
| `client_admin_docs`, `client_requirements` | **Dipakai** | Mengisi board **Administrasi** & **Requirement** di Layer 3. |
| `client_assets` | **Dihapus** | Digabung sebagai opsional link di EP (`asset_digital_url`). |
| `editorial_plans` (`period_month`, `quota_*`) | **Disederhanakan** | Hapus `period_month` & `quota_*` agar 1 EP berlanjut terus tiap bulan. |
| `plan_items` + `plan_item_specs` | **Diganti `ep_slides`** | Konten kreatif bebas di **Konva.js**, tidak dikunci form statis. |
| `canvas_designs` + `canvas_revisions` | **Menyatu ke `ep_slide_revisions`** | `konva_json`, `thumbnail_url`, `exported_url` langsung melekat ke `ep_slides`. |
| `task_comments.attachment_url` | **Dihapus** | Tidak menggunakan blok *Attachments*. |
| Typo draw.io (`exported_ur`, duplikat `task_id` & `division_id`) | **Diperbaiki** | Gunakan `exported_url` dan 1 kolom FK unik per tabel. |

## 3. Diagram Relasi Final v1 (Mermaid)

```mermaid
erDiagram
    DIVISIONS ||--o{ USER_DIVISION_ROLES : assigns
    USERS ||--o{ USER_DIVISION_ROLES : has
    USERS ||--o{ TASKS : owns_pic
    USERS ||--o{ EP_COMMENTS_ACTIVITY : writes

    CLIENTS ||--o{ CLIENT_ADMIN_DOCS : has
    CLIENTS ||--o{ CLIENT_REQUIREMENTS : receives
    CLIENTS ||--o| EDITORIAL_PLANS : owns_continuous
    CLIENTS ||--o{ TASKS : scopes
    CLIENTS ||--o{ CALENDAR_EVENTS : relates_to

    EDITORIAL_PLANS ||--o{ EP_SLIDES : contains
    EDITORIAL_PLANS ||--o{ EP_COMMENTS_ACTIVITY : streams
    EP_SLIDES ||--o{ EP_SLIDE_REVISIONS : versions
    EP_SLIDES ||--o| TASKS : spawns_when_is_task

    TASKS ||--o{ TASK_COMMENTS : threads_revision
    DIVISIONS ||--o{ TASKS : scopes
```

## 4. Kamus Tabel Final v1

| Kelompok | Tabel | Kolom Inti |
| :--- | :--- | :--- |
| **RBAC & Scope** | `divisions` | `id`, `code` (`marketing`, `video_editor`, `graphic_design`, `web_dev`), `name`, `is_confidential` |
| | `users` | `id`, `name`, `email`, `avatar_url`, `system_role` (`leader` \| `staff`), `is_active` |
| | `user_division_roles` | `id`, `user_id` (FK), `division_id` (FK), `role` (`head` \| `pic` \| `marketing`) |
| | `clients` | `id`, `name`, `slug`, `scope` (`external` \| `internal`), `status` (`active` \| `paused` \| `archived`), `created_at` |
| **Layer 3 Boards** | `client_admin_docs` | `id`, `client_id` (FK), `doc_type` (`quotation` \| `invoice` \| `pks`), `title`, `doc_status`, `amount`, `file_url`, `created_at`, `updated_at` |
| | `client_requirements` | `id`, `client_id` (FK), `title`, `brief`, `priority` (`top` \| `medium` \| `low`), `status` (`open` \| `scoped` \| `closed`), `due_date` |
| **Editorial Plan** | `editorial_plans` | `id`, `client_id` (FK, unique), `title`, `guideline_url` (nullable), `asset_digital_url` (nullable), `created_by` (FK), `updated_at` |
| | `ep_slides` | `id`, `editorial_plan_id` (FK), `slide_order`, **`title`**, `is_task` (bool), `target_division_id` (FK, nullable), `assigned_pic_user_id` (FK, nullable), `due_date` (nullable), `thumbnail_url`, `active_revision_id` (nullable) |
| | `ep_slide_revisions` | `id`, `ep_slide_id` (FK), `version_no`, **`konva_json`**, `thumbnail_url`, `exported_url`, `note`, `created_by` (FK), `created_at` |
| | `ep_comments_activity` | `id`, `editorial_plan_id` (FK), `author_user_id` (FK), `type` (`comment` \| `activity`), `body`, `created_at` |
| **Layer 2 Tracker** | `tasks` | `id`, `division_id` (FK), `client_id` (FK), `ep_slide_id` (FK, nullable), `source_type` (`editorial_plan` \| `manual`), **`title`**, `priority`, `pic_user_id` (FK, nullable), `status` (`not_started` \| `done` \| `revision` \| `finished`), `start_date`, `due_date`, `result_url`, `finished_at` |
| | `task_comments` | `id`, `task_id` (FK), `author_user_id` (FK), `comment_type` (`note` \| `revision_request` \| `revision_reply` \| `approval`), `body`, `created_at` |
| **Global Calendar** | `calendar_events` | `id`, `title`, `event_type` (`client_visit`, `shooting`, `draft_deadline`, `go_live`), `client_id` (FK, nullable), `division_id` (FK, nullable), `start_at`, `end_at`, `gcal_event_id`, `synced_at`, `created_at` |

## 5. Aturan Konsistensi Data
* **Sinkronisasi Judul:** Saat `ep_slides.title` di-update, jalankan sinkronisasi ke `tasks.title` (`WHERE ep_slide_id = ?`).
* **Auto-Task dari Slide:** Saat `ep_slides.is_task` bernilai `true`, pastikan ada tepat 1 baris `tasks` yang tertaut via `ep_slide_id` dengan `pic_user_id = ep_slides.assigned_pic_user_id`.
* **Status & `finished_at`:** Hanya 4 status (`not_started`, `done`, `revision`, `finished`). `finished_at` hanya terisi saat status masuk `finished`.