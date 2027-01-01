import { useId, useState } from 'react';
import { CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { CalendarDays, ChevronDown, ClipboardCheck, Clock, Download, List, TrendingUp, UsersRound } from 'lucide-react';
import { PreviewFeedback, PreviewOptions, PreviewTable, PreviewTabs, SectionHeading } from '../../components/PreviewUI.jsx';
import { coverage, reportPeriod } from '../../data/workspace/manager.js';
import {
  teamReportDays, teamReportMeasures, teamReportRanges, teamReportTable,
} from '../../data/workspace/manager.js';
import { ManagerChart, ManagerPage } from './ManagerPage.jsx';
import './TeamReports.css';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const measureIcons = { attendance: UsersRound, leave: Clock, tasks: ClipboardCheck };
const reportTabs = [
  { id: 'attendance', label: 'Attendance' },
  { id: 'leave', label: 'Leave' },
  { id: 'tasks', label: 'Tasks' },
];
const tableColumns = [
  { key: 'date', label: 'Day' },
  { key: 'attendance', label: 'On shift' },
  { key: 'leave', label: 'Leave' },
  { key: 'tasks', label: 'Tasks done' },
];

const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();

function ReportTrend({ measure, tableId }) {
  const data = {
    labels: teamReportDays.map(day => day.id),
    datasets: [{
      label: measure.series,
      data: teamReportDays.map(day => day[measure.id]),
      borderColor: chartColor('--nx-primary'),
      backgroundColor: chartColor('--nx-primary'),
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 5,
      clip: 6,
    }],
  };
  const options = {
    animation: false,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: chartColor('--nx-text-soft'), maxRotation: 0 },
      },
      y: {
        min: 0,
        max: measure.scaleMax,
        grid: { color: chartColor('--nx-border') },
        ticks: { color: chartColor('--nx-text-soft'), precision: 0, maxTicksLimit: 5 },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ({ dataset, formattedValue }) => {
            const amount = {
              attendance: `${formattedValue} of ${coverage.total}`,
              leave: `${formattedValue} h`,
              tasks: formattedValue,
            };
            return `${dataset.label}: ${amount[measure.id]}`;
          },
        },
      },
    },
  };

  return <figure className="mgr-reports__figure">
    <figcaption>
      <strong><span aria-hidden="true" />{measure.series}</strong>
      <span>{reportPeriod} · {measure.unit} per day</span>
    </figcaption>
    <ManagerChart className="mgr-reports__plot">
      <Line data={data} options={options} role="img"
        aria-label={`${measure.series}, ${measure.unit.toLowerCase()} per day, ${reportPeriod}. Values in the Daily breakdown table.`}
        aria-describedby={tableId} />
    </ManagerChart>
  </figure>;
}

export function TeamReports({ state }) {
  const [selected, setSelected] = useState('attendance');
  const measure = teamReportMeasures.find(item => item.id === selected);
  const exportHintId = useId();
  const trendId = useId();
  const breakdownId = useId();
  const tableHintId = useId();

  return <ManagerPage title="Team Reports" state={state} empty="No team report values are available for this period."
    context={reportPeriod} className="mgr-reports">
    <div className="mgr-reports__toolbar">
      <PreviewOptions label={<>
        <CalendarDays size={16} aria-hidden="true" />
        <span><span className="nx-sr-only">Reporting period </span>{reportPeriod ?? 'Reporting period'}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </>} options={teamReportRanges} />
      <div className="mgr-reports__export">
        <button className="mgr-button" type="button" disabled aria-describedby={exportHintId}>
          <Download size={16} aria-hidden="true" />Export
        </button>
        <small id={exportHintId}>Export is unavailable in this preview.</small>
      </div>
    </div>

    {teamReportMeasures.length > 0 && <dl className="mgr-panel mgr-reports__metrics" aria-label="Period totals">
      {teamReportMeasures.map(({ id, metric, value, detail }) => {
        const Icon = measureIcons[id];
        return <div className="mgr-reports__metric" key={id}>
          <dt><span><Icon size={16} aria-hidden="true" /></span>{metric}</dt>
          <dd><strong>{value}</strong><small>{detail}</small></dd>
        </div>;
      })}
    </dl>}

    <div className="mgr-reports__comparison">
      <section className="mgr-panel" aria-labelledby={trendId}>
        <SectionHeading icon={TrendingUp} title="Daily trend" id={trendId} />
        <PreviewTabs tabs={reportTabs} selected={selected} onSelect={setSelected} />
        {measure && teamReportDays.length ? <ReportTrend measure={measure} tableId={tableHintId} /> :
          <PreviewFeedback title={`No ${selected} data for this period.`} />}
      </section>
      <section className="mgr-panel mgr-reports__breakdown" aria-labelledby={breakdownId}>
        <SectionHeading icon={List} title="Daily breakdown" id={breakdownId} />
        {coverage.total != null && <p className="mgr-reports__table-note" id={tableHintId}>On-shift counts are out of {coverage.total} direct reports each day.</p>}
        <PreviewTable caption={reportPeriod ? `Daily values · ${reportPeriod}` : 'Daily values'} columns={tableColumns} rows={teamReportTable} />
      </section>
    </div>
  </ManagerPage>;
}
