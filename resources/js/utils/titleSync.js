/**
 * Sinkronisasi judul — aturan AGENTS.md #7:
 * saat ep_slides.title berubah, tasks.title dengan ep_slide_id sama ikut ter-update.
 * (Fase mock: array mock disinkronkan in-memory + override di localStorage
 *  agar bertahan setelah reload — saat migrasi DB nanti cukup ganti ke query UPDATE.)
 */
import { epSlides, tasks } from '../mocks/lensagramMock.js';

const SYNC_KEY = 'lensagram_task_title_sync';

function readMap() {
  try {
    return JSON.parse(localStorage.getItem(SYNC_KEY)) ?? {};
  } catch (e) {
    return {};
  }
}

/** Update judul slide + teruskan ke tasks yang tertaut */
export function syncSlideTitle(epSlideId, title) {
  epSlides.forEach((slide) => {
    if (slide.id === epSlideId) slide.title = title;
  });

  tasks.forEach((task) => {
    if (task.ep_slide_id === epSlideId) task.title = title;
  });

  const map = readMap();
  map[epSlideId] = title;
  try {
    localStorage.setItem(SYNC_KEY, JSON.stringify(map));
  } catch (e) {
    /* abaikan */
  }
}

/** Terapkan override judul terpersistir ke daftar tugas */
export function applyTitleSync(taskList) {
  const map = readMap();
  return taskList.map((task) =>
    task.ep_slide_id && map[task.ep_slide_id] ? { ...task, title: map[task.ep_slide_id] } : task,
  );
}
