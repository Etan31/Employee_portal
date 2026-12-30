import { useId, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewOptions, SectionHeading } from '../../components/PreviewUI.jsx';
import { auditEvents } from '../../data/sampleAdmin.js';
import { dismissRecord } from '../../hooks/useNavigation.js';
import { AdminPage } from './AdminPage.jsx';
import './SecurityAudit.css';

const filterOptions = [
  { label: 'Event type', value: 'All', options: ['All events', 'Access', 'Staff'] },
  { label: 'Date range', value: '16–18 Dec 2026', options: ['16–18 Dec 2026', '18 Dec 2026', '17 Dec 2026', '16 Dec 2026'] },
];

// The fixtures are already in descending time order. Keep that order within each date.
const eventDays = new Map();
for (const event of auditEvents) {
  const date = event.dateTime.slice(0, 10);
  if (!eventDays.has(date)) eventDays.set(date, []);
  eventDays.get(date).push(event);
}

function AuditFilters() {
  const hintId = useId();

  return <div className="admin-audit__filters" role="group" aria-label="Audit filters" aria-describedby={hintId}>
    <div className="admin-audit__filter-options">
      {filterOptions.map(({ label, value, options }) => <PreviewOptions key={label}
        label={<>{label} · {value}<ChevronDown size={16} aria-hidden="true" /></>}
        options={options} overlay />)}
    </div>
    <p id={hintId}>Filtering is unavailable in this preview.</p>
  </div>;
}

function AuditEvent({ event, onOpen, linked }) {
  const [, time] = event.time.split(' · ');

  return <li className="admin-audit__event">
    <dl className="admin-audit__row">
      <div>
        <dt>Actor</dt>
        <dd>{event.actor}</dd>
      </div>
      <div>
        <dt className="nx-sr-only">Action</dt>
        <dd><strong>{event.action}</strong><span className="admin-audit__meta">{event.category} · {event.id}</span></dd>
      </div>
      <div>
        <dt>Target</dt>
        <dd>{event.target}<span className="admin-audit__meta">{event.targetId}</span></dd>
      </div>
      <div>
        <dt className="nx-sr-only">Time</dt>
        <dd><time dateTime={event.dateTime}>{time}</time></dd>
      </div>
    </dl>
    <button type="button" className="admin-button admin-audit__open" aria-haspopup="dialog" autoFocus={linked}
      aria-label={`View details for ${event.action.toLowerCase()}, ${event.target}, ${event.id}`}
      onClick={() => onOpen(event)}>
      Details<ChevronRight size={15} aria-hidden="true" />
    </button>
  </li>;
}

function AuditDay({ date, events, onOpen, initialItemId }) {
  const titleId = useId();
  const [day] = events[0].time.split(' · ');

  return <section className="admin-audit__day" aria-labelledby={titleId}>
    <h3 id={titleId}><CalendarDays size={16} aria-hidden="true" /><time dateTime={date}>{day}</time></h3>
    <ol>{events.map(event => <AuditEvent key={event.id} event={event} onOpen={onOpen}
      linked={event.id === initialItemId} />)}</ol>
  </section>;
}

function EventDetails({ event, onClose }) {
  return <PreviewDialog title={event.action} onClose={onClose}
    className="nx-preview-dialog nx-preview-dialog--detail admin-audit__dialog">
    <span className="admin-sample">Sample data</span>
    <LabeledRows rows={[
      ['Actor', event.actor], ['Action', event.action], ['Target', event.target],
      ['Time', <time dateTime={event.dateTime}>{event.time}</time>],
      ['Target ID', event.targetId], ['Event ID', event.id], ['Event type', event.category],
    ]} />
    <section className="admin-audit__reason">
      <h3>Reason</h3>
      <p>{event.reason ?? 'Unavailable'}</p>
    </section>
    <details className="admin-audit__change">
      <summary>
        <span><strong>Change summary</strong><span className="admin-audit__meta">{event.field}</span></span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <dl>
        <div><dt>Before</dt><dd>{event.before ?? 'Unavailable'}</dd></div>
        <div><dt>After</dt><dd>{event.after ?? 'Unavailable'}</dd></div>
      </dl>
    </details>
  </PreviewDialog>;
}

export function SecurityAudit({ state = 'ready', initialItemId }) {
  const headingId = useId();
  const [selectedEvent, setSelectedEvent] = useState(() => auditEvents.find(event => event.id === initialItemId));

  function closeEvent() {
    dismissRecord(selectedEvent?.id);
    setSelectedEvent(null);
  }

  return <AdminPage title="Security Audit" className="admin-audit" state={state} empty="No security events in this period.">
    <section className="admin-panel admin-audit__stream" aria-labelledby={headingId}>
      <div className="admin-audit__intro">
        <SectionHeading title="Event history" id={headingId} icon={ShieldCheck} />
        <p>Access and staff changes · Newest first</p>
        <AuditFilters />
      </div>
      <div className="admin-audit__columns admin-audit__row" aria-hidden="true">
        <span>Actor</span><span>Action</span><span>Target</span><span>Time</span>
      </div>
      {[...eventDays].map(([date, events]) => <AuditDay key={date} date={date} events={events}
        onOpen={setSelectedEvent} initialItemId={initialItemId} />)}
    </section>
    {selectedEvent && <EventDetails event={selectedEvent} onClose={closeEvent} />}
  </AdminPage>;
}
