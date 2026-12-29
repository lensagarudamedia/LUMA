/**
 * layer3Board — Client Detail Board (Layer 3).
 * Tepat 3 board: Administrasi, Editorial Plan, Requirement.
 * (Sesuai aturan keras: TANPA kolom KPI Client, tanpa blok Attachments.)
 * Kartu dibuat MINIMAL — klik kartu membuka modal detail (Trello-style).
 */
import {
  clientAdminDocs,
  clients,
  clientRequirements,
  editorialPlans,
  epSlides,
  tasks,
} from '../mocks/lensagramMock';
import { priorityLabel, priorityPillClass, scopeLabel, scopePillClass } from '../utils/status';
import { rupiahCompact, shortDate } from '../utils/format';
import { detailPayload } from '../utils/detail';

const DOC_TYPE_LABELS = {
  quotation: 'Quotation',
  invoice: 'Invoice',
  pks: 'PKS',
};

const DOC_STATUS_LABELS = {
  signed: 'Ditandatangani',
  paid: 'Lunas',
  sent: 'Terkirim',
};

const DOC_STATUS_PILLS = {
  signed: 'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
  paid: 'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
  sent: 'bg-light-status-review dark:bg-dark-status-review text-light-on-status-review dark:text-dark-on-status-review',
};

const REQUIREMENT_STATUS_LABELS = {
  open: 'Terbuka',
  scoped: 'Ter-scope',
  closed: 'Selesai',
};

const REQUIREMENT_STATUS_PILLS = {
  open: 'bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral',
  scoped: 'bg-light-status-progress dark:bg-dark-status-progress text-light-on-status-progress dark:text-dark-on-status-progress',
  closed: 'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
};

export default function layer3Board() {
  return {
    client: clients.find((client) => client.slug === 'jan-clift'),

    priorityLabel,
    priorityPillClass,
    scopeLabel,
    scopePillClass,
    rupiahCompact,
    shortDate,

    /* Board 1 — Administrasi (Quotation, Invoice, PKS) */
    get adminDocs() {
      return clientAdminDocs
        .filter((doc) => doc.client_id === this.client.id)
        .map((doc) => ({
          ...doc,
          typeLabel: DOC_TYPE_LABELS[doc.doc_type] ?? doc.doc_type,
          statusLabel: DOC_STATUS_LABELS[doc.doc_status] ?? doc.doc_status,
          statusPill: DOC_STATUS_PILLS[doc.doc_status] ?? DOC_STATUS_PILLS.sent,
        }));
    },

    /* Board 2 — Editorial Plan (1 klien = 1 deck EP berkelanjutan) */
    get epCards() {
      return editorialPlans
        .filter((plan) => plan.client_id === this.client.id)
        .map((plan) => {
          const slides = epSlides.filter((slide) => slide.editorial_plan_id === plan.id);
          return {
            ...plan,
            slideCount: slides.length,
            taskCount: slides.filter((slide) => slide.is_task).length,
          };
        });
    },

    /* Board 3 — Requirement (brief masuk, prioritas, status scope) */
    get requirements() {
      return clientRequirements
        .filter((requirement) => requirement.client_id === this.client.id)
        .map((requirement) => ({
          ...requirement,
          statusLabel: REQUIREMENT_STATUS_LABELS[requirement.status] ?? requirement.status,
          statusPill: REQUIREMENT_STATUS_PILLS[requirement.status] ?? REQUIREMENT_STATUS_PILLS.open,
        }));
    },

    /** Progress ringan EP dari jumlah slide yang sudah menjadi tugas */
    epProgress(plan) {
      const planTasks = tasks.filter((task) =>
        epSlides.some((slide) => slide.id === task.ep_slide_id && slide.editorial_plan_id === plan.id),
      );
      const done = planTasks.filter((task) => task.status === 'finished').length;
      return planTasks.length ? `${done}/${planTasks.length} tugas selesai` : 'Belum ada tugas';
    },

    /** Buka modal detail kartu (Trello-style) */
    openDetail(kind, id) {
      this.$dispatch('open-card-detail', detailPayload(kind, id));
    },
  };
}
