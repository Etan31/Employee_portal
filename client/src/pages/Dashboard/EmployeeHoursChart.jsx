import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ChartFrame } from '../../components/PreviewUI.jsx';
import { dashboardChartProps } from '../Workspace/dashboardCharts.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();

const chartProps = dashboardChartProps({
  animation: false,
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  scales: {
    x: {
      grid: { display: false },
      border: { color: chartColor('--nx-border-strong') },
      ticks: { color: chartColor('--nx-text-soft'), maxRotation: 0 },
    },
    y: {
      min: 0,
      max: 10,
      border: { display: false },
      grid: { color: chartColor('--nx-border') },
      ticks: { stepSize: 2, color: chartColor('--nx-text-soft'), callback: value => `${value} h` },
    },
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: { label: ({ dataset, formattedValue }) => `${dataset.label}: ${formattedValue} h` },
    },
  },
});

export default function EmployeeHoursChart({ days }) {
  const data = {
    labels: days.map(day => day.label),
    datasets: [
      {
        label: 'Recorded',
        data: days.map(day => day.recorded),
        backgroundColor: chartColor('--nx-primary'),
        borderRadius: 4,
        categoryPercentage: .65,
        maxBarThickness: 24,
      },
      {
        label: 'Scheduled',
        data: days.map(day => day.scheduled),
        backgroundColor: chartColor('--nx-primary-50'),
        borderColor: chartColor('--nx-text-soft'),
        borderWidth: 1,
        borderRadius: 4,
        categoryPercentage: .65,
        maxBarThickness: 24,
      },
    ],
  };

  return <ChartFrame className="edash-plot">
    <Bar data={data} {...chartProps} role="img"
      aria-label="Daily recorded and scheduled hours. The View daily hours table lists each value." />
  </ChartFrame>;
}
