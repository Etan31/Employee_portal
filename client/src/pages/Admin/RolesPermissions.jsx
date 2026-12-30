import { useId, useState } from 'react';
import {
  Check, ChevronDown, ChevronRight, Contact, Headphones, LockKeyhole, Minus, ShieldCheck, UserRound, UsersRound,
} from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { accounts, roleDistribution } from '../../data/sampleAdmin.js';
import { roleAssignmentAccountIds, roleAssignmentPreviews, roleCapabilityGroups, roleScopes } from '../../data/sampleAdminRoles.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { AdminPage } from './AdminPage.jsx';
import './RolesPermissions.css';

const rolesRoute = ROUTES.find(({ id }) => id === 'admin/roles');
const assignmentAccounts = roleAssignmentAccountIds.flatMap(id => {
  const account = accounts.find(item => item.id === id);
  return account ? [account] : [];
});
const roleIcons = {
  Employee: UserRound,
  Manager: UsersRound,
  'HR Administrator': Contact,
  'Support Agent': Headphones,
  'System Administrator': ShieldCheck,
};

function CapabilityState({ included, showLabel = false }) {
  return <span className="admin-roles__capability" data-included={included}>
    {included ? <Check size={15} aria-hidden="true" /> : <Minus size={15} aria-hidden="true" />}
    <span className={showLabel ? undefined : 'nx-sr-only'}>{included ? 'Included' : 'Not included'}</span>
  </span>;
}

function CapabilityGroup({ group, initiallyOpen }) {
  return <details className="admin-roles__group" open={initiallyOpen}>
    <summary><span>{group.label}</span><ChevronDown size={17} aria-hidden="true" /></summary>
    <div className="admin-roles__table-wrap" role="region" aria-label={group.label} tabIndex={0}>
      <table className="admin-roles__table">
        <caption className="nx-sr-only">{group.label} capabilities by sample role</caption>
        <thead><tr>
          <th scope="col">Capability</th>
          {roleDistribution.map(({ role }) => <th key={role} scope="col">{role}</th>)}
        </tr></thead>
        <tbody>{group.capabilities.map(({ label, description, included }) => <tr key={label}>
          <th scope="row"><strong>{label}</strong><span>{description}</span></th>
          {roleDistribution.map(({ role }) => <td key={role}>
            <CapabilityState included={!included || included.includes(role)} />
          </td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="admin-roles__mobile-comparison">
      {roleDistribution.map(({ role }, index) => <details key={role} open={index === 0}>
        <summary>{role}<ChevronDown size={15} aria-hidden="true" /></summary>
        <dl>{group.capabilities.map(({ label, description, included }) => <div key={label}>
          <dt>{label}</dt><dd><CapabilityState included={!included || included.includes(role)} showLabel /></dd>
          <dd className="admin-roles__mobile-description">{description}</dd>
        </div>)}</dl>
      </details>)}
    </div>
  </details>;
}

function PermissionMatrix() {
  const headingId = useId();

  return <section className="admin-panel admin-roles__matrix" aria-labelledby={headingId}>
    <SectionHeading icon={ShieldCheck} id={headingId} title="Permission matrix" />
    <p className="admin-roles__intro">Compare what each role can do.</p>
    <dl className="admin-roles__distribution" aria-label="Sample assignments by role">
      {roleDistribution.map(({ role, count }) => {
        const Icon = roleIcons[role] ?? UserRound;
        return <div key={role}>
          <Icon size={17} aria-hidden="true" />
          <dt>{role}</dt><dd>{count ?? 'Unavailable'}</dd>
        </div>;
      })}
    </dl>
    <div className="admin-roles__matrix-meta">
      <p>Accounts can hold more than one role.</p>
      <div className="admin-roles__legend"><CapabilityState included showLabel /><CapabilityState included={false} showLabel /></div>
    </div>
    <div className="admin-roles__groups">
      {roleCapabilityGroups.map((group, index) => <CapabilityGroup key={group.id} group={group} initiallyOpen={index === 0} />)}
    </div>
  </section>;
}

function AccountIndex({ onOpen }) {
  const headingId = useId();

  return <section className="admin-panel admin-roles__index" aria-labelledby={headingId}>
    <SectionHeading icon={UsersRound} id={headingId} title="Sample accounts" />
    <p className="admin-roles__intro">Open an account to review its example role change.</p>
    <ul className="admin-roles__accounts" role="list">
      {assignmentAccounts.map(account => {
        const preview = account.status === 'Active' && roleAssignmentPreviews[account.id];
        const membershipId = `${headingId}-${account.id}-membership`;
        const content = <>
          <span className="admin-roles__initials" aria-hidden="true">{account.initials ?? '—'}</span>
          <span className="admin-roles__account-label">
            <strong>{account.name}</strong>
            <span>{account.employeeNumber ?? 'Employee number unavailable'}</span>
            <span id={membershipId}>{account.roles?.join(' · ') || 'No roles assigned'}</span>
          </span>
          {preview ? <ChevronRight size={17} aria-hidden="true" /> : <PreviewStatus>Protected</PreviewStatus>}
        </>;

        return <li key={account.id}>
          {preview ? <button type="button" className="admin-roles__account admin-roles__account--open" aria-haspopup="dialog"
            aria-label={`Preview role assignment for ${account.name}`} aria-describedby={membershipId}
            onClick={() => onOpen(account)}>{content}</button>
            : <div className="admin-roles__account">{content}</div>}
        </li>;
      })}
    </ul>
  </section>;
}

function AssignmentReview({ account, preview, onClose }) {
  return <PreviewDialog title="Review role assignment" variant="confirmation" onClose={onClose}>
    <span className="admin-sample">Sample data</span>
    <LabeledRows rows={[
      ['Account', account.name],
      ['Current roles', account.roles?.join(', ') || 'No roles assigned'],
      ['Proposed roles', preview.roles.join(', ') || 'No roles assigned'],
      ['Reason', preview.reason],
    ]} />
    <PreviewForm>
      <PreviewAction explanation="Applying role changes is unavailable in this preview.">Confirm role assignment</PreviewAction>
      <button className="admin-button" type="button" onClick={onClose}>Back to assignment</button>
    </PreviewForm>
  </PreviewDialog>;
}

function AssignmentPreview({ account, preview, onClose }) {
  const [reviewing, setReviewing] = useState(false);
  const hintId = useId();

  return <>
    <PreviewDialog title="Role assignment preview" variant="form" onClose={onClose}>
      <span className="admin-sample">Sample data</span>
      <PreviewForm>
        <LabeledRows rows={[
          ['Sample account', <><strong>{account.name}</strong><br />{account.email}</>],
          ['Current roles', account.roles?.join(', ') || 'No roles assigned'],
        ]} />
        <fieldset className="admin-roles__choices" aria-describedby={hintId}>
          <legend>Proposed roles</legend>
          <p id={hintId}>The example selections are read-only.</p>
          {roleDistribution.map(({ role }) => <label key={role}>
            <input type="checkbox" checked={preview.roles.includes(role)} disabled />
            <span><strong>{role}</strong><small>{roleScopes[role]}</small></span>
          </label>)}
        </fieldset>
        <label className="nx-preview-field admin-roles__reason">
          <span>Reason for change</span>
          <textarea readOnly rows={2} value={preview.reason} />
        </label>
        <div className="admin-roles__dialog-actions">
          <button className="admin-button" type="button" onClick={onClose}>Cancel</button>
          <button className="admin-button" type="button" aria-haspopup="dialog" onClick={() => setReviewing(true)}>
            Review assignment<ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </PreviewForm>
    </PreviewDialog>
    {reviewing && <AssignmentReview account={account} preview={preview} onClose={() => setReviewing(false)} />}
  </>;
}

export function RolesPermissions({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [account, setAccount] = useState(null);

  if (!canAccess(rolesRoute, permissions)) return null;

  const pageState = state === 'ready' && !assignmentAccounts.length ? 'empty' : state;

  return <AdminPage title="Roles & Permissions" state={pageState} empty="There are no sample role assignments to display." className="admin-roles">
    <aside className="admin-roles__notice" aria-label="Preview information">
      <LockKeyhole size={18} aria-hidden="true" />
      <p>These sample roles are separate from your signed-in account. Reviewing an assignment leaves your access unchanged.</p>
    </aside>
    <div className="admin-roles__layout">
      <PermissionMatrix />
      <AccountIndex onOpen={setAccount} />
    </div>
    {account && <AssignmentPreview account={account} preview={roleAssignmentPreviews[account.id]}
      onClose={() => setAccount(null)} />}
  </AdminPage>;
}
