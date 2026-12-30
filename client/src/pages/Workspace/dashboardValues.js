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
