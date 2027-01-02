import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Tickets } from 'lucide-react';
import { PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { PublicTicketThread } from '../../components/PublicTicketThread.jsx';
import { dismissRecord } from '../../hooks/useNavigation.js';
import { SlaStatus } from './SupportPage.jsx';
import './TicketWorkspace.css';

const priorities = { normal: 'Normal', high: 'High', urgent: 'Urgent' };

function TicketRow({ ticket, selected, detailId, onSelect, linkedRow }) {
  return <li>
    <button type="button" className="support-tickets__row" aria-controls={detailId} ref={linkedRow}
      aria-pressed={selected} onClick={event => onSelect(ticket, event.currentTarget)}>
      <span className="support-tickets__labels">
        <span className="support-tickets__id">{ticket.id}</span>
        <span className="nx-sr-only">SLA</span><SlaStatus ticket={ticket} />
      </span>
      <strong>{ticket.subject}</strong>
      <span className="support-tickets__meta">
        <span>{ticket.requester ?? 'Unknown requester'}</span>
        <span>{priorities[ticket.priority] ?? 'Unknown'} priority</span>
      </span>
      <span className="support-tickets__meta">
        <span>{ticket.queue ?? 'Unknown'} queue</span>
        <span><span className="nx-sr-only">Assignee </span>{ticket.assignee ?? 'Unavailable'}</span>
      </span>
      <ChevronRight size={17} aria-hidden="true" />
    </button>
  </li>;
}

function TicketFacts({ ticket }) {
  const fields = [
    ['Requester', ticket.requester], ['Category', ticket.category], ['Priority', priorities[ticket.priority]],
    ['Queue', ticket.queue], ['Assignee', ticket.assignee], ['Opened', ticket.createdLabel],
  ];
  return <dl className="support-tickets__facts">
    {fields.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value ?? 'Unavailable'}</dd></div>)}
    <div className="support-tickets__deadline">
      <dt>SLA deadline</dt>
      <dd><SlaStatus ticket={ticket} />{ticket.deadline ?? 'Deadline unavailable'}</dd>
    </div>
  </dl>;
}

// On narrow screens, selecting a ticket replaces the list and Back restores the exact row.
export function TicketWorkspace({ tickets, title, children, initialItemId }) {
  const id = useId();
  const [selection, setSelection] = useState(() => tickets.find(ticket => ticket.id === initialItemId));
  const opener = useRef(null);
  const linkedRow = useRef(null);
  const heading = useRef(null);
  const ticket = selection ?? tickets[0];

  useLayoutEffect(() => {
    if (selection) heading.current?.focus();
    else opener.current?.focus();
  }, [selection]);

  function selectTicket(row, trigger) {
    opener.current = trigger;
    setSelection(row);
  }

  function backToTickets() {
    opener.current ??= linkedRow.current;
    dismissRecord(initialItemId);
    setSelection(null);
  }

  return <div className="support-tickets" data-detail={Boolean(selection)}>
    <section className="support-panel support-tickets__list" aria-labelledby={id}>
      <SectionHeading icon={Tickets} title={title} id={id} />
      {ticket ? <ul role="list">{tickets.map(row => <TicketRow key={row.id} ticket={row} selected={row === ticket}
        detailId={`${id}-detail`} linkedRow={row.id === initialItemId ? linkedRow : undefined} onSelect={selectTicket} />)}</ul> : <PreviewFeedback title="No tickets to show." />}
    </section>
    {ticket && <article id={`${id}-detail`} className="support-panel support-tickets__detail" aria-labelledby={`${id}-subject`}>
      <header className="support-tickets__header">
        <button type="button" className="support-tickets__back" onClick={backToTickets}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to tickets
        </button>
        <div className="support-tickets__labels">
          <span className="support-tickets__id">{ticket.id}</span>
          <PreviewStatus>{ticket.status ?? 'Unavailable'}</PreviewStatus>
          <span className="support-tickets__updated">Updated {ticket.updatedLabel ?? 'date unavailable'}</span>
        </div>
        <h2 ref={heading} tabIndex={-1} id={`${id}-subject`}>{ticket.subject}</h2>
        <TicketFacts ticket={ticket} />
        {children(ticket)}
      </header>
      <PublicTicketThread description={ticket.description} messages={ticket.publicMessages ?? []} />
    </article>}
  </div>;
}
