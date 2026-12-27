import { useId } from 'react';
import { BookOpen, ChevronDown, ChevronRight, Headset, Inbox, MessageCircle, Paperclip, Plus, UserRound } from 'lucide-react';
import {
  PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { SAMPLE_HELPDESK_FAQS, SAMPLE_HELPDESK_FORM, SAMPLE_HELPDESK_TICKETS } from '../../data/sampleHelpdesk.js';
import { ROUTES } from '../../data/nav.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { useHelpdeskPreview } from './useHelpdeskPreview.js';
import './HelpdeskPreview.css';

const helpdeskRoute = ROUTES.find(item => item.id === 'helpdesk');

const statusTones = { Open: 'neutral', 'In Progress': 'progress', Resolved: 'positive' };
const priorityLabels = { normal: 'Normal', high: 'High', urgent: 'Urgent' };

const ticketFeedback = {
  empty: { title: 'No sample tickets', description: 'Support requests would appear here.' },
  skeleton: { title: 'Loading tickets' },
  error: { title: 'Tickets could not be displayed', description: 'The sample conversation is unavailable in this view.' },
  unavailable: { title: 'Tickets are unavailable', description: 'There is no sample conversation to show in this view.' },
};

function TicketStatus({ status }) {
  return <PreviewStatus tone={statusTones[status]}>{status ?? 'Unavailable'}</PreviewStatus>;
}

function TicketList({ id, detailId, tickets, selected, onSelect, state }) {
  const feedback = ticketFeedback[state];

  return (
    <section className="helpdesk-preview__card helpdesk-preview__inbox" aria-labelledby={id}>
      <SectionHeading icon={Inbox} title="My tickets" id={id} />
      {feedback ? (
        <>
          <PreviewFeedback kind={state} title={feedback.title}>
            {feedback.description}
          </PreviewFeedback>
          {state === 'skeleton' && (
            <div className="helpdesk-preview__skeleton" aria-hidden="true">
              <span /><span /><span />
            </div>
          )}
        </>
      ) : (
        <ul className="helpdesk-preview__tickets">
          {tickets.map(ticket => (
            <li key={ticket.id}>
              <button
                type="button"
                className="helpdesk-preview__ticket"
                aria-controls={detailId}
                aria-pressed={ticket.id === selected?.id}
                onClick={() => onSelect(ticket)}
              >
                <span className="helpdesk-preview__reference">{ticket.id}</span>
                <TicketStatus status={ticket.status} />
                <span className="helpdesk-preview__subject">{ticket.subject}</span>
                <span className="helpdesk-preview__metadata">
                  <span>{ticket.category ?? 'Category unavailable'}</span>
                  <span>Updated {ticket.updated ? <time dateTime={ticket.updated}>{ticket.updatedLabel}</time> : 'date unavailable'}</span>
                </span>
                <ChevronRight className="helpdesk-preview__ticket-chevron" size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function TicketDetail({ id, headingRef, ticket, onReply }) {
  const titleId = useId();
  const conversationId = useId();
  const messages = ticket.publicMessages ?? [];

  return (
    <article id={id} className="helpdesk-preview__card helpdesk-preview__detail" aria-labelledby={titleId}>
      <header className="helpdesk-preview__detail-header">
        <div className="helpdesk-preview__detail-labels">
          <span className="helpdesk-preview__reference">{ticket.id}</span>
          <TicketStatus status={ticket.status} />
        </div>
        <h2 id={titleId} tabIndex={-1} ref={headingRef}>{ticket.subject}</h2>
        <dl className="helpdesk-preview__facts">
          <div><dt>Requester</dt><dd>{ticket.requester ?? 'Unavailable'}</dd></div>
          <div><dt>Category</dt><dd>{ticket.category ?? 'Unavailable'}</dd></div>
          <div><dt>Priority</dt><dd>{priorityLabels[ticket.priority] ?? 'Unavailable'}</dd></div>
          <div><dt>Opened</dt><dd>{ticket.created ? <time dateTime={ticket.created}>{ticket.createdLabel}</time> : 'Unavailable'}</dd></div>
        </dl>
      </header>

      <section className="helpdesk-preview__description" aria-label="Original request">
        <h3>Original request</h3>
        <p>{ticket.description ?? 'Description unavailable.'}</p>
      </section>

      <section className="helpdesk-preview__conversation" aria-labelledby={conversationId}>
        <header className="helpdesk-preview__conversation-heading">
          <h3 id={conversationId}>Public conversation</h3>
          <button className="helpdesk-preview__reply" type="button" aria-haspopup="dialog" onClick={onReply}>
            <MessageCircle size={16} aria-hidden="true" /> Reply
          </button>
        </header>
        {messages.length ? (
          <ol className="helpdesk-preview__messages">
            {messages.map(message => {
              const SpeakerIcon = message.role === 'Support' ? Headset : UserRound;
              return (
                <li key={message.id}>
                  <span className="helpdesk-preview__speaker-icon"><SpeakerIcon size={16} aria-hidden="true" /></span>
                  <div>
                    <div className="helpdesk-preview__message-byline">
                      <strong>{message.speaker}</strong>
                      <span>{message.role}</span>
                      <time dateTime={message.dateTime}>{message.timeLabel}</time>
                    </div>
                    <p>{message.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <PreviewFeedback title="No replies yet">Public messages for this sample ticket would appear here.</PreviewFeedback>
        )}
      </section>
    </article>
  );
}

function HelpdeskFaqs({ expanded, onToggle }) {
  const id = useId();

  return (
    <section className="helpdesk-preview__card helpdesk-preview__faq" aria-labelledby={id}>
      <SectionHeading icon={BookOpen} title="Frequently asked questions" id={id} />
      <ul>
        {SAMPLE_HELPDESK_FAQS.map(faq => {
          const answerId = `${id}-${faq.id}`;
          const open = expanded === faq.id;
          return (
            <li key={faq.id}>
              <button type="button" aria-expanded={open} aria-controls={answerId} onClick={() => onToggle(faq.id)}>
                {faq.question}
                <ChevronDown size={16} aria-hidden="true" />
              </button>
              <p id={answerId} hidden={!open}>{faq.answer}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TicketChoice({ label, options }) {
  const id = useId();

  return (
    <div className="helpdesk-preview__form-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} defaultValue={options[0]}>
        {options.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}

function HelpdeskForm({ ticket, onClose }) {
  const isReply = Boolean(ticket);
  const form = SAMPLE_HELPDESK_FORM;

  return (
    <PreviewDialog
      title={isReply ? `Reply to ${ticket.id}` : 'New ticket'}
      onClose={onClose}
      className="nx-preview-dialog helpdesk-preview__dialog"
    >
      <div className="helpdesk-preview__form-intro">
        <PreviewStatus>Sample data</PreviewStatus>
        {isReply && <p>{ticket.subject}</p>}
      </div>
      <PreviewForm>
        {!isReply && (
          <>
            <PreviewField label="Subject" value={form.subject} />
            <div className="helpdesk-preview__form-pair">
              <TicketChoice label="Category" options={form.categories} />
              <TicketChoice label="Priority" options={form.priorities} />
            </div>
          </>
        )}
        <label className="helpdesk-preview__form-field">
          <span>{isReply ? 'Public reply' : 'Description'}</span>
          <textarea readOnly rows={4} value={isReply ? form.reply : form.description} />
        </label>
        {!isReply && (
          <button type="button" className="helpdesk-preview__attachment" disabled>
            <Paperclip size={16} aria-hidden="true" /> Attachments unavailable in preview
          </button>
        )}
        <div className="helpdesk-preview__form-actions">
          <PreviewAction explanation={isReply ? 'Sending replies is unavailable in this preview.' : 'Creating tickets is unavailable in this preview.'}>
            {isReply ? 'Send reply' : 'Submit ticket'}
          </PreviewAction>
          <button type="button" className="helpdesk-preview__reply" onClick={onClose}>Cancel</button>
        </div>
      </PreviewForm>
    </PreviewDialog>
  );
}

// Exceptional states are rendered independently for review. The route uses the populated view.
export function HelpdeskPreviewView({ state = 'populated' }) {
  const listId = useId();
  const detailId = useId();
  const preview = useHelpdeskPreview(SAMPLE_HELPDESK_TICKETS[0]);
  const populated = state === 'populated';

  return (
    <div className="helpdesk-preview">
      <header className="helpdesk-preview__header">
        <div>
          <h1>Helpdesk</h1>
          <div className="helpdesk-preview__intro">
            <p>Review support requests and find answers to common questions.</p>
            <PreviewStatus>Sample data</PreviewStatus>
          </div>
        </div>
        <button type="button" className="helpdesk-preview__new" aria-haspopup="dialog" onClick={preview.openNewTicket}>
          <Plus size={18} aria-hidden="true" /> New ticket
        </button>
      </header>

      <div className={populated ? 'helpdesk-preview__layout' : 'helpdesk-preview__layout helpdesk-preview__layout--feedback'}>
        <TicketList id={listId} detailId={detailId} tickets={SAMPLE_HELPDESK_TICKETS} selected={preview.ticket} onSelect={preview.selectTicket} state={state} />
        {populated && (
          <TicketDetail id={detailId} headingRef={preview.detailHeading} ticket={preview.ticket} onReply={preview.openReply} />
        )}
        <HelpdeskFaqs expanded={preview.expandedFaq} onToggle={preview.toggleFaq} />
      </div>

      {preview.dialog && <HelpdeskForm ticket={preview.dialog === 'reply' ? preview.ticket : undefined} onClose={preview.closeDialog} />}
    </div>
  );
}

export default function HelpdeskPreview() {
  const { permissions } = useAuth();
  return canAccess(helpdeskRoute, permissions) ? <HelpdeskPreviewView /> : null;
}
