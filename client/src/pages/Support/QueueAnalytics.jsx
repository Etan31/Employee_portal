import { useId } from 'react';
import { CalendarDays, ChevronDown, Clock, Download, Inbox, Layers, List, ShieldCheck, TrendingUp } from 'lucide-react';
import { MetricRow, PreviewFeedback, PreviewOptions, SectionHeading } from '../../components/PreviewUI.jsx';
import { asOf, queues, report, reportPeriod, scope, summary } from '../../data/workspace/support.js';
import { ResolutionTrend, ResponseTrend } from './ResolutionTrend.jsx';
import { SupportPage } from './SupportPage.jsx';
import './QueueAnalytics.css';

const queueOptions = [scope, ...queues.map(({ name }) => name)].filter(Boolean);
const periodOptions = [reportPeriod].filter(Boolean);

const metrics = [
  { label: 'Tickets received', icon: Inbox, value: report.received, detail: report.resolved == null ? null : `${report.resolved} resolved this period` },
  { label: 'Open backlog', icon: Layers, value: summary.open, detail: report.startingBacklog == null ? null : `${report.startingBacklog} open at start of period` },
  { label: 'Avg. first response', icon: Clock, value: report.responseMinutes == null ? null : `${report.responseMinutes} min` },
  { label: 'SLA attainment', icon: ShieldCheck, value: report.attainment, detail: report.met == null || report.measured == null ? null : `${report.met} of ${report.measured} measured` },
];

const queueMeasures = [
  { key: 'received', label: 'Received' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'open', label: 'Open' },
  { key: 'responseMinutes', label: 'Avg. first response', unit: 'min' },
  { key: 'attainment', label: 'SLA met' },
  { key: 'unmeasured', label: 'SLA unmeasured' },
];
const queueRows = queues.map(queue => ({
  ...queue,
  attainment: queue.met != null && queue.measured > 0 ? `${queue.met} of ${queue.measured}` : null,
}));

function QueueBreakdown() {
  return <>
    <table className="nx-preview-table queue-analytics__table">
      <caption className="nx-sr-only">Ticket volume, open backlog and SLA coverage by queue</caption>
      <thead>
        <tr>
          <th scope="col">Queue</th>
          {queueMeasures.map(({ key, label }) => <th key={key} scope="col">{label}</th>)}
        </tr>
      </thead>
      <tbody>
        {queueRows.map(queue => <tr key={queue.name}>
          <th scope="row">{queue.name}</th>
          {queueMeasures.map(({ key, unit }) => <td key={key}>
            {queue[key] == null ? 'Unavailable' : <>{queue[key]}{unit && <> {unit}</>}</>}
          </td>)}
        </tr>)}
      </tbody>
    </table>
    <div className="queue-analytics__queue-list">
      {queueRows.map(queue => <dl key={queue.name} aria-label={queue.name}>
        <div className="queue-analytics__queue-name"><dt className="nx-sr-only">Queue</dt><dd>{queue.name}</dd></div>
        {queueMeasures.map(({ key, label, unit }) =>
          <MetricRow key={key} label={label} value={queue[key]} unit={unit} />
        )}
      </dl>)}
    </div>
  </>;
}

export function QueueAnalytics({ state = 'ready' }) {
  const exportHintId = useId();
  const volumeId = useId();
  const responseId = useId();
  const breakdownId = useId();

  return <SupportPage title="Queue Analytics" className="queue-analytics" context={asOf}
    state={state} empty="No queue figures are available for this period.">
    <div className="queue-analytics__toolbar">
      <div className="queue-analytics__menus">
        <PreviewOptions overlay label={<>
          <Layers size={16} aria-hidden="true" />
          <span><span className="nx-sr-only">Queues </span>{scope ?? 'All queues'}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </>} options={queueOptions} />
        <PreviewOptions overlay label={<>
          <CalendarDays size={16} aria-hidden="true" />
          <span><span className="nx-sr-only">Reporting period </span>{reportPeriod ?? 'Reporting period'}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </>} options={periodOptions} />
      </div>
      <div className="queue-analytics__export">
        <button className="support-button" type="button" disabled aria-describedby={exportHintId}>
          <Download size={16} aria-hidden="true" />Export
        </button>
        <small id={exportHintId}>Export is unavailable in this preview.</small>
      </div>
    </div>

    <dl className="support-panel queue-analytics__metrics" aria-label="Queue performance summary">
      {metrics.map(({ label, icon: Icon, value, detail }) => <div key={label} className="queue-analytics__metric">
        <dt><span><Icon size={16} aria-hidden="true" /></span>{label}</dt>
        <dd><strong>{value ?? 'Unavailable'}</strong>{detail && <small>{detail}</small>}</dd>
      </div>)}
    </dl>

    <div className="queue-analytics__trends">
      <section className="support-panel" aria-labelledby={volumeId}>
        <SectionHeading id={volumeId} icon={TrendingUp} title="Ticket volume" />
        <p className="queue-analytics__note">Daily tickets received and resolved</p>
        <ResolutionTrend />
      </section>
      <section className="support-panel" aria-labelledby={responseId}>
        <SectionHeading id={responseId} icon={Clock} title="First response trend" />
        <p className="queue-analytics__note">Daily average in minutes for resolved tickets</p>
        <ResponseTrend />
      </section>
    </div>

    <section className="support-panel" aria-labelledby={breakdownId}>
      <SectionHeading id={breakdownId} icon={List} title="Queue breakdown" />
      {queueRows.length ? <QueueBreakdown /> : <PreviewFeedback title="No queue figures are available for this period." />}
      {summary.atRisk != null && summary.breached != null && summary.unknown != null && <p className="queue-analytics__note">At the cutoff, {summary.atRisk} open tickets were at risk, {summary.breached} had breached its SLA and {summary.unknown} had an unknown SLA status.</p>}
      {report.measured != null && report.resolved != null && report.unmeasured != null && <p className="queue-analytics__note">SLA attainment covers {report.measured} of {report.resolved} resolved tickets. The remaining {report.unmeasured} had no recorded SLA result.</p>}
    </section>
  </SupportPage>;
}
