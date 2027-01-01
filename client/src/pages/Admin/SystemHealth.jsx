import { useState } from 'react';
import { CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  Activity, ChevronRight, ClipboardList, History, TrendingUp,
} from 'lucide-react';
import {
  LabeledRows, PreviewDialog, PreviewFeedback, PreviewStatus, PreviewTabs, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { WorkspaceChart } from '../../components/WorkspacePreview.jsx';
import { asOf } from '../../data/workspace/admin.js';
import { availabilityDates, availabilityPeriod, healthIncidents, healthJobs, healthServices } from '../../data/workspace/admin.js';
import { AdminPage } from './AdminPage.jsx';
import './SystemHealth.css';

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const statusTones = {
  Healthy: 'positive', Degraded: 'warning', Completed: 'positive', Failed: 'danger',
  Delayed: 'warning', Open: 'warning', Resolved: 'positive',
};
const serviceTabs = healthServices.map(({ id, name }) => ({ id, label: name }));
const chartColor = token => ({ chart }) => getComputedStyle(chart.canvas).getPropertyValue(token).trim();
const formatAvailability = value => value == null ? 'Unavailable' : `${value.toFixed(2)}%`;

const chartOptions = {
  animation: false,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  layout: { padding: { top: 6, right: 8, left: 2 } },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: chartColor('--nx-text-soft'), maxRotation: 0 },
    },
    y: {
      min: 98,
      max: 100,
      grid: { color: chartColor('--nx-border') },
      ticks: { color: chartColor('--nx-text-soft'), stepSize: 0.5, callback: value => `${value}%` },
    },
  },
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { label: ({ raw }) => formatAvailability(raw) } },
  },
};

function HealthStatus({ status }) {
  return <PreviewStatus tone={statusTones[status]}>{status ?? 'Unavailable'}</PreviewStatus>;
}

function ServiceSnapshot() {
  return <section className="admin-panel" aria-labelledby="admin-health-services">
    <SectionHeading id="admin-health-services" icon={Activity} title="Service status" />
    {!healthServices.length && <PreviewFeedback title="No service statuses to show." />}
    <ul className="admin-health__services" role="list">
      {healthServices.map(({ id, name, status, note }) => <li key={id}>
        <h3>{name}</h3>
        <HealthStatus status={status} />
        <p>{note}</p>
      </li>)}
    </ul>
  </section>;
}

function AvailabilityValues({ service }) {
  return <table className="admin-health__values">
    <caption className="nx-sr-only">{service.name} availability, {availabilityPeriod}</caption>
    <thead><tr><th scope="col">Date</th><th scope="col">Availability</th></tr></thead>
    <tbody>{availabilityDates.map(({ date, label }, index) => <tr key={date}>
      <th scope="row"><time dateTime={date}>{label}</time></th>
      <td>{formatAvailability(service.measurements[index])}</td>
    </tr>)}</tbody>
  </table>;
}

function AvailabilityTrend() {
  const [selected, setSelected] = useState(healthServices[0]?.id);
  const service = healthServices.find(({ id }) => id === selected);
  const chartData = {
    labels: availabilityDates.map(({ label }) => label),
    datasets: [{
      label: service?.name,
      data: service?.measurements ?? [],
      borderColor: chartColor('--nx-primary'),
      backgroundColor: chartColor('--nx-primary'),
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6,
      spanGaps: false,
      clip: 6,
    }],
  };

  return <section className="admin-panel" aria-labelledby="admin-health-trend">
    <SectionHeading id="admin-health-trend" icon={TrendingUp} title="Availability trend" />
    {service && availabilityDates.length ? <>
      <p className="admin-health__period">{availabilityPeriod}</p>
      <PreviewTabs tabs={serviceTabs} selected={selected} onSelect={setSelected} />
      <figure className="admin-health__figure" aria-labelledby="admin-health-figure">
        <figcaption id="admin-health-figure">
          <strong>{service.name}</strong>
          <span>Latest availability <strong>{formatAvailability(service.availability)}</strong></span>
        </figcaption>
        <div className="admin-health__trend">
          <WorkspaceChart className="admin-health__plot">
            <Line data={chartData} options={chartOptions} role="img"
              aria-label={`${service.name} availability percentage by date, ${availabilityPeriod}. Exact values follow in the table.`} />
          </WorkspaceChart>
          <AvailabilityValues service={service} />
        </div>
      </figure>
    </> : <PreviewFeedback title="No availability measurements to display." />}
  </section>;
}

function RecentJobs() {
  return <section className="admin-panel" aria-labelledby="admin-health-jobs">
    <SectionHeading id="admin-health-jobs" icon={ClipboardList} title="Recent jobs" />
    {!healthJobs.length && <PreviewFeedback title="No recent jobs to display." />}
    <ul className="admin-health__jobs" role="list">
      {healthJobs.map(({ name, status, time, dateTime, summary }) => <li key={name}>
        <div className="admin-health__job-name"><h3>{name}</h3><p>{summary}</p></div>
        <dl className="admin-health__job-meta">
          <div><dt>Status</dt><dd><HealthStatus status={status} /></dd></div>
          <div><dt>Last run</dt><dd>{time ? <time dateTime={dateTime}>{time}</time> : 'Unavailable'}</dd></div>
        </dl>
      </li>)}
    </ul>
  </section>;
}

function IncidentHistory({ onOpen }) {
  return <section className="admin-panel" aria-labelledby="admin-health-incidents">
    <SectionHeading id="admin-health-incidents" icon={History} title="Incident history" />
    {!healthIncidents.length && <PreviewFeedback title="No incidents to display." />}
    <ol className="admin-health__incidents" role="list">
      {healthIncidents.map(incident => <li key={incident.id}>
        <button type="button" aria-haspopup="dialog" onClick={() => onOpen(incident)}>
          <span className="admin-health__incident-copy">
            <strong>{incident.title}</strong>
            <time dateTime={incident.dateTime}>{incident.time}</time>
          </span>
          <HealthStatus status={incident.status} />
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </li>)}
    </ol>
  </section>;
}

function IncidentDetail({ incident, onClose }) {
  return <PreviewDialog title={incident.title} onClose={onClose}>
    <LabeledRows rows={[
      ['Service', incident.service],
      ['Status', <HealthStatus status={incident.status} />],
      ['Event time', <time dateTime={incident.dateTime}>{incident.time}</time>],
    ]} />
    <div className="admin-health__incident-detail">
      <h3>Impact</h3>
      <p>{incident.impact}</p>
      <h3>Update as of {asOf}</h3>
      <p>{incident.update}</p>
    </div>
  </PreviewDialog>;
}

export function SystemHealth({ state = 'ready' }) {
  const [incident, setIncident] = useState(null);

  return <AdminPage title="System Health" className="admin-health" state={state}
    empty="No service, job or incident records to show for this period.">
    <ServiceSnapshot />
    <AvailabilityTrend />
    <div className="admin-health__operations">
      <RecentJobs />
      <IncidentHistory onOpen={setIncident} />
    </div>
    {incident && <IncidentDetail incident={incident} onClose={() => setIncident(null)} />}
  </AdminPage>;
}
