import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { chartColor, dashboardChartProps } from '../Workspace/dashboardCharts.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const chartProps = dashboardChartProps({
  animation: false,
  indexAxis: 'y',
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { display: false } },
  scales: {
    x: {
      beginAtZero: true,
      border: { display: false },
      grid: { color: chartColor('--nx-border') },
      ticks: { color: chartColor('--nx-text-soft'), precision: 0, maxTicksLimit: 5 },
    },
    y: {
      border: { display: false },
      grid: { display: false },
      ticks: { autoSkip: false, color: chartColor('--nx-text-soft') },
    },
  },
});

export default function RoleDistributionChart({ roles }) {
  const data = {
    labels: roles.map(({ role }) => role),
    datasets: [{
      label: 'Assignments',
      data: roles.map(({ count }) => count),
      backgroundColor: chartColor('--nx-primary'),
      hoverBackgroundColor: chartColor('--nx-primary-700'),
      borderRadius: 4,
      maxBarThickness: 18,
    }],
  };

  return <Bar data={data} {...chartProps} role="img"
    aria-label="Assignments by role. Open View role counts for the values." />;
}
