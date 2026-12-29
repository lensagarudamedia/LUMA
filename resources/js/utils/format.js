/** Format tanggal pendek ala mock: "2026-12-11" → "11 Des" */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function shortDate(iso) {
  if (!iso) return '—';
  const [year, month, day] = String(iso).split('-').map(Number);
  if (!year || !month || !day) return iso;
  return `${day} ${MONTHS[month - 1]}`;
}

/** Rentang tanggal: "2026-12-08"–"2026-12-11" → "08 Des – 11 Des" */
export function dateRange(startIso, endIso) {
  return `${shortDate(startIso)} – ${shortDate(endIso)}`;
}

/** Rupiah ringkas: 28500000 → "Rp 28,5 jt" */
export function rupiahCompact(amount) {
  if (amount === null || amount === undefined) return '—';
  if (amount >= 1_000_000) {
    const value = (amount / 1_000_000).toFixed(1).replace('.0', '').replace('.', ',');
    return `Rp ${value} jt`;
  }
  return `Rp ${new Intl.NumberFormat('id-ID').format(amount)}`;
}
