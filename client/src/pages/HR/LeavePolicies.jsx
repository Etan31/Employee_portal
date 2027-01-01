import { useEffect, useId, useRef, useState } from 'react';
import { CalendarDays, ChevronRight, ClipboardList, FilePenLine, HeartPulse, SlidersHorizontal, UserRound } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { leaveBalance } from '../../data/workspace/time.js';
import { hrLeavePolicies } from '../../data/workspace/hr.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { HRPage } from './HRPage.jsx';
import './LeavePolicies.css';

const leavePoliciesRoute = ROUTES.find(({ id }) => id === 'hr/leave-policies');
const icons = { annual: CalendarDays, sick: HeartPulse, personal: UserRound };

function hours(value) {
  if (value == null) return 'Unavailable';
  return `${value} ${value === 1 ? 'hour' : 'hours'}`;
}

function accrual(value) {
  return value == null ? 'Unavailable' : `${hours(value)} per month`;
}

function PolicyCatalog({ selectedId, rulesId, onSelect }) {
  const headingId = useId();

  return <section className="hr-panel" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Leave types" icon={ClipboardList} />
    {!hrLeavePolicies.length && <PreviewFeedback title="No leave policies to display." />}
    <p className="hr-leave-policies__period">{leaveBalance?.period}</p>
    <ul className="hr-leave-policies__catalog" role="list">
      {hrLeavePolicies.map(policy => {
        const Icon = icons[policy.id] ?? CalendarDays;
        return <li key={policy.id}>
          <button type="button" className="hr-leave-policies__type"
            aria-pressed={selectedId === policy.id} aria-controls={rulesId} onClick={() => onSelect(policy)}>
            <span className="hr-leave-policies__type-icon"><Icon size={18} aria-hidden="true" /></span>
            <span className="hr-leave-policies__type-copy">
              <strong>{policy.label}</strong>
              <span>Proof: {policy.proof?.toLowerCase() ?? 'unavailable'}</span>
            </span>
            <PreviewStatus tone={policy.paid ? 'positive' : 'neutral'}>
              {policy.paid == null ? 'Pay unavailable' : policy.paid ? 'Paid' : 'Unpaid'}
            </PreviewStatus>
            <ChevronRight className="hr-leave-policies__chevron" size={16} aria-hidden="true" />
          </button>
        </li>;
      })}
    </ul>
  </section>;
}

function ProposedChange({ proposal, onOpen }) {
  const headingId = useId();
  return <section className="hr-leave-policies__proposal" aria-labelledby={headingId}>
    <h3 id={headingId}><FilePenLine size={18} aria-hidden="true" /> Proposed change</h3>
    {proposal ? <>
      <p>Raise the balance cap to <strong>{hours(proposal.capHours)}</strong> on{' '}
        <time dateTime={proposal.effectiveDate.value}>{proposal.effectiveDate.label}</time>.</p>
      <button type="button" className="hr-button" aria-haspopup="dialog" onClick={onOpen}>Review proposed change</button>
    </> : <p>No proposed changes for this leave type.</p>}
  </section>;
}

function PolicyRules({ id, sectionRef, policy, onOpenChange }) {
  const { label, effectiveDate, accrualHours, capHours, negativeBalance } = policy;

  return <section id={id} ref={sectionRef} tabIndex={-1} className="hr-panel hr-leave-policies__rules"
    aria-labelledby={`${id}-heading ${id}-type`}>
    <div className="hr-leave-policies__rules-header">
      <SectionHeading id={`${id}-heading`} title="Effective rules" icon={SlidersHorizontal} />
      <h3 id={`${id}-type`}>{label}</h3>
    </div>
    <LabeledRows rows={[
      ['Effective date', effectiveDate && <time dateTime={effectiveDate.value}>{effectiveDate.label}</time>],
      ['Monthly accrual', accrual(accrualHours)],
      ['Balance cap', hours(capHours)],
      ['Negative balance', negativeBalance],
    ]} />
    <ProposedChange proposal={policy.proposal} onOpen={onOpenChange} />
  </section>;
}

function PolicyChangeDialog({ policy, onClose }) {
  const { label, proposal, capHours, accrualHours, negativeBalance } = policy;

  return <PreviewDialog title="Proposed policy change" onClose={onClose}>
    <PreviewForm>
      <PreviewField label="Leave type" value={label} />
      <PreviewField label="Proposed effective date" value={proposal.effectiveDate.label} />
      <div className="hr-leave-policies__form-grid">
        <PreviewField label="Recorded balance cap" value={hours(capHours)} />
        <PreviewField label="Proposed balance cap" value={hours(proposal.capHours)} />
        <PreviewField label="Monthly accrual" value={accrual(accrualHours)} />
        <PreviewField label="Negative balance" value={negativeBalance ?? 'Unavailable'} />
      </div>
      <div className="hr-leave-policies__form-actions">
        <button type="button" className="hr-button" onClick={onClose}>Cancel</button>
        <PreviewAction explanation="Saving policy changes is unavailable in this preview.">Save changes</PreviewAction>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

export function LeavePolicies({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [selected, setSelected] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const rulesId = useId();
  const rulesSection = useRef(null);
  const policy = selected ?? hrLeavePolicies[0];

  useEffect(() => {
    if (selected) rulesSection.current?.focus();
  }, [selected]);

  if (!canAccess(leavePoliciesRoute, permissions)) return null;

  return <HRPage title="Leave Policies" state={state} empty="No leave policies to display." className="hr-leave-policies">
    <div className="hr-leave-policies__layout">
      <PolicyCatalog selectedId={policy?.id} rulesId={rulesId} onSelect={setSelected} />
      {policy ? <PolicyRules id={rulesId} sectionRef={rulesSection} policy={policy} onOpenChange={() => setReviewing(true)} /> :
        <section className="hr-panel" aria-labelledby={`${rulesId}-heading`}>
          <SectionHeading id={`${rulesId}-heading`} title="Effective rules" icon={SlidersHorizontal} />
          <LabeledRows rows={['Effective date', 'Monthly accrual', 'Balance cap', 'Negative balance'].map(label => [label])} />
        </section>}
    </div>
    {reviewing && policy?.proposal && <PolicyChangeDialog policy={policy} onClose={() => setReviewing(false)} />}
  </HRPage>;
}
