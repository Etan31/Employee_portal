import { useEffect, useId, useState } from 'react';
import { ChevronRight, MailPlus } from 'lucide-react';
import { invitationRoles } from '../../../../shared/invitationRoles.js';
import { getInvitationRequests, sendStaffInvitation } from '../../api/auth.api.js';
import { LabeledRows, PreviewAction, PreviewDialog, PreviewStatus } from '../../components/PreviewUI.jsx';
import { useAuth } from '../../hooks/auth.hooks.jsx';

const roleHints = {
  employee: 'Personal tasks, time, leave and shared resources.',
  manager: 'Team tasks, attendance and approvals for direct reports.',
  hr_administrator: 'Staff records, employment changes and HR policies.',
  support_agent: 'Ticket management and service reports for assigned queues.',
  admin: 'Can manage accounts, grant roles and change system settings.',
};

const deliveryMessages = {
  ready: 'The employee will receive a link to verify their work email and set a password.',
  sending: 'Sending invitation…',
  sent: 'Invitation sent. Access starts after the employee completes setup.',
  reconciled: 'The existing invitation is now linked to this account. No new email was sent.',
};

export function InvitationReview({ recipient, preview, onBack, onDone, onDelivered, title = 'Review invitation' }) {
  const { permissions } = useAuth();
  const canAssign = permissions.includes('role.assign');
  const hintId = useId();
  const [role, setRole] = useState(recipient.lockedRole ?? 'employee');
  const allowed = role === 'employee' || canAssign;
  const [status, setStatus] = useState('ready');
  const [error, setError] = useState('');
  const sending = status === 'sending';
  const complete = status === 'sent' || status === 'reconciled';
  const close = status === 'ready' ? onBack : onDone;

  async function send() {
    if (preview || !allowed || status !== 'ready') return;
    setStatus('sending');
    setError('');
    try {
      setStatus(await sendStaffInvitation(recipient.id, role));
      onDelivered?.();
    } catch (err) {
      const code = err.response?.status;
      if (code === 502) {
        setError('Delivery failed. Check the work email and try again.');
        setStatus('ready');
      } else {
        setError(code === 401 || code === 403 ? 'You no longer have access to send invitations.' :
          code === 409 ? 'This request has changed or is already being processed. Check again in two minutes.' :
          'We couldn’t confirm delivery. Check the pending requests before trying again.');
        setStatus('unknown');
      }
    }
  }

  return <PreviewDialog title={title} variant="confirmation"
    className="nx-preview-dialog nx-preview-dialog--confirmation admin-accounts__dialog admin-accounts__confirmation"
    onClose={close}>
    {preview ? <span className="admin-sample">Sample data</span> : <PreviewStatus tone="positive">Live invitation</PreviewStatus>}
    <LabeledRows rows={[
      ['Staff member', recipient.name],
      ...(recipient.employeeNumber ? [['Staff number', recipient.employeeNumber]] : []),
      ['Work email', recipient.email],
    ]} />
    <label className="nx-preview-field admin-accounts__role">
      <span>Access role</span>
      <select value={role} onChange={event => setRole(event.target.value)} aria-describedby={hintId}
        disabled={!canAssign || !!recipient.lockedRole || status !== 'ready'}>
        {Object.entries(invitationRoles).filter(([code]) => canAssign || code === role)
          .map(([code, label]) => <option key={code} value={code}>{label}</option>)}
      </select>
    </label>
    <p id={hintId} className="admin-accounts__role-hint" data-role={role}>
      {!allowed ? 'You no longer have permission to grant this role.' :
        recipient.lockedRole ? 'This request keeps the role chosen for the original invitation.' :
        !canAssign ? 'You can invite employees. Other roles require permission to assign roles.' : roleHints[role]}
    </p>
    {error ? <p role="alert" className="nx-account-alert">{error}</p> :
      <p className="admin-accounts__impact" role="status">{deliveryMessages[status]}</p>}
    <div className="admin-accounts__confirmation-footer">
      {preview ? <PreviewAction explanation="Sample accounts can’t receive invitations.">Send invitation</PreviewAction> :
        (status === 'ready' || sending) && <button type="button" className="admin-button admin-accounts__primary"
          onClick={send} disabled={sending || !allowed} aria-busy={sending}>
          <MailPlus size={17} aria-hidden="true" /> Send invitation
        </button>}
      {!sending && <button type="button" className="admin-button" onClick={close}>
        {complete ? 'Done' : status === 'ready' ? 'Cancel' : 'Back to accounts'}
      </button>}
    </div>
  </PreviewDialog>;
}

function InvitationRequests({ examples, onClose, onRetry, onDelivered }) {
  const [requests, setRequests] = useState();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [recipient, setRecipient] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getInvitationRequests(controller.signal).then(setRequests).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, []);

  if (failed) return <>
    <p className="nx-account-alert" role="alert">Couldn’t load invitation requests.</p>
    <button type="button" className="admin-button" onClick={onRetry}>Try again</button>
  </>;
  if (requests === undefined) return <p role="status">Loading invitation requests…</p>;
  if (requests?.length === 0) return <p role="status">No pending invitations. HR must request an account before you can invite a staff member.</p>;

  // Only an explicit unconfigured response permits examples. Never substitute
  // examples for an empty queue, an expired session or a failed request.
  const preview = requests === null;
  const term = query.trim().toLowerCase();
  const matches = (requests ?? examples).filter(({ name, email }) =>
    name.toLowerCase().includes(term) || email.toLowerCase().includes(term));

  return <>
    {preview ? <span className="admin-sample">Sample data</span> : <PreviewStatus tone="positive">Live invitations</PreviewStatus>}
    <p>{preview ? 'Email delivery isn’t configured. Choose a sample request to preview role selection.' :
      'Choose a pending request from HR to review the invitation.'}</p>
    <label className="nx-preview-field">
      <span>Find a staff member</span>
      <input type="search" value={query} onChange={event => setQuery(event.target.value)}
        placeholder="Name or work email" autoComplete="off" />
    </label>
    {matches.length ? <ul className="admin-accounts__requests" aria-label="Pending invitation requests">
      {matches.map(person => <li key={person.id}>
        <button type="button" className="admin-button" aria-haspopup="dialog" onClick={() => setRecipient(person)}>
          <span><strong>{person.name}</strong><span>{person.email}</span></span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </li>)}
    </ul> : <p role="status">No pending requests match your search.</p>}
    {recipient && <InvitationReview recipient={recipient} preview={preview} onBack={() => setRecipient(null)}
      onDone={onClose} onDelivered={onDelivered} />}
  </>;
}

export function InviteUserDialog({ examples, onClose, onDelivered }) {
  const [attempt, setAttempt] = useState(0);
  return <PreviewDialog title="Invite user" className="nx-preview-dialog admin-accounts__invite" onClose={onClose}>
    <InvitationRequests key={attempt} examples={examples} onClose={onClose} onDelivered={onDelivered}
      onRetry={() => setAttempt(attempt + 1)} />
  </PreviewDialog>;
}
