import { useId, useRef, useState } from 'react';
import { ChevronDown, Link2 } from 'lucide-react';
import { PreviewDialog, PreviewStatus } from '../../components/PreviewUI.jsx';
import { sampleTaskReferences } from '../../data/sampleTasks.js';

function TicketReference({ ticket, children, linked }) {
  return <details className="taskbox-preview__ticket-reference">
    <summary tabIndex={0}>
      <span className="taskbox-preview__ticket-overview">
        <span className="taskbox-preview__reference">{ticket.id}</span>
        <strong>{ticket.title}</strong>
        <span className="taskbox-preview__ticket-meta">
          <PreviewStatus tone={ticket.status === 'Resolved' ? 'positive' : 'neutral'}>{ticket.status}</PreviewStatus>
          <span>Assigned to {ticket.assignee}</span>
          <time dateTime={ticket.date}>{ticket.dateLabel}</time>
          {linked && <span>Linked</span>}
        </span>
      </span>
      <ChevronDown size={16} aria-hidden="true" />
    </summary>
    <div className="taskbox-preview__ticket-summary">
      <p>{ticket.summary}</p>
      <p><strong>Outcome</strong> {ticket.outcome}</p>
      {children}
    </div>
  </details>;
}

export function TaskReferenceDialog({ onClose, linkedIds = [], onToggleLink }) {
  const statusId = useId();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = sampleTaskReferences.filter(ticket => {
    if (status && ticket.status !== status) return false;
    const searchableText = [ticket.id, ticket.title, ticket.assignee, ticket.status, ticket.summary, ticket.outcome].join(' ').toLowerCase();
    return terms.every(term => searchableText.includes(term));
  });

  return <PreviewDialog title={onToggleLink ? 'Link similar tickets' : 'Past tickets'}
    className="nx-preview-dialog taskbox-preview__dialog" onClose={onClose}>
    <p className="taskbox-preview__muted">Browse shared sample summaries from resolved and archived tickets.</p>
    <div className="taskbox-preview__ticket-filters">
      <label className="nx-preview-field">
        <span>Search past tickets</span>
        <input type="search" placeholder="Ticket ID, keyword, or assignee" value={query}
          onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="nx-preview-field">
        <label htmlFor={statusId}>Status</label>
        <select id={statusId} value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="Resolved">Resolved</option>
          <option value="Archived">Archived</option>
        </select>
      </div>
    </div>
    <p className="taskbox-preview__muted" role="status">
      {results.length === 0 ? 'No matching tickets. Try a different search or status.' : `${results.length} ${results.length === 1 ? 'ticket' : 'tickets'}`}
    </p>
    <ul className="taskbox-preview__ticket-list">
      {results.map(ticket => {
        const linked = linkedIds.includes(ticket.id);
        return <li key={ticket.id}>
          <TicketReference ticket={ticket} linked={linked}>
            {onToggleLink && <button className="taskbox-preview__reference-button" type="button"
              aria-label={`${linked ? 'Remove link to' : 'Link ticket'} ${ticket.id}`}
              onClick={() => onToggleLink(ticket.id)}>
              {linked ? 'Remove link' : 'Link ticket'}
            </button>}
          </TicketReference>
        </li>;
      })}
    </ul>
  </PreviewDialog>;
}

export function TaskLinkedReferences({ linkedIds, onChange }) {
  const [showPicker, setShowPicker] = useState(false);
  const pickerButton = useRef(null);
  const tickets = sampleTaskReferences.filter(ticket => linkedIds.includes(ticket.id));

  function toggleLink(ticketId) {
    const nextIds = linkedIds.includes(ticketId) ? linkedIds.filter(id => id !== ticketId) : [...linkedIds, ticketId];
    onChange(nextIds);
  }

  return <section className="taskbox-preview__detail-section">
    <div className="taskbox-preview__linked-header">
      <h3>Linked similar tickets</h3>
      <button className="taskbox-preview__reference-button" type="button" aria-haspopup="dialog"
        ref={pickerButton} onClick={() => setShowPicker(true)}>
        <Link2 size={16} aria-hidden="true" /> Find tickets to link
      </button>
    </div>
    <p className="taskbox-preview__muted">Links are temporary in this preview.</p>
    {tickets.length > 0 && <ul className="taskbox-preview__ticket-list">
      {tickets.map(ticket => <li key={ticket.id}>
        <TicketReference ticket={ticket}>
          <button className="taskbox-preview__reference-button" type="button" aria-label={`Remove link to ${ticket.id}`}
            onClick={() => { toggleLink(ticket.id); pickerButton.current?.focus(); }}>
            Remove link
          </button>
        </TicketReference>
      </li>)}
    </ul>}
    {showPicker && <TaskReferenceDialog onClose={() => setShowPicker(false)} linkedIds={linkedIds} onToggleLink={toggleLink} />}
  </section>;
}
