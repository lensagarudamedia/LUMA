/**
 * Mock Data — Lensagram Hub (Frontend-First)
 *
 * Nama field di file ini WAJIB identik dengan skema `docs/ARCHITECTURE_AND_ERD.md`
 * (Final ERD v1) agar migrasi database & Eloquent nanti tinggal disambungkan.
 * Bagian yang ditandai "UI-only" bukan bagian ERD — hanya bantuan tampilan mockup.
 */

/* =========================================================
 * RBAC & Scope
 * ======================================================= */
export const divisions = [
  { id: 1, code: 'marketing', name: 'Marketing', is_confidential: false },
  { id: 2, code: 'video_editor', name: 'Video Editor', is_confidential: false },
  { id: 3, code: 'graphic_design', name: 'Graphic Design', is_confidential: false },
  { id: 4, code: 'web_dev', name: 'Web Developer', is_confidential: false },
];

export const users = [
  { id: 1, name: 'Arif R.', email: 'arif@lensagram.id', avatar_url: null, system_role: 'leader', is_active: true },
  { id: 2, name: 'Lina M.', email: 'lina@lensagram.id', avatar_url: null, system_role: 'staff', is_active: true },
  { id: 3, name: 'Raka P.', email: 'raka@lensagram.id', avatar_url: null, system_role: 'staff', is_active: true },
  { id: 4, name: 'Livia V.', email: 'livia@lensagram.id', avatar_url: null, system_role: 'staff', is_active: true },
  { id: 5, name: 'Nadia E.', email: 'nadia@lensagram.id', avatar_url: null, system_role: 'staff', is_active: true },
  { id: 6, name: 'Siska K.', email: 'siska@lensagram.id', avatar_url: null, system_role: 'staff', is_active: true },
];

export const userDivisionRoles = [
  { id: 1, user_id: 2, division_id: 1, role: 'head' },
  { id: 2, user_id: 5, division_id: 1, role: 'marketing' },
  { id: 3, user_id: 4, division_id: 2, role: 'pic' },
  { id: 4, user_id: 6, division_id: 3, role: 'pic' },
  { id: 5, user_id: 3, division_id: 4, role: 'head' },
];

export const clients = [
  { id: 1, name: 'Jan & Clift', slug: 'jan-clift', scope: 'external', status: 'active', created_at: '2026-09-01' },
  { id: 2, name: 'Daniswaragas.com', slug: 'daniswaragas', scope: 'external', status: 'active', created_at: '2026-09-08' },
  { id: 3, name: 'Kentara Coffee', slug: 'kentara-coffee', scope: 'external', status: 'active', created_at: '2026-09-15' },
  { id: 4, name: 'Arthama Property', slug: 'arthama-property', scope: 'internal', status: 'active', created_at: '2026-10-01' },
  { id: 5, name: 'Werkudoro', slug: 'werkudoro', scope: 'internal', status: 'active', created_at: '2026-10-12' },
  { id: 6, name: 'Wayang Office', slug: 'wayang-office', scope: 'internal', status: 'active', created_at: '2026-11-01' },
  { id: 7, name: 'Cerapproval', slug: 'cerapproval', scope: 'internal', status: 'paused', created_at: '2026-12-01' },
];

/* =========================================================
 * Layer 3 Boards
 * ======================================================= */
export const clientAdminDocs = [
  {
    id: 1,
    client_id: 1,
    doc_type: 'quotation',
    title: 'Quotation — QT-2026-09',
    doc_status: 'signed',
    amount: 45000000,
    file_url: '#',
    created_at: '2026-09-02',
    updated_at: '2026-09-12',
  },
  {
    id: 2,
    client_id: 1,
    doc_type: 'invoice',
    title: 'Invoice — INV-2026-114',
    doc_status: 'paid',
    amount: 28500000,
    file_url: '#',
    created_at: '2026-11-20',
    updated_at: '2026-12-05',
  },
  {
    id: 3,
    client_id: 1,
    doc_type: 'pks',
    title: 'PKS — Kerja Sama Tahunan',
    doc_status: 'sent',
    amount: null,
    file_url: '#',
    created_at: '2026-11-28',
    updated_at: '2026-12-01',
  },
];

export const clientRequirements = [
  {
    id: 1,
    client_id: 1,
    title: 'Brief Koleksi Walnut Q4',
    brief: 'Tonjolkan keahlian joinery dan caption kuningan untuk koleksi Q4.',
    priority: 'top',
    status: 'open',
    due_date: '2026-12-11',
  },
  {
    id: 2,
    client_id: 1,
    title: 'Banner Landing Promo Akhir Tahun',
    brief: 'Potongan hero desktop & mobile untuk clearance showroom.',
    priority: 'medium',
    status: 'scoped',
    due_date: '2026-12-14',
  },
  {
    id: 3,
    client_id: 1,
    title: 'Scope Katalog Showroom',
    brief: 'Tambah 4 SKU kursi makan ke daftar shoot Desember.',
    priority: 'low',
    status: 'closed',
    due_date: '2026-12-06',
  },
];

/* =========================================================
 * Editorial Plan (1 klien = 1 deck EP berkelanjutan)
 * ======================================================= */
export const editorialPlans = [
  {
    id: 1,
    client_id: 1,
    title: 'EP — Jan & Clift',
    guideline_url: '#',
    asset_digital_url: '#',
    created_by: 5,
    created_at: '2026-09-01',
    updated_at: '2026-12-10',
  },
  {
    id: 2,
    client_id: 3,
    title: 'EP — Kentara Coffee',
    guideline_url: '#',
    asset_digital_url: null,
    created_by: 2,
    created_at: '2026-09-15',
    updated_at: '2026-12-08',
  },
];

const janCliftSlideTitles = [
  'Cover — Koleksi Walnut Q4',
  'Hook — Detail Joinery',
  'Reels #3 — Detail Case Goods',
  'Carousel 01 — Pengenalan Koleksi',
  'Carousel 02 — Material & Finishing',
  'Carousel 03 — Proses Perakitan',
  'Carousel 04 — Inspirasi Ruang Tamu',
  'Carousel 05 — Inspirasi Ruang Makan',
  'Static 01 — Hero Promo Akhir Tahun',
  'Static 02 — Paket Bundling',
  'Static 03 — Testimoni Pelanggan',
  'Reels #1 — Teaser Koleksi',
  'Reels #2 — Behind The Scene Shoot',
  'Reels #4 — Showroom Walkthrough',
  'Story 01 — Countdown Promo',
  'Story 02 — Polling Warna Favorit',
  'Story 03 — Tanya Jawab Material Kayu',
  'Banner — Landing Page Desktop',
  'Banner — Landing Page Mobile',
  'Spesifikasi — Halaman Katalog',
  'SEO — Struktur Heading Katalog',
  'Foto Packshot — Kursi Makan',
  'Foto Packshot — Lemari Bufet',
  'Video Profil — Brand Jan & Clift',
  'Closing — Ajakan Bertindak',
  'Arsip — Referensi Visual Q3',
];

/** id slide yang dijadikan tugas (is_task = true) beserta penugasannya */
const janCliftTaskSlides = {
  3: { division_id: 2, pic_user_id: 4, due_date: '2026-12-11' },
  9: { division_id: 3, pic_user_id: 6, due_date: '2026-12-14' },
  10: { division_id: 3, pic_user_id: 6, due_date: '2026-12-15' },
  12: { division_id: 2, pic_user_id: 4, due_date: '2026-12-12' },
  18: { division_id: 3, pic_user_id: 6, due_date: '2026-12-09' },
  19: { division_id: 3, pic_user_id: 6, due_date: '2026-12-09' },
  22: { division_id: 3, pic_user_id: 6, due_date: '2026-12-16' },
  23: { division_id: 3, pic_user_id: 6, due_date: '2026-12-16' },
  24: { division_id: 2, pic_user_id: 4, due_date: '2026-12-20' },
};

/* Catatan: metadata ringan — `konva_json` TIDAK disertakan di sini.
 * Isi kreatif hidup di `ep_slide_revisions.konva_json` (lihat KONVA_EDITOR_SPEC).
 */
export const epSlides = janCliftSlideTitles.map((title, index) => {
  const id = index + 1;
  const assignment = janCliftTaskSlides[id] || null;
  return {
    id,
    editorial_plan_id: 1,
    slide_order: id,
    title,
    is_task: Boolean(assignment),
    target_division_id: assignment ? assignment.division_id : null,
    assigned_pic_user_id: assignment ? assignment.pic_user_id : null,
    due_date: assignment ? assignment.due_date : null,
    thumbnail_url: null,
    active_revision_id: id <= 3 ? id : null,
  };
});

export const epSlideRevisions = [
  {
    id: 1,
    ep_slide_id: 1,
    version_no: 1,
    konva_json: null,
    thumbnail_url: null,
    exported_url: null,
    note: 'Draft awal layout cover',
    created_by: 5,
    created_at: '2026-12-08 14:20',
  },
  {
    id: 2,
    ep_slide_id: 2,
    version_no: 1,
    konva_json: null,
    thumbnail_url: null,
    exported_url: null,
    note: 'Penyesuaian tipografi headline',
    created_by: 5,
    created_at: '2026-12-09 10:05',
  },
  {
    id: 3,
    ep_slide_id: 3,
    version_no: 2,
    konva_json: null,
    thumbnail_url: null,
    exported_url: 'Reels_03_v2.mp4',
    note: 'Perbaikan exposure detik 00:08',
    created_by: 4,
    created_at: '2026-12-11 09:45',
  },
];

export const epCommentsActivity = [
  {
    id: 1,
    editorial_plan_id: 1,
    author_user_id: 5,
    type: 'activity',
    body: 'Slide "Reels #3 — Detail Case Goods" diubah statusnya menjadi Revisi.',
    created_at: '10 Des · 14:20',
  },
  {
    id: 2,
    editorial_plan_id: 1,
    author_user_id: 5,
    type: 'comment',
    body: '@Livia V. tolong pertajam pencahayaan close-up di detik 00:08 dan tambahkan caption kuningan sebelum export final.',
    created_at: '10 Des · 14:22',
  },
  {
    id: 3,
    editorial_plan_id: 1,
    author_user_id: 4,
    type: 'comment',
    body: 'Siap, sudah saya perbaiki dan upload sebagai Reels_03_v2.mp4 untuk dicek ulang.',
    created_at: '11 Des · 09:45',
  },
  {
    id: 4,
    editorial_plan_id: 1,
    author_user_id: 1,
    type: 'activity',
    body: 'Slide "Banner — Landing Page Desktop" ditandai Selesai.',
    created_at: '11 Des · 10:12',
  },
];

/* =========================================================
 * Layer 2 Tracker
 * ======================================================= */
export const tasks = [
  {
    id: 1,
    division_id: 2,
    client_id: 1,
    ep_slide_id: 3,
    source_type: 'editorial_plan',
    title: 'Reels #3 — Detail Case Goods',
    priority: 'top',
    pic_user_id: 4,
    status: 'revision',
    start_date: '2026-12-08',
    due_date: '2026-12-11',
    result_url: 'Reels_03_v2.mp4',
    finished_at: null,
  },
  {
    id: 2,
    division_id: 2,
    client_id: 3,
    ep_slide_id: null,
    source_type: 'manual',
    title: 'Shooting Konten Reels Kentara',
    priority: 'medium',
    pic_user_id: null,
    status: 'not_started',
    start_date: '2026-12-13',
    due_date: '2026-12-15',
    result_url: null,
    finished_at: null,
  },
  {
    id: 3,
    division_id: 3,
    client_id: 1,
    ep_slide_id: 18,
    source_type: 'editorial_plan',
    title: 'Banner — Landing Page Desktop',
    priority: 'low',
    pic_user_id: 6,
    status: 'finished',
    start_date: '2026-12-04',
    due_date: '2026-12-09',
    result_url: 'Hero_v1.png',
    finished_at: '2026-12-09',
  },
  {
    id: 4,
    division_id: 2,
    client_id: 1,
    ep_slide_id: 24,
    source_type: 'editorial_plan',
    title: 'Video Profil — Brand Jan & Clift',
    priority: 'medium',
    pic_user_id: 4,
    status: 'done',
    start_date: '2026-12-09',
    due_date: '2026-12-18',
    result_url: 'BrandProfile_v1.mp4',
    finished_at: null,
  },
  {
    id: 5,
    division_id: 1,
    client_id: 4,
    ep_slide_id: null,
    source_type: 'manual',
    title: 'Kalender Konten Interaktif Arthama',
    priority: 'medium',
    pic_user_id: 5,
    status: 'done',
    start_date: '2026-12-01',
    due_date: '2026-12-12',
    result_url: 'Kalender_Konten.xlsx',
    finished_at: null,
  },
  {
    id: 6,
    division_id: 4,
    client_id: 2,
    ep_slide_id: null,
    source_type: 'manual',
    title: 'QA Staging Website Daniswaragas',
    priority: 'top',
    pic_user_id: 3,
    status: 'revision',
    start_date: '2026-12-05',
    due_date: '2026-12-13',
    result_url: 'staging.daniswaragas.com',
    finished_at: null,
  },
  {
    id: 7,
    division_id: 3,
    client_id: 1,
    ep_slide_id: 22,
    source_type: 'editorial_plan',
    title: 'Foto Packshot — Kursi Makan',
    priority: 'medium',
    pic_user_id: 6,
    status: 'not_started',
    start_date: '2026-12-14',
    due_date: '2026-12-16',
    result_url: null,
    finished_at: null,
  },
  {
    id: 8,
    division_id: 1,
    client_id: 6,
    ep_slide_id: null,
    source_type: 'manual',
    title: 'Laporan SEO & Sosial November',
    priority: 'low',
    pic_user_id: 2,
    status: 'finished',
    start_date: '2026-11-25',
    due_date: '2026-12-02',
    result_url: 'Laporan_November.pdf',
    finished_at: '2026-12-01',
  },
  {
    id: 9,
    division_id: 4,
    client_id: 5,
    ep_slide_id: null,
    source_type: 'manual',
    title: 'Landing Page Promo Werkudoro',
    priority: 'medium',
    pic_user_id: 3,
    status: 'not_started',
    start_date: '2026-12-16',
    due_date: '2026-12-22',
    result_url: null,
    finished_at: null,
  },
  {
    id: 10,
    division_id: 2,
    client_id: 3,
    ep_slide_id: 12,
    source_type: 'editorial_plan',
    title: 'Reels #1 — Teaser Koleksi',
    priority: 'top',
    pic_user_id: 4,
    status: 'done',
    start_date: '2026-12-06',
    due_date: '2026-12-12',
    result_url: 'Teaser_v1.mp4',
    finished_at: null,
  },
];

export const taskComments = [
  {
    id: 1,
    task_id: 1,
    author_user_id: 5,
    comment_type: 'revision_request',
    body: 'Terangkan pencahayaan close-up joinery di detik 00:08 dan tambahkan overlay caption kuningan sebelum export final.',
    created_at: '10 Des · 14:20',
  },
  {
    id: 2,
    task_id: 1,
    author_user_id: 4,
    comment_type: 'revision_reply',
    body: 'Exposure sudah diperbarui dan styling caption kuningan ditambahkan. Diupload sebagai Reels_03_v2.mp4 untuk dicek ulang.',
    created_at: '11 Des · 09:45',
  },
  {
    id: 3,
    task_id: 3,
    author_user_id: 2,
    comment_type: 'approval',
    body: 'Hero desktop sudah sesuai brief. Boleh lanjut ke versi mobile.',
    created_at: '09 Des · 16:30',
  },
];

/* =========================================================
 * Global Calendar
 * ======================================================= */
export const calendarEvents = [
  {
    id: 1,
    title: 'Kunjungan Klien — Jan & Clift',
    event_type: 'client_visit',
    client_id: 1,
    division_id: null,
    start_at: '2026-12-12 10:00',
    end_at: '2026-12-12 12:00',
    gcal_event_id: null,
    synced_at: null,
    created_at: '2026-12-01',
  },
  {
    id: 2,
    title: 'Shoot Katalog Showroom',
    event_type: 'shooting',
    client_id: 1,
    division_id: 3,
    start_at: '2026-12-16 09:00',
    end_at: '2026-12-16 17:00',
    gcal_event_id: null,
    synced_at: null,
    created_at: '2026-12-02',
  },
  {
    id: 3,
    title: 'Deadline Draft — Reels #3',
    event_type: 'draft_deadline',
    client_id: 1,
    division_id: 2,
    start_at: '2026-12-11 18:00',
    end_at: '2026-12-11 18:00',
    gcal_event_id: null,
    synced_at: null,
    created_at: '2026-12-05',
  },
  {
    id: 4,
    title: 'Go Live — Landing Promo Akhir Tahun',
    event_type: 'go_live',
    client_id: 1,
    division_id: 4,
    start_at: '2026-12-20 09:00',
    end_at: '2026-12-20 09:00',
    gcal_event_id: null,
    synced_at: null,
    created_at: '2026-12-06',
  },
];

/* =========================================================
 * UI-only (bukan bagian ERD — khusus kebutuhan mockup)
 * ======================================================= */

/** Papan rahasia khusus Leader di Layer 1 */
export const confidentialBoards = [
  {
    id: 1,
    title: 'Keuangan & Arus Kas',
    meta: '12 buku besar',
    desc: 'Review retainer Desember & margin vendor',
    owners: ['AR', 'LM'],
    note: 'Diperbarui 2 jam lalu',
  },
  {
    id: 2,
    title: 'Legal & Administrasi',
    meta: '38 dokumen',
    desc: 'Perpanjangan NDA & kontrak klien',
    owners: ['AR', 'NE'],
    note: 'SOP tersinkron',
  },
  {
    id: 3,
    title: 'Kalkulator KPI Staf',
    meta: '15 staf',
    desc: 'Skor Q4 otomatis & log revisi',
    owners: ['AR', 'RP'],
    note: 'Rata-rata 91,5%',
  },
  {
    id: 4,
    title: 'Pelacak Tugas Semua Divisi',
    meta: '104 tugas',
    desc: 'Visibilitas penuh Web, Video & SEO',
    owners: ['AR', 'LV'],
    note: '86 selesai',
  },
];

/** Snapshot kemajuan per divisi di Layer 1 */
export const divisionSnapshots = [
  {
    division_id: 4,
    name: 'Web Developer',
    activePics: 4,
    percent: 88,
    done: 28,
    total: 32,
    unit: 'tugas',
    note: '2 dalam QA',
    noteTone: 'info',
  },
  {
    division_id: 2,
    name: 'Produksi (Video & Grafis)',
    activePics: 6,
    percent: 76,
    done: 31,
    total: 41,
    unit: 'aset',
    note: '4 revisi',
    noteTone: 'warning',
  },
  {
    division_id: 1,
    name: 'Marketing & SEO',
    activePics: 5,
    percent: 94,
    done: 27,
    total: 31,
    unit: 'kampanye',
    note: 'Sesuai target',
    noteTone: 'success',
  },
];

/** Label tambahan untuk kartu klien di Layer 1 & Layer 2 */
export const clientDisplay = {
  1: { tagline: 'EP & Reels', note: 'Jatuh tempo 18 Des' },
  2: { tagline: 'Website', note: 'Staging QA' },
  3: { tagline: 'Konten Feed & Reels', note: 'Terkirim' },
  4: { tagline: 'Kampanye Q4', note: '11 tugas aktif' },
  5: { tagline: 'Video & Grafis', note: '2 revisi' },
  6: { tagline: 'SEO & Sosial', note: 'Sesuai target' },
  7: { tagline: 'Kickoff 15 Des', note: '4 tugas antre' },
};
