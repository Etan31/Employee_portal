import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { ChartFrame } from '../../components/PreviewUI.jsx';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();

const options = {
  animation: false,
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: chartColor('--nx-text-soft'), maxRotation: 0 },
    },
    y: {
      beginAtZero: true,
      grid: { color: chartColor('--nx-border') },
      ticks: { color: chartColor('--nx-text-soft'), callback: value => `${value} h`, precision: 0, maxTicksLimit: 5 },
    },
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: { label: ({ dataset, formattedValue }) => `${dataset.label}: ${formattedValue} h` },
    },
  },
};

export default function AttendanceHoursChart({ values, cadence }) {
  const data = {
    labels: values.map(value => value.label),
    datasets: [
      {
        label: 'Recorded',
        data: values.map(value => value.recorded ?? null),
        backgroundColor: chartColor('--nx-primary'),
        borderRadius: 4,
        maxBarThickness: 36,
      },
      {
        label: 'Scheduled',
        data: values.map(value => value.scheduled ?? null),
        backgroundColor: chartColor('--nx-primary-50'),
        borderColor: chartColor('--nx-text-soft'),
        borderWidth: 1,
        borderRadius: 4,
        maxBarThickness: 36,
      },
    ],
  };

  return <ChartFrame className="attendance-preview-plot">
    <Bar data={data} options={options} role="img"
      aria-label={`${cadence} recorded and scheduled hours. See View chart values for the numbers.`} />
  </ChartFrame>;
}
