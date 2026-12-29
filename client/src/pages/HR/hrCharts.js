import { departments, leaveDistribution, leaveTrend } from '../../data/sampleHR.js';
import { categoryTick, isAmount, textOr } from '../Workspace/dashboardValues.js';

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

export const departmentValues = (departments ?? []).map(item => ({
  label: textOr(item?.name, 'Department unavailable'), amount: isAmount(item?.count) ? item.count : null,
}));
export const leaveTypeValues = (leaveDistribution ?? []).map(item => ({
  label: textOr(item?.label, 'Leave type unavailable'), amount: isAmount(item?.hours) ? item.hours : null,
}));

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
