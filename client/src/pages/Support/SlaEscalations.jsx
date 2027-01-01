import { useId, useState } from 'react';
import {
  ArrowUpRight, ChevronRight, CircleAlert, CircleHelp, Clock3, Flag, History, TimerOff,
} from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { flaggedTickets, summary, unknownTickets } from '../../data/workspace/support.js';
import { dismissRecord } from '../../hooks/useNavigation.js';
import { escalationTimeline, timelineTicket } from '../../data/workspace/support.js';
import { SlaStatus, SupportPage } from './SupportPage.jsx';
import './SlaEscalations.css';

const riskTotals = [
  { label: 'Flagged tickets', value: summary.flagged, icon: Flag, tone: 'flagged' },
  { label: 'At risk', value: summary.atRisk, icon: Clock3, tone: 'warning' },
  { label: 'Breached', value: summary.breached, icon: TimerOff, tone: 'danger' },
  { label: 'Unknown SLA', value: summary.unknown, icon: CircleHelp, tone: 'neutral' },
];

const riskNotes = {
  'At risk': 'This ticket was flagged for review ahead of its SLA deadline.',
  Breached: 'The ticket was still open when its SLA deadline passed.',
  Unknown: 'There is no recorded SLA deadline for this ticket.',
};

function RiskSummary() {
  return <dl className="support-sla__counts" aria-label="SLA snapshot counts">
    {riskTotals.map(({ label, value, icon: Icon, tone }) => <div key={label} data-tone={tone}>
      <dt>{label}</dt>
      <dd>{value ?? 'Unavailable'}<span className="support-sla__count-icon"><Icon size={18} aria-hidden="true" /></span></dd>
    </div>)}
  </dl>;
}

function RiskTicketRow({ ticket, onOpen, linked }) {
  const descriptionId = useId();
  return <li>
    <button type="button" className="support-button support-sla__ticket" autoFocus={linked}
      aria-label={`View ticket ${ticket.id}, ${ticket.subject}`} aria-haspopup="dialog"
      aria-describedby={descriptionId} onClick={() => onOpen(ticket)}>
      <span className="support-sla__ticket-title">
        <strong>{ticket.subject}</strong>
        <span>{ticket.id}</span>
      </span>
      <span className="support-sla__ticket-meta" id={descriptionId}>
        <span>
          <span className="support-sla__meta-label">SLA status</span>
          <SlaStatus ticket={ticket} />
        </span>
        <span>
          <span className="support-sla__meta-label">Deadline</span>
          <span>{ticket.deadline ?? 'Unavailable'}</span>
        </span>
        <span>
          <span className="support-sla__meta-label">Queue / owner</span>
          <span>{ticket.queue} · {ticket.assignee ?? 'Unassigned'}</span>
        </span>
      </span>
      <ChevronRight size={18} aria-hidden="true" />
    </button>
  </li>;
}

function RiskTickets({ title, icon, tickets, onOpen, initialItemId }) {
  const headingId = useId();
  return <section className="support-panel support-sla__tickets" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title={title} icon={icon} />
    {!tickets.length && <PreviewFeedback title="No tickets to show." />}
    <ul className="support-sla__ticket-list" role="list">
      {tickets.map(ticket => <RiskTicketRow key={ticket.id} ticket={ticket} onOpen={onOpen}
        linked={ticket.id === initialItemId} />)}
    </ul>
  </section>;
}

function EscalationTimeline() {
  const headingId = useId();
  return <section className="support-panel support-sla__timeline" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Escalation timeline" icon={History} />
    {timelineTicket && <div className="support-sla__timeline-ticket">
      <div>
        <span>{timelineTicket.id} · {timelineTicket.queue}</span>
        <h3>{timelineTicket.subject}</h3>
      </div>
      <SlaStatus ticket={timelineTicket} />
    </div>}
    {!escalationTimeline.length && <PreviewFeedback title="No escalations to display." />}
    <ol className="support-sla__events" role="list">
      {escalationTimeline.map(event => <li key={event.title} data-tone={event.tone}>
        <time dateTime={event.dateTime}>{event.time}</time>
        <strong>{event.title}</strong>
        <p>{event.description}</p>
      </li>)}
    </ol>
  </section>;
}

function EscalationConfirmation({ ticket, onClose }) {
  return <PreviewDialog title="Escalation preview" variant="confirmation" onClose={onClose}>
    <p>Escalating this ticket would flag it for priority review by the {ticket.queue} queue.</p>
    <LabeledRows rows={[
      ['Ticket', ticket.id],
      ['Subject', ticket.subject],
      ['Owner', ticket.assignee ?? 'Unassigned'],
      ['SLA status', <SlaStatus ticket={ticket} />],
    ]} />
    <PreviewAction explanation="Escalation is unavailable in this preview.">Escalate ticket</PreviewAction>
    <button type="button" className="support-button" onClick={onClose}>Cancel</button>
  </PreviewDialog>;
}

function RiskDetail({ ticket, onClose }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const escalated = ticket.status === 'Escalated';
  const canPreview = !escalated && (ticket.sla === 'At risk' || ticket.sla === 'Breached');

  return <PreviewDialog title={ticket.subject} onClose={onClose} variant="drawer">
    <div className="support-sla__detail-risk">
      <div>
        <span className="support-sla__meta-label">{ticket.id}</span>
        <SlaStatus ticket={ticket} />
      </div>
      <p>{riskNotes[ticket.sla ?? 'Unknown']} {escalated && 'An escalation is already on record.'}</p>
    </div>
    <LabeledRows rows={[
      ['SLA deadline', ticket.deadline],
      ['Queue', ticket.queue],
      ['Owner', ticket.assignee ?? 'Unassigned'],
      ['Ticket status', ticket.status],
      ['Requester', ticket.requester],
    ]} />
    <section className="support-sla__request">
      <h3>Request details</h3>
      <p>{ticket.description}</p>
    </section>
    {canPreview && <button type="button" className="support-button" aria-haspopup="dialog"
      onClick={() => setConfirmOpen(true)}>
      <ArrowUpRight size={16} aria-hidden="true" /> Preview escalation
    </button>}
    {confirmOpen && <EscalationConfirmation ticket={ticket} onClose={() => setConfirmOpen(false)} />}
  </PreviewDialog>;
}

export function SlaEscalations({ state = 'ready', initialItemId }) {
  const [ticket, setTicket] = useState(() => flaggedTickets.find(item => item.id === initialItemId));

  function closeTicket() {
    dismissRecord(ticket?.id);
    setTicket(null);
  }

  return <SupportPage title="SLAs & Escalations" className="support-sla" state={state}
    empty="There are no flagged tickets or tickets without SLA data to show.">
    <RiskSummary />
    <div className="support-sla__layout">
      <div className="support-sla__ticket-panels">
        <RiskTickets title="Flagged tickets" icon={CircleAlert} tickets={flaggedTickets} onOpen={setTicket}
          initialItemId={initialItemId} />
        <RiskTickets title="Unknown SLA" icon={CircleHelp} tickets={unknownTickets} onOpen={setTicket} />
      </div>
      <EscalationTimeline />
    </div>
    {ticket && <RiskDetail ticket={ticket} onClose={closeTicket} />}
  </SupportPage>;
}
