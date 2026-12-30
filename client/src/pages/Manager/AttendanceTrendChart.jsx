import { CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { chartColor, dashboardChartProps } from '../Workspace/dashboardCharts.js';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

export default function AttendanceTrendChart({ trend, max, shiftCount }) {
  const trendData = {
    labels: trend.map(({ day }) => day),
    datasets: [{
      label: 'Direct reports on shift',
      data: trend.map(({ value }) => value),
      borderColor: chartColor('--nx-primary'),
      backgroundColor: chartColor('--nx-primary'),
      pointRadius: 4,
      pointHoverRadius: 6,
      clip: 6,
      tension: 0.22,
    }],
  };
  const trendChartProps = dashboardChartProps({
    animation: false,
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ({ raw }) => `${shiftCount(raw)} on shift` } },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: chartColor('--nx-border-strong') },
        ticks: { color: chartColor('--nx-text-soft'), maxRotation: 0 },
      },
      y: {
        min: 0,
        max,
        border: { display: false },
        grid: { color: chartColor('--nx-border') },
        ticks: { precision: 0, maxTicksLimit: 7, color: chartColor('--nx-text-soft') },
      },
    },
  });

  return <Line data={trendData} {...trendChartProps} role="img"
    aria-label="Daily direct reports on shift. Values also appear below the chart." />;
}
