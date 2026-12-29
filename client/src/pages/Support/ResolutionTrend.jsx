import { CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { PreviewFeedback } from '../../components/PreviewUI.jsx';
import { WorkspaceChart } from '../../components/WorkspacePreview.jsx';
import { trend as dailyValues } from '../../data/sampleSupport.js';
import { dashboardChartProps } from '../Workspace/dashboardCharts.js';
import { formatAmount, isAmount, textOr } from '../Workspace/dashboardValues.js';
import './ResolutionTrend.css';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const trend = (dailyValues ?? []).map(day => day ?? {});
const ticketSeries = [
  { key: 'received', label: 'Received', color: '--nx-text-soft', borderDash: [5, 4], pointStyle: 'rect' },
  { key: 'resolved', label: 'Resolved', color: '--nx-primary', pointStyle: 'circle' },
];
const responseSeries = [{ key: 'responseMinutes', label: 'Minutes', color: '--nx-primary', pointStyle: 'circle' }];

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();
const chartData = series => ({
  labels: trend.map(({ day }) => textOr(day, 'Day unknown')),
  datasets: series.map(({ key, label, color, borderDash, pointStyle }) => ({
    label,
    data: trend.map(day => isAmount(day[key]) ? day[key] : null),
    borderColor: chartColor(color),
    backgroundColor: chartColor(color),
    borderWidth: 2,
    borderDash,
    pointStyle,
    pointRadius: 3,
    pointHoverRadius: 5,
    tension: 0.2,
  })),
});

const chartOptions = unit => ({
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

const volume = { data: chartData(ticketSeries), options: chartOptions('Tickets') };
const dashboardVolume = { ...volume, ...dashboardChartProps(volume.options) };
const response = { data: chartData(responseSeries), options: chartOptions('Minutes') };

function DailyTrend({ series, chart, caption, heading, dashboard }) {
  if (!trend.some(day => series.some(({ key }) => isAmount(day[key])))) {
    return <PreviewFeedback title="No trend data for this period." />;
  }

  return <>
    <WorkspaceChart className={dashboard ? 'support-trend-plot support-trend-plot--dashboard' : 'support-trend-plot'}>
      <Line {...chart} role="img" aria-label={`${caption}. The values are listed below the chart.`} />
    </WorkspaceChart>
    <div className="support-trend-scroll" role="region" tabIndex={0} aria-label={caption}>
      <table className="support-trend-values">
        <caption className="nx-sr-only">{caption}</caption>
        <thead>
          <tr><th scope="col">{heading}</th>{trend.map(({ day, date }, index) =>
            <th key={index} scope="col" aria-label={date}>{textOr(day, 'Day unknown')}</th>)}</tr>
        </thead>
        <tbody>
          {series.map(({ key, label }) => <tr key={key}>
            <th scope="row">{series.length > 1 && <span data-series={key} aria-hidden="true" />}{label}</th>
            {trend.map((day, index) => <td key={index}>{isAmount(day[key]) ? formatAmount(day[key])
              : <abbr title="Unavailable" aria-label="Unavailable">—</abbr>}</td>)}
          </tr>)}
        </tbody>
      </table>
    </div>
  </>;
}

export function ResolutionTrend({ dashboard = false }) {
  return <DailyTrend series={ticketSeries} chart={dashboard ? dashboardVolume : volume} dashboard={dashboard}
    heading="Tickets" caption="Daily tickets received and resolved" />;
}

export function ResponseTrend() {
  return <DailyTrend series={responseSeries} chart={response} heading="Unit"
    caption="Daily average first response in minutes for resolved tickets" />;
}
