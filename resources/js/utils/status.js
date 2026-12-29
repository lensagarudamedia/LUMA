/**
 * Util label & badge status/prioritas — dipakai lintas layer.
 *
 * Aturan AGENTS.md: tasks.status HANYA 4 state (tanpa `in_progress`).
 * Pemetaan warna mengikuti UI_UX_GUIDELINES §5:
 *   not_started → slate netral, done → biru, revision → amber, finished → emerald.
 * (Nama token warna design system tidak selalu sama dengan maknanya —
 *  yang mengikuti pedoman adalah warnanya, bukan nama token-nya.)
 */

export const STATUS_ORDER = ['not_started', 'done', 'revision', 'finished'];

const STATUS_META = {
  not_started: {
    label: 'Belum Dimulai',
    pill: 'bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral',
  },
  done: {
    label: 'Menunggu Review',
    pill: 'bg-light-status-progress dark:bg-dark-status-progress text-light-on-status-progress dark:text-dark-on-status-progress',
  },
  revision: {
    label: 'Revisi',
    pill: 'bg-light-status-review dark:bg-dark-status-review text-light-on-status-review dark:text-dark-on-status-review',
  },
  finished: {
    label: 'Selesai',
    pill: 'bg-light-status-complete dark:bg-dark-status-complete text-light-on-status-complete dark:text-dark-on-status-complete',
  },
};

const PRIORITY_META = {
  top: {
    label: 'Tinggi',
    pill: 'bg-light-status-revision dark:bg-dark-status-revision text-light-on-status-revision dark:text-dark-on-status-revision',
  },
  medium: {
    label: 'Sedang',
    pill: 'bg-light-status-review dark:bg-dark-status-review text-light-on-status-review dark:text-dark-on-status-review',
  },
  low: {
    label: 'Rendah',
    pill: 'bg-light-status-neutral dark:bg-dark-status-neutral text-light-on-status-neutral dark:text-dark-on-status-neutral',
  },
};

const SCOPE_META = {
  external: {
    label: 'Eksternal',
    pill: 'bg-light-status-progress dark:bg-dark-status-progress text-light-on-status-progress dark:text-dark-on-status-progress',
  },
  internal: {
    label: 'Internal',
    pill: 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft',
  },
};

export function statusLabel(status) {
  return STATUS_META[status]?.label ?? status;
}

export function statusPillClass(status) {
  return STATUS_META[status]?.pill ?? STATUS_META.not_started.pill;
}

export function priorityLabel(priority) {
  return PRIORITY_META[priority]?.label ?? priority;
}

export function priorityPillClass(priority) {
  return PRIORITY_META[priority]?.pill ?? PRIORITY_META.low.pill;
}

export function scopeLabel(scope) {
  return SCOPE_META[scope]?.label ?? scope;
}

export function scopePillClass(scope) {
  return SCOPE_META[scope]?.pill ?? SCOPE_META.external.pill;
}

/** Inisial dari nama user, mis. "Livia V." → "LV" */
export function initials(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}
