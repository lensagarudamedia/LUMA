/**
 * layer1Workspace — Leader Workspace (Layer 1).
 * 4 kolom: Papan Rahasia, Semua Klien Eksternal, Semua Klien Grup Internal, Snapshot Divisi.
 * Kartu dibuat MINIMAL — klik kartu membuka modal detail (Trello-style).
 */
import {
  clients,
  confidentialBoards,
  divisionSnapshots,
  clientDisplay,
  tasks,
} from '../mocks/lensagramMock';
import { statusLabel, statusPillClass, initials } from '../utils/status';
import { detailPayload } from '../utils/detail';

export default function layer1Workspace() {
  return {
    confidentialBoards,
    divisionSnapshots,
    clientDisplay,
    statusLabel,
    statusPillClass,
    initials,

    get externalClients() {
      return this.withStats(clients.filter((client) => client.scope === 'external'));
    },

    get internalClients() {
      return this.withStats(clients.filter((client) => client.scope === 'internal'));
    },

    /** Status agregat mock: revisi > menunggu review > selesai > belum dimulai */
    withStats(list) {
      return list.map((client) => {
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
          ...client,
          counts,
          aggregateStatus,
          display: this.clientDisplay[client.id] || {},
        };
      });
    },

    noteToneClass(tone) {
      return {
        info: 'text-light-on-status-progress dark:text-dark-on-status-progress',
        warning: 'text-light-on-status-review dark:text-dark-on-status-review',
        success: 'text-light-on-status-complete dark:text-dark-on-status-complete',
      }[tone] || 'text-light-text-muted dark:text-dark-text-muted';
    },

    /** Buka modal detail kartu (Trello-style) */
    openDetail(kind, id) {
      this.$dispatch('open-card-detail', detailPayload(kind, id));
    },
  };
}
