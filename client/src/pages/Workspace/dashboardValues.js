const number = new Intl.NumberFormat();

export function isAmount(value) {
  return Number.isFinite(value) && value >= 0;
}

export function formatAmount(value) {
  return isAmount(value) ? number.format(value) : 'Unavailable';
}

export function textOr(value, fallback = 'Unavailable') {
  return typeof value === 'string' && value.trim() ? value : fallback;
}

// A partial breakdown would stretch the known segments to fill the entire bar.
export function hasBreakdown(total, parts) {
  return isAmount(total) && total > 0 && parts.every(isAmount) &&
    parts.reduce((sum, part) => sum + part, 0) === total;
}

// Keep the full category in the tooltip and in the accompanying list.
export function categoryTick(value) {
  const label = this.getLabelForValue(value);
  const limit = this.chart.width < 300 ? 16 : 24;
  const letters = Array.from(label);
  if (letters.length <= limit) return label;
  const words = label.split(' ');
  if (words.length === 2 && words.every(word => word.length <= limit)) return words;
  return letters.slice(0, limit - 1).join('') + '…';
}
