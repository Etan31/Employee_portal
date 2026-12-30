import { useId, useState } from 'react';
import { ChevronDown, CircleAlert, Inbox, Search, UserPlus, UserRound } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewOptions,
} from '../../components/PreviewUI.jsx';
import { queues, queueTickets, summary } from '../../data/sampleSupport.js';
import { SupportPage } from './SupportPage.jsx';
import { TicketWorkspace } from './TicketWorkspace.jsx';
import './QueueInbox.css';

const totals = [
  { label: 'Open', value: summary.open, icon: Inbox },
  { label: 'Unassigned', value: summary.unassigned, icon: UserRound },
  { label: 'Urgent', value: summary.urgent, icon: CircleAlert },
];
const queueOptions = ['All queues', ...queues.map(({ name }) => name)];
const assignmentOptions = ['All tickets', 'Assigned', 'Unassigned'];

function QueueOverview() {
  return <section className="support-panel support-queue__overview" aria-label="Queue overview">
    <dl className="support-queue__totals">
      {totals.map(({ label, value, icon: Icon }) => <div key={label}>
        <dt>{label}</dt>
        <dd>{value}<Icon size={18} aria-hidden="true" /></dd>
      </div>)}
    </dl>
    <div className="support-queue__queue-counts">
      <h2>Open by queue</h2>
      <dl>{queues.map(({ name, open }) => <div key={name}>
        <dt>{name}</dt><dd>{open}</dd>
      </div>)}</dl>
    </div>
  </section>;
}

function QueueControls({ noResults }) {
  const hintId = useId();

  return <div role="group" aria-label="Ticket search and filters" aria-describedby={hintId}>
    <div className="support-queue__fields">
      <label className="support-queue__search">
        <span className="nx-sr-only">Search tickets</span>
        <Search size={18} aria-hidden="true" />
        <input type="search" value={noResults ? 'TKT-0000' : ''} placeholder="Search tickets" readOnly aria-describedby={hintId} />
      </label>
      <PreviewOptions label={<>Queue · All <ChevronDown size={16} aria-hidden="true" /></>} options={queueOptions} overlay />
      <PreviewOptions label={<>Assignment · All <ChevronDown size={16} aria-hidden="true" /></>} options={assignmentOptions} overlay />
    </div>
    <p className="support-queue__hint" id={hintId}>Search and filtering are unavailable in this preview.</p>
  </div>;
}

function ClaimPreview({ ticket }) {
  const [open, setOpen] = useState(false);
  if (ticket.assignee !== 'Unassigned') return null;

  return <div className="support-queue__claim">
    <button type="button" className="support-button" aria-haspopup="dialog"
      aria-label={`Claim ticket ${ticket.id}`} onClick={() => setOpen(true)}>
      <UserPlus size={16} aria-hidden="true" /> Claim ticket
    </button>
    {open && <PreviewDialog title="Claim ticket" variant="confirmation" onClose={() => setOpen(false)}>
      <span className="support-sample">Sample data</span>
      <p className="support-queue__claim-description">Claiming this ticket would assign it to you.</p>
      <LabeledRows rows={[
        ['Ticket', ticket.id],
        ['Subject', ticket.subject],
        ['Queue', ticket.queue],
        ['Current assignee', ticket.assignee],
      ]} />
      <PreviewAction explanation="Ticket assignment is unavailable in this preview.">Confirm claim</PreviewAction>
      <button type="button" className="support-button" onClick={() => setOpen(false)}>Cancel</button>
    </PreviewDialog>}
  </div>;
}

export function QueueInbox({ state = 'ready' }) {
  const noResults = state === 'no-results';
  return <SupportPage title="Queue Inbox" className="support-queue" state={noResults ? 'ready' : state} empty="No tickets in these queues.">
    <QueueOverview />
    <QueueControls noResults={noResults} />
    {noResults ? <PreviewFeedback kind="no-results" title="No tickets match this search." /> :
      <TicketWorkspace tickets={queueTickets} title="Open tickets">
      {ticket => <ClaimPreview key={ticket.id} ticket={ticket} />}
      </TicketWorkspace>}
  </SupportPage>;
}
