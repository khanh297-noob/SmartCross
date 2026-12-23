/**
 * Consistent number, currency, weight, and date formatting.
 */

const vndFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 0,
});

const cnyFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatVnd(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? Math.round(num) : 0;
  return `${vndFormatter.format(safe)} ₫`;
}

export function formatCny(amount, symbol = true) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? Math.round((num + Number.EPSILON) * 100) / 100 : 0;
  const text = cnyFormatter.format(safe);
  return symbol ? `¥${text}` : text;
}

export function formatWeight(weightKg, lang = 'vi') {
  const num = Number(weightKg);
  const safe = Number.isFinite(num) ? Math.round((num + Number.EPSILON) * 100) / 100 : 0;
  const text = lang === 'vi' ? String(safe).replace('.', ',') : String(safe);
  return `${text} kg`;
}

export function formatDateTime(isoString, lang = 'vi') {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
