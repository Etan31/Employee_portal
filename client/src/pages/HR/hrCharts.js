import { leaveTrend } from '../../data/workspace/hr.js';
import { departmentValues, leaveTypeValues } from './hrValues.js';

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();
const labelAxis = {
  border: { display: false },
  grid: { display: false },
  ticks: { color: chartColor('--nx-text-soft'), autoSkip: false, maxRotation: 0 },
};
const valueAxis = {
  beginAtZero: true,
  border: { display: false },
  grid: { color: chartColor('--nx-border') },
  ticks: { color: chartColor('--nx-text-soft'), precision: 0, maxTicksLimit: 5 },
};
const chartOptions = {
  animation: false,
  maintainAspectRatio: false,
};

function tooltipOptions(unit) {
  return {
    legend: { display: false },
    tooltip: { callbacks: { label: ({ formattedValue }) => `${formattedValue} ${unit}` } },
  };
}

function comparisonData(values, label) {
  return {
    labels: values.map(value => value.label),
    datasets: [{
      label,
      data: values.map(value => value.amount),
      backgroundColor: chartColor('--nx-primary'),
      hoverBackgroundColor: chartColor('--nx-primary-700'),
      borderRadius: 4,
      maxBarThickness: 18,
    }],
  };
}

function comparisonOptions(unit) {
  return {
    ...chartOptions,
    indexAxis: 'y',
    scales: { x: valueAxis, y: { ...labelAxis, ticks: { ...labelAxis.ticks, callback: categoryTick } } },
    plugins: tooltipOptions(unit),
  };
}

// Keep the full category in the tooltip and in the accompanying list.
function categoryTick(value) {
  const label = this.getLabelForValue(value);
  const limit = this.chart.width < 300 ? 16 : 24;
  const letters = Array.from(label);
  if (letters.length <= limit) return label;
  const words = label.split(' ');
  if (words.length === 2 && words.every(word => word.length <= limit)) return words;
  return letters.slice(0, limit - 1).join('') + '…';
}

// The dashboard and the report share a single headcount series and axis configuration.
export const headcountData = comparisonData(departmentValues, 'Active employees');
export const headcountOptions = comparisonOptions('employees');
export const distributionData = comparisonData(leaveTypeValues, 'Approved leave');
export const distributionOptions = comparisonOptions('h');

export const dailyLeaveValues = leaveTrend.map(({ date, hours }) => ({ label: date, amount: hours }));
export const trendData = {
  labels: dailyLeaveValues.map(({ label }) => label),
  datasets: [{
    label: 'Approved leave',
    data: dailyLeaveValues.map(({ amount }) => amount),
    borderColor: chartColor('--nx-primary'),
    backgroundColor: chartColor('--nx-primary'),
    borderWidth: 2,
    pointRadius: 4,
    pointHoverRadius: 5,
    clip: 6,
  }],
};
export const trendOptions = {
  ...chartOptions,
  interaction: { mode: 'index', intersect: false },
  scales: { x: labelAxis, y: valueAxis },
  plugins: tooltipOptions('h'),
};
