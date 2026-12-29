/**
 * layer2Tracker — Division Task Tracker (Layer 2).
 * Split tegas Klien Eksternal / Klien Grup Internal + tabel tugas dengan
 * filter per divisi & per status (4 status, tanpa in_progress).
 * Klik baris tugas / kartu klien membuka modal detail (Trello-style).
 */
import {
  clients,
  clientDisplay,
  divisions,
  tasks,
  users,
  taskComments,
} from '../mocks/lensagramMock';
import {
  STATUS_ORDER,
  statusLabel,
  statusPillClass,
  priorityLabel,
  priorityPillClass,
  scopeLabel,
  scopePillClass,
  initials,
} from '../utils/status';
import { dateRange } from '../utils/format';
import { applyTitleSync } from '../utils/titleSync';
import { detailPayload } from '../utils/detail';

export default function layer2Tracker() {
  return {
    statusFilter: 'all',
    divisionFilter: 'all',

    statusLabel,
    statusPillClass,
    priorityLabel,
    priorityPillClass,
    scopeLabel,
    scopePillClass,
    initials,
    dateRange,

    get statusChips() {
      return [
        { value: 'all', label: 'Semua Status' },
        ...STATUS_ORDER.map((status) => ({ value: status, label: statusLabel(status) })),
      ];
    },

    get divisionChips() {
      return [
        { value: 'all', label: 'Semua Divisi' },
        ...divisions.map((division) => ({ value: division.code, label: division.name })),
      ];
    },

    get filteredTasks() {
      return applyTitleSync(tasks
        .filter((task) => {
          const matchStatus = this.statusFilter === 'all' || task.status === this.statusFilter;
          const matchDivision =
            this.divisionFilter === 'all' ||
            this.divisionById(task.division_id)?.code === this.divisionFilter;
          return matchStatus && matchDivision;
        })
        .map((task) => ({
          ...task,
          pic: task.pic_user_id ? this.userById(task.pic_user_id) : null,
          client: this.clientById(task.client_id),
          division: this.divisionById(task.division_id),
          commentCount: taskComments.filter((comment) => comment.task_id === task.id).length,
        }))
      );
    },

    get externalClients() {
      return this.withProgress(clients.filter((client) => client.scope === 'external'));
    },

    get internalClients() {
      return this.withProgress(clients.filter((client) => client.scope === 'internal'));
    },

    withProgress(list) {
      return list.map((client) => {
        const clientTasks = tasks.filter((task) => task.client_id === client.id);
        const done = clientTasks.filter((task) => task.status === 'finished').length;
        const total = clientTasks.length || 1;
        return {
          ...client,
          display: clientDisplay[client.id] || {},
          taskCount: clientTasks.length,
          percent: Math.round((done / total) * 100),
        };
      });
    },

    userById(id) {
      return users.find((user) => user.id === id) ?? null;
    },

    clientById(id) {
      return clients.find((client) => client.id === id) ?? null;
    },

    divisionById(id) {
      return divisions.find((division) => division.id === id) ?? null;
    },

    /** Buka modal detail kartu (Trello-style) */
    openDetail(kind, id) {
      this.$dispatch('open-card-detail', detailPayload(kind, id));
    },
  };
}
