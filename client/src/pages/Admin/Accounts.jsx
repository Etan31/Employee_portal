import { useEffect, useId, useState } from 'react';
import { ChevronRight, History, Mail, Plus, UsersRound } from 'lucide-react';
import { invitationRoles } from '../../../../shared/invitationRoles.js';
import { getAccountDirectory } from '../../api/auth.api.js';
import {
  LabeledRows, PreviewDialog, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { AdminPage } from './AdminPage.jsx';
import { InviteUserDialog } from './InviteUserDialog.jsx';
import './Accounts.css';

const accountsRoute = ROUTES.find(({ id }) => id === 'admin/accounts');
const inviteCapability = { permissions: ['account.invite'] };
const accountTones = { Active: 'positive', Pending: 'warning', Suspended: 'danger' };
const invitationTones = { Requested: 'warning', Sending: 'warning' };
const accountLabels = { active: 'Active', invited: 'Pending', suspended: 'Suspended', deactivated: 'Deactivated' };
const invitationLabels = { requested: 'Requested', sending: 'Sending', sent: 'Sent', accepted: 'Accepted', cancelled: 'Cancelled' };
const invitationDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const accountMetrics = [
  ['Total accounts', 'total'], ['Active', 'active'], ['Pending', 'pending'],
  ['Suspended', 'suspended'], ['Deactivated', 'deactivated'],
];
function AccountState({ status }) {
  return <PreviewStatus tone={accountTones[status]}>{status ?? 'Unavailable'}</PreviewStatus>;
}

function InvitationState({ invitation }) {
  return <PreviewStatus tone={invitationTones[invitation]}>{invitation ?? 'No invitation'}</PreviewStatus>;
}

function invitationRoleLabel(account) {
  return invitationRoles[account.invitationRole] ?? '—';
}

function directoryAccount(row) {
  const invitation = row.staff_invitations;
  return {
    id: row.id,
    name: [row.first_name, row.last_name].filter(Boolean).join(' ') || row.work_email,
    initials: `${row.first_name?.[0] ?? ''}${row.last_name?.[0] ?? ''}`.toUpperCase() || row.work_email[0].toUpperCase(),
    employeeNumber: row.employee_no,
    email: row.work_email,
    status: accountLabels[row.account_status],
    invitation: invitationLabels[invitation?.state],
    invitationRole: invitation?.initial_role,
    history: invitation ? [
      ['Invitation accepted', invitation.accepted_at],
      ['Invitation sent', invitation.sent_at],
      ['Invitation requested', invitation.requested_at],
    ].filter(([, time]) => time).map(([label, time]) => ({ label, time: invitationDate.format(new Date(time)) })) : [],
  };
}

function AccountsOverview({ summary }) {
  const heading = useId();
  return <section className="admin-panel admin-accounts__overview" aria-labelledby={heading}>
    <SectionHeading id={heading} icon={Mail} title="Account overview" />
    <dl className="admin-accounts__metrics">
      {accountMetrics.map(([label, key]) => <div key={key} data-metric={key}>
        <dt>{label}</dt><dd>{summary[key]}</dd>
      </div>)}
    </dl>
  </section>;
}

function AccountIdentity({ account }) {
  return <span className="admin-accounts__identity">
    <span className="admin-accounts__avatar" aria-hidden="true">{account.initials}</span>
    <span><strong>{account.name}</strong><span>{account.employeeNumber} · {account.email}</span></span>
  </span>;
}

function AccountButton({ account, onOpen }) {
  return <button type="button" className="admin-button admin-accounts__row-button" aria-haspopup="dialog"
    aria-label={`View account for ${account.name}`} onClick={() => onOpen(account)}>
    View account <ChevronRight size={16} aria-hidden="true" />
  </button>;
}

function AccountDirectory({ accounts, state, onOpen, canInvite, onRefresh }) {
  const heading = useId();
  const [inviting, setInviting] = useState(false);
  return <section className="admin-panel admin-accounts__directory" aria-labelledby={heading}>
    <div className="admin-accounts__directory-header">
      <SectionHeading id={heading} icon={UsersRound} title="Account directory" />
      {canInvite && <button type="button" className="admin-button admin-accounts__primary"
        aria-haspopup="dialog" onClick={() => setInviting(true)}>
        <Plus size={18} aria-hidden="true" /> Invite user
      </button>}
    </div>
    {canInvite && inviting && <InviteUserDialog
      onDelivered={onRefresh} onClose={() => setInviting(false)} />}
    {state === 'loading' && <p className="admin-accounts__directory-message" role="status">Loading accounts…</p>}
    {state === 'error' && <div className="admin-accounts__directory-message">
      <p role="alert">Couldn’t load the account directory.</p>
      <button type="button" className="admin-button" onClick={onRefresh}>Try again</button>
    </div>}
    {state === 'unavailable' && <p className="admin-accounts__directory-message" role="status">The account directory is unavailable.</p>}
    {state === 'ready' && !accounts.length && <p className="admin-accounts__directory-message" role="status">No accounts to display.</p>}
    {state === 'ready' && accounts.length > 0 && <>
      <table className="nx-preview-table admin-accounts__table" aria-labelledby={heading}>
        <thead><tr>
          <th scope="col">Staff member</th>
          <th scope="col">Account access</th>
          <th scope="col">Invitation</th>
          <th scope="col">Invited role</th>
          <th scope="col"><span className="nx-sr-only">Account details</span></th>
        </tr></thead>
        <tbody>{accounts.map(account => <tr key={account.id}>
          <th scope="row"><AccountIdentity account={account} /></th>
          <td><AccountState status={account.status} /></td>
          <td><InvitationState invitation={account.invitation} /></td>
          <td>{invitationRoleLabel(account)}</td>
          <td><AccountButton account={account} onOpen={onOpen} /></td>
        </tr>)}</tbody>
      </table>
      <ul className="admin-accounts__list" aria-labelledby={heading}>
        {accounts.map(account => <li key={account.id}>
          <AccountIdentity account={account} />
          <dl className="admin-accounts__list-fields">
            <div><dt>Account access</dt><dd><AccountState status={account.status} /></dd></div>
            <div><dt>Invitation</dt><dd><InvitationState invitation={account.invitation} /></dd></div>
            <div className="admin-accounts__list-role"><dt>Invited role</dt><dd>{invitationRoleLabel(account)}</dd></div>
          </dl>
          <AccountButton account={account} onOpen={onOpen} />
        </li>)}
      </ul>
    </>}
  </section>;
}

function InvitationHistory({ history = [] }) {
  const heading = useId();
  return <section className="admin-accounts__history" aria-labelledby={heading}>
    <h3 id={heading}><History size={17} aria-hidden="true" /> Invitation history</h3>
    {history.length > 0 ? <ol>{history.map(({ label, time }) => <li key={`${label}-${time}`}>
      <strong>{label}</strong><span>{time}</span>
    </li>)}</ol> : <p>No invitation events to display.</p>}
  </section>;
}

function AccountDetails({ account, onClose }) {
  return <PreviewDialog title={account.name} onClose={onClose} className="nx-preview-dialog admin-accounts__dialog">
    <LabeledRows rows={[
      ['Staff number', account.employeeNumber],
      ['Work email', account.email],
      ['Account access', <AccountState status={account.status} />],
      ['Invitation', <InvitationState invitation={account.invitation} />],
      ['Invited role', invitationRoleLabel(account)],
    ]} />
    <InvitationHistory history={account.history} />
  </PreviewDialog>;
}

const accountsPage = { title: 'Invitations & Accounts', className: 'admin-accounts', empty: 'There are no accounts to display.' };

function AccountsPage({ permissions }) {
  const [directory, setDirectory] = useState({ state: 'loading' });
  const [revision, setRevision] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getAccountDirectory(controller.signal).then(rows => {
      if (controller.signal.aborted) return;
      setDirectory(rows === null ? { state: 'unavailable' } : { state: 'ready', accounts: rows.map(directoryAccount) });
    }).catch(() => {
      if (!controller.signal.aborted) setDirectory({ state: 'error' });
    });
    return () => controller.abort();
  }, [revision]);

  const accounts = directory.accounts ?? [];
  const account = selectedId && accounts.find(row => row.id === selectedId);
  const summary = Object.fromEntries(accountMetrics.map(([, key]) => [
    key, key === 'total' ? accounts.length : accounts.filter(row => row.status?.toLowerCase() === key).length,
  ]));

  function refresh() {
    if (directory.state === 'error') setDirectory({ state: 'loading' });
    setRevision(value => value + 1);
  }

  return <AdminPage {...accountsPage}>
    {directory.state === 'ready' && <AccountsOverview summary={summary} />}
    <AccountDirectory accounts={accounts} state={directory.state} onOpen={row => setSelectedId(row.id)}
      canInvite={canAccess(inviteCapability, permissions)} onRefresh={refresh} />
    {account && <AccountDetails account={account} onClose={() => setSelectedId(null)} />}
  </AdminPage>;
}

export function Accounts({ state = 'ready' }) {
  const { permissions, user } = useAuth();
  if (!canAccess(accountsRoute, permissions)) return null;
  if (state !== 'ready') return <AdminPage {...accountsPage} state={state} />;
  return <AccountsPage key={user?.id} permissions={permissions} />;
}
