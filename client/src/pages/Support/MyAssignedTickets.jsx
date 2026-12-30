import { useId, useState } from 'react';
import { ListChecks, LockKeyhole, MessageSquare, Users } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewForm, PreviewTabs,
} from '../../components/PreviewUI.jsx';
import { agentName, assignedTickets } from '../../data/sampleSupport.js';
import { responseExamples, responsePanels } from '../../data/sampleSupportResponses.js';
import { SupportPage } from './SupportPage.jsx';
import { TicketWorkspace } from './TicketWorkspace.jsx';
import './MyAssignedTickets.css';

function TicketContext({ ticket }) {
  return <div className="support-assigned__context">
    <p>{ticket.subject}</p>
    <span className="support-sample">Sample data</span>
  </div>;
}

function ResponsePreview({ ticket, onClose }) {
  const [panel, setPanel] = useState('reply');
  const audienceId = useId();
  const internal = panel === 'note';
  const AudienceIcon = internal ? LockKeyhole : Users;
  const example = responseExamples[panel];

  return <PreviewDialog title={`Respond to ${ticket.id}`} onClose={onClose}
    className="nx-preview-dialog support-assigned__sheet">
    <TicketContext ticket={ticket} />
    <div className="support-assigned__response-tabs" role="group" aria-label="Response audience">
      <PreviewTabs tabs={responsePanels} selected={panel} onSelect={setPanel} />
    </div>
    <PreviewForm>
      <div className="support-assigned__audience" data-audience={panel}>
        <AudienceIcon size={18} aria-hidden="true" />
        <div id={audienceId}>
          <strong>{internal ? 'Support agents only' : 'Visible to requester and Support'}</strong>
          {!internal && <span>Requester · {ticket.requester ?? 'Unavailable'}</span>}
        </div>
      </div>
      <label className="support-assigned__field" key={panel}>
        <span>{example.field}</span>
        <textarea rows={3} readOnly value={example.text} aria-describedby={audienceId} />
      </label>
      <div className="support-assigned__footer">
        <PreviewAction explanation={example.explanation}>{example.command}</PreviewAction>
        <button type="button" className="support-button" onClick={onClose}>Cancel</button>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

function StatusPreview({ ticket, onClose }) {
  return <PreviewDialog title={`Update status for ${ticket.id}`} variant="confirmation" onClose={onClose}
    className="nx-preview-dialog nx-preview-dialog--confirmation support-assigned__sheet">
    <TicketContext ticket={ticket} />
    <div className="support-assigned__status">
      <LabeledRows rows={[
        ['Current status', ticket.status],
        ['Proposed status', 'Resolved'],
      ]} />
    </div>
    <div className="support-assigned__footer">
      <PreviewAction explanation="Status changes are unavailable in this preview.">Confirm status change</PreviewAction>
      <button type="button" className="support-button" onClick={onClose}>Cancel</button>
    </div>
  </PreviewDialog>;
}

function ResponseActions({ ticket }) {
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);

  return <>
    <div className="support-assigned__actions" role="group" aria-label={`Actions for ${ticket.id}`}>
      <button type="button" className="support-button support-assigned__respond" aria-haspopup="dialog"
        onClick={() => setDialog('response')}>
        <MessageSquare size={16} aria-hidden="true" /> Reply or add note
      </button>
      <button type="button" className="support-button" aria-haspopup="dialog" onClick={() => setDialog('status')}>
        <ListChecks size={16} aria-hidden="true" /> Update status
      </button>
    </div>
    {dialog === 'response' && <ResponsePreview ticket={ticket} onClose={close} />}
    {dialog === 'status' && <StatusPreview ticket={ticket} onClose={close} />}
  </>;
}

export function MyAssignedTickets({ state = 'ready', initialItemId }) {
  const pageState = state === 'ready' && !assignedTickets.length ? 'empty' : state;

  return <SupportPage title="My Assigned Tickets" state={pageState} empty="There are no assigned tickets to show."
    className="support-assigned">
    <TicketWorkspace tickets={assignedTickets} title={`Assigned to ${agentName}`} initialItemId={initialItemId}>
      {ticket => <ResponseActions key={ticket.id} ticket={ticket} />}
    </TicketWorkspace>
  </SupportPage>;
}
