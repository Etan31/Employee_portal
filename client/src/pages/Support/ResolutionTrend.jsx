import { lazy } from 'react';
import { PreviewFeedback } from '../../components/PreviewUI.jsx';
import { WorkspaceChart } from '../../components/WorkspacePreview.jsx';
import { trend as dailyValues } from '../../data/workspace/support.js';
import { formatAmount, isAmount, textOr } from '../Workspace/dashboardValues.js';
import './ResolutionTrend.css';

const SupportTrendChart = lazy(() => import('./SupportTrendChart.jsx'));

const trend = (dailyValues ?? []).map(day => day ?? {});
const ticketSeries = [
  { key: 'received', label: 'Received' },
  { key: 'resolved', label: 'Resolved' },
];
const responseSeries = [{ key: 'responseMinutes', label: 'Minutes' }];

function DailyTrend({ series, unit, caption, heading, dashboard }) {
  if (!trend.some(day => series.some(({ key }) => isAmount(day[key])))) {
    return <PreviewFeedback title="No trend data for this period." />;
  }

  return <>
    <WorkspaceChart className={dashboard ? 'support-trend-plot support-trend-plot--dashboard' : 'support-trend-plot'}>
      <SupportTrendChart trend={trend} series={series} unit={unit} caption={caption} dashboard={dashboard} />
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
  return <DailyTrend series={ticketSeries} unit="Tickets" dashboard={dashboard}
    heading="Tickets" caption="Daily tickets received and resolved" />;
}

export function ResponseTrend() {
  return <DailyTrend series={responseSeries} unit="Minutes" heading="Unit"
    caption="Daily average first response in minutes for resolved tickets" />;
}
