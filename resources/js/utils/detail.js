/**
 * Pembangun payload untuk cardDetailModal (Trello-style).
 * Board dibuat minimal — informasi lengkap dikirim ke modal saat kartu diklik.
 */
import {
  clients,
  clientDisplay,
  clientAdminDocs,
  clientRequirements,
  confidentialBoards,
  divisions,
  divisionSnapshots,
  editorialPlans,
  epCommentsActivity,
  epSlides,
  tasks,
  taskComments,
  users,
} from '../mocks/lensagramMock';
import {
  statusLabel,
  statusPillClass,
  priorityLabel,
  priorityPillClass,
  scopeLabel,
  scopePillClass,
  initials,
} from './status';
import { dateRange, rupiahCompact, shortDate } from './format';

const DOC_TYPE_LABELS = { quotation: 'Quotation', invoice: 'Invoice', pks: 'PKS' };
const DOC_STATUS_LABELS = { signed: 'Ditandatangani', paid: 'Lunas', sent: 'Terkirim' };
const DOC_STATUS_PILLS = {
  signed: 'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
  paid: 'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
  sent: 'bg-light-status-review dark:bg-dark-status-review text-light-on-status-review dark:text-dark-on-status-review',
};
const REQUIREMENT_STATUS_LABELS = { open: 'Terbuka', scoped: 'Ter-scope', closed: 'Selesai' };
const REQUIREMENT_STATUS_PILLS = {
  open: 'bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral',
  scoped: 'bg-light-status-progress dark:bg-dark-status-progress text-light-on-status-progress dark:text-dark-on-status-progress',
  closed: 'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
};
const COMMENT_TYPE_LABELS = {
  note: 'Catatan',
  revision_request: 'Permintaan Revisi',
  revision_reply: 'Balasan Revisi',
  approval: 'Persetujuan',
};

function userById(id) {
  return users.find((user) => user.id === id) ?? null;
}

function chip(label, pillClass) {
  return { label, pillClass };
}

function metaRow(label, value) {
  return { label, value };
}

/** Komentar tugas → format feed modal */
function taskFeed(taskId) {
  return taskComments
    .filter((comment) => comment.task_id === taskId)
    .map((comment) => {
      const author = userById(comment.author_user_id);
      return {
        initials: initials(author?.name),
        name: author?.name ?? 'Staf',
        text: comment.body,
        time: comment.created_at,
        typeLabel: COMMENT_TYPE_LABELS[comment.comment_type] ?? 'Komentar',
      };
    });
}

/** Komentar & activity EP → format feed modal */
function epFeed(planId) {
  return epCommentsActivity
    .filter((entry) => entry.editorial_plan_id === planId)
    .map((entry) => {
      const author = userById(entry.author_user_id);
      return {
        initials: initials(author?.name),
        name: author?.name ?? 'Staf',
        text: entry.body,
        time: entry.created_at,
        typeLabel: entry.type === 'activity' ? 'Aktivitas' : 'Komentar',
      };
    });
}

export function detailPayload(kind, id) {
  switch (kind) {
    case 'board': {
      const board = confidentialBoards.find((item) => item.id === id);
      return {
        context: 'Layer 1 · Papan Rahasia',
        icon: 'lock',
        title: board.title,
        chips: [chip('Rahasia', 'bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral')],
        description: board.desc,
        meta: [
          metaRow('Ringkasan', board.meta),
          metaRow('Catatan', board.note),
          metaRow('Penanggung Jawab', board.owners.join(', ')),
        ],
        comments: [],
      };
    }

    case 'client': {
      const client = clients.find((item) => item.id === id);
      const display = clientDisplay[client.id] || {};
      const clientTasks = tasks.filter((task) => task.client_id === client.id);
      const counts = {
        total: clientTasks.length,
        active: clientTasks.filter((task) => task.status !== 'finished').length,
        finished: clientTasks.filter((task) => task.status === 'finished').length,
      };
      const aggregateStatus = ['revision', 'done', 'finished'].find((status) =>
        clientTasks.some((task) => task.status === status),
      ) || 'not_started';

      return {
        context: `Klien · ${scopeLabel(client.scope)}`,
        icon: client.scope === 'external' ? 'public' : 'apartment',
        title: client.name,
        chips: [
          chip(scopeLabel(client.scope), scopePillClass(client.scope)),
          chip(statusLabel(aggregateStatus), statusPillClass(aggregateStatus)),
        ],
        description: `${display.tagline ?? ''} — ${display.note ?? 'Tidak ada catatan tambahan.'}`,
        meta: [
          metaRow('Total Tugas', String(counts.total)),
          metaRow('Tugas Aktif', String(counts.active)),
          metaRow('Selesai', String(counts.finished)),
          metaRow('Status Klien', client.status),
        ],
        comments: [],
      };
    }

    case 'division': {
      const division = divisionSnapshots.find((item) => item.division_id === id);
      return {
        context: 'Layer 1 · Snapshot Divisi',
        icon: 'monitoring',
        title: division.name,
        chips: [chip(`${division.percent}%`, 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft')],
        description: `Kemajuan divisi: ${division.done} dari ${division.total} ${division.unit} telah selesai.`,
        meta: [
          metaRow('PIC Aktif', String(division.activePics)),
          metaRow('Progres', `${division.done} / ${division.total} ${division.unit}`),
          metaRow('Catatan', division.note),
        ],
        comments: [],
      };
    }

    case 'task': {
      const task = tasks.find((item) => item.id === id);
      const client = clients.find((item) => item.id === task.client_id);
      const division = divisions.find((item) => item.id === task.division_id);
      const pic = userById(task.pic_user_id);

      return {
        context: `Layer 2 · ${division?.name ?? 'Divisi'}`,
        icon: 'checklist',
        title: task.title,
        chips: [
          chip(statusLabel(task.status), statusPillClass(task.status)),
          chip(`Prioritas: ${priorityLabel(task.priority)}`, priorityPillClass(task.priority)),
          chip(task.source_type === 'editorial_plan' ? 'Dari EP' : 'Manual', 'bg-light-surface-subtle dark:bg-dark-surface-subtle text-light-on-surface-subtle dark:text-dark-on-surface-subtle'),
        ],
        description: task.result_url
          ? `Hasil / deliverable tersedia: ${task.result_url}`
          : 'Belum ada hasil / deliverable yang diunggah untuk tugas ini.',
        meta: [
          metaRow('Scope', scopeLabel(client?.scope)),
          metaRow('Klien / Proyek', client?.name ?? '—'),
          metaRow('PIC', pic?.name ?? 'Belum ada PIC'),
          metaRow('Tanggal', dateRange(task.start_date, task.due_date)),
          metaRow('Hasil', task.result_url ?? '—'),
        ],
        comments: taskFeed(task.id),
      };
    }

    case 'adminDoc': {
      const doc = clientAdminDocs.find((item) => item.id === id);
      return {
        context: 'Layer 3 · Jan & Clift · Administrasi',
        icon: 'folder_open',
        title: doc.title,
        chips: [
          chip(doc.statusLabel ?? DOC_STATUS_LABELS[doc.doc_status], DOC_STATUS_PILLS[doc.doc_status]),
          chip(DOC_TYPE_LABELS[doc.doc_type] ?? doc.doc_type, 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'),
        ],
        description: `Dokumen ${DOC_TYPE_LABELS[doc.doc_type] ?? doc.doc_type} klien Jan & Clift. Klik lampiran file untuk melihat dokumen lengkap.`,
        meta: [
          metaRow('Jenis', DOC_TYPE_LABELS[doc.doc_type] ?? doc.doc_type),
          metaRow('Status', DOC_STATUS_LABELS[doc.doc_status] ?? doc.doc_status),
          metaRow('Nilai', doc.amount ? rupiahCompact(doc.amount) : '—'),
          metaRow('Diperbarui', shortDate(doc.updated_at)),
          metaRow('File', doc.file_url ?? '—'),
        ],
        comments: [],
      };
    }

    case 'ep': {
      const plan = editorialPlans.find((item) => item.id === id);
      const slides = epSlides.filter((slide) => slide.editorial_plan_id === plan.id);
      const taskCount = slides.filter((slide) => slide.is_task).length;

      return {
        context: 'Layer 3 · Editorial Plan',
        icon: 'view_carousel',
        title: plan.title,
        chips: [
          chip('Editorial Plan', 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft'),
          chip(`${slides.length} slide`, 'bg-light-status-progress dark:bg-dark-status-progress text-light-on-status-progress dark:text-dark-on-status-progress'),
        ],
        description: 'Deck Editorial Plan berkelanjutan untuk klien ini — bulan baru cukup ditambahkan sebagai slide baru di deck yang sama. Buka Slides Editor untuk mengelola isi slide (fase berikutnya).',
        meta: [
          metaRow('Jumlah Slide', String(slides.length)),
          metaRow('Slide Bertugas', String(taskCount)),
          metaRow('Guideline', plan.guideline_url ?? '—'),
          metaRow('Asset Digital', plan.asset_digital_url ?? '—'),
          metaRow('Diperbarui', plan.updated_at),
        ],
        comments: epFeed(plan.id),
      };
    }

    case 'requirement': {
      const requirement = clientRequirements.find((item) => item.id === id);
      return {
        context: 'Layer 3 · Jan & Clift · Requirement',
        icon: 'assignment',
        title: requirement.title,
        chips: [
          chip(`Prioritas: ${priorityLabel(requirement.priority)}`, priorityPillClass(requirement.priority)),
          chip(REQUIREMENT_STATUS_LABELS[requirement.status] ?? requirement.status, REQUIREMENT_STATUS_PILLS[requirement.status]),
        ],
        description: requirement.brief,
        meta: [
          metaRow('Prioritas', priorityLabel(requirement.priority)),
          metaRow('Status', REQUIREMENT_STATUS_LABELS[requirement.status] ?? requirement.status),
          metaRow('Jatuh Tempo', requirement.due_date),
        ],
        comments: [],
      };
    }

    case 'support': {
      const isSchedule = id === 'jadwal';
      return {
        context: 'Layer 3 · Editorial Plan',
        icon: isSchedule ? 'calendar_month' : 'tune',
        title: isSchedule ? 'Kalender Konten Interaktif' : 'Panduan Brand & Copywriting',
        chips: [
          chip(isSchedule ? 'Jadwal' : 'Panduan', 'bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral'),
        ],
        description: isSchedule
          ? 'Jadwal publikasi bulanan & agenda produksi klien Jan & Clift. Setiap aktivitas produksi dan deadline tampil terpusat di sini.'
          : "Tone of voice, Do's & Don'ts, dan aturan visual brand Jan & Clift. Pastikan seluruh konten mengikuti panduan ini sebelum diajukan review.",
        meta: [
          metaRow('Klien', 'Jan & Clift'),
          metaRow('Diperbarui', '10 Des'),
        ],
        comments: [],
      };
    }

    default:
      return {
        context: 'Detail',
        icon: 'info',
        title: 'Detail',
        chips: [],
        description: '',
        meta: [],
        comments: [],
      };
  }
}
