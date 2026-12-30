import { CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { chartColor, dashboardChartProps } from '../Workspace/dashboardCharts.js';
import { isAmount, textOr } from '../Workspace/dashboardValues.js';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const chartOptions = (trend, unit) => ({
  animation: false,
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        title: ([point]) => trend[point.dataIndex].date,
        label: ({ dataset, formattedValue }) => `${dataset.label}: ${formattedValue}`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: chartColor('--nx-text-soft'), maxRotation: 0 },
    },
    y: {
      beginAtZero: true,
      border: { display: false },
      grid: { color: chartColor('--nx-border') },
      ticks: { color: chartColor('--nx-text-soft'), precision: 0, maxTicksLimit: 5 },
      title: { display: true, text: unit, color: chartColor('--nx-text-soft') },
    },
  },
});

export default function SupportTrendChart({ trend, series, unit, caption, dashboard }) {
  const data = {
    labels: trend.map(({ day }) => textOr(day, 'Day unknown')),
    datasets: series.map(({ key, label }) => {
      const received = key === 'received';
      const color = chartColor(received ? '--nx-text-soft' : '--nx-primary');
      return {
        label,
        data: trend.map(day => isAmount(day[key]) ? day[key] : null),
        borderColor: color,
        backgroundColor: color,
        borderWidth: 2,
        borderDash: received ? [5, 4] : undefined,
        pointStyle: received ? 'rect' : 'circle',
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.2,
      };
    }),
  };
  const options = chartOptions(trend, unit);
  const props = dashboard ? dashboardChartProps(options) : { options };

  return <Line data={data} {...props} role="img" aria-label={`${caption}. The values are listed below the chart.`} />;
}
