import { useId, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, ChevronRight, ClipboardList, FilePenLine, Wallet } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewFeedback, PreviewField, PreviewForm, PreviewOptions,
  PreviewStatus, PreviewTable, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { hrLeaveAdjustments as ledger } from '../../data/workspace/hr.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { HRPage } from './HRPage.jsx';
import './LeaveAdjustments.css';

const leaveAdjustmentsRoute = ROUTES.find(({ id }) => id === 'hr/leave-adjustments');
const columns = [
  { key: 'movement', label: 'Movement' },
  { key: 'change', label: 'Change' },
  { key: 'balance', label: 'Balance' },
  { key: 'action', label: 'Details' },
];

function hoursLabel(hours) {
  return hours == null ? 'Unknown' : `${hours} h`;
}

function BalanceSummary({ openingHours }) {
  const id = useId();
  const { date, dateLabel, opening, person, personOptions = [], type, typeOptions = [] } = ledger ?? {};

  return <section className="hr-panel hr-leave-adjustments__summary" aria-labelledby={id}>
    <div className="hr-leave-adjustments__section-header">
      <SectionHeading id={id} icon={Wallet} title="Leave balance" />
      {date && <p>{ledger?.period} · As of <time dateTime={date}>{dateLabel}</time></p>}
    </div>
    <div className="hr-leave-adjustments__summary-grid">
      <div className="hr-leave-adjustments__options">
        <PreviewOptions label={<>Employee <strong>{person?.name}</strong></>} options={personOptions} />
        <PreviewOptions label={<>Leave type <strong>{type?.label}</strong></>} options={typeOptions} />
      </div>
      <dl className="hr-leave-adjustments__balances">
        <div>
          <dt>Available balance</dt>
          <dd>{hoursLabel(type?.hours)}</dd>
        </div>
        <div>
          <dt>Opening balance</dt>
          <dd>{hoursLabel(openingHours)}
            {opening && <span>As of <time dateTime={opening.date}>{opening.dateLabel}</time></span>}
          </dd>
        </div>
      </dl>
    </div>
  </section>;
}

function MovementAmount({ direction, amount }) {
  const credit = direction === 'credit';
  const Icon = credit ? ArrowUpRight : ArrowDownLeft;

  return <PreviewStatus tone={credit ? 'positive' : 'danger'}>
    <span className="hr-leave-adjustments__amount">
      <Icon size={14} aria-hidden="true" />{credit ? 'Credit' : 'Debit'} <strong>{amount}</strong>
    </span>
  </PreviewStatus>;
}

function MovementIdentity({ movement }) {
  return <div className="hr-leave-adjustments__movement">
    <strong>{movement.label}</strong>
    <time dateTime={movement.date}>{movement.dateLabel}</time>
  </div>;
}

function MovementDetailsButton({ movement, onOpen }) {
  return <button type="button" className="hr-leave-adjustments__details" aria-haspopup="dialog"
    aria-label={`Details for ${movement.label}, ${movement.dateLabel}`} onClick={() => onOpen(movement)}>
    Details <ChevronRight size={16} aria-hidden="true" />
  </button>;
}

function Ledger({ onOpen }) {
  const id = useId();
  const rows = (ledger?.movements ?? []).map(movement => ({
    id: movement.id,
    movement: <MovementIdentity movement={movement} />,
    change: <MovementAmount direction={movement.direction} amount={movement.amount} />,
    balance: hoursLabel(movement.balance),
    action: <MovementDetailsButton movement={movement} onOpen={onOpen} />,
  }));

  return <section className="hr-panel hr-leave-adjustments__ledger" aria-labelledby={id}>
    <div className="hr-leave-adjustments__section-header">
      <SectionHeading id={id} icon={ClipboardList} title="Leave ledger" />
      {ledger && <p>{ledger.person.name} · {ledger.type.label}</p>}
    </div>
    {!rows.length && <PreviewFeedback title="No leave movements to display." />}
    {rows.length > 0 && <div className="hr-leave-adjustments__ledger-table">
      <PreviewTable caption="Recorded leave movements" columns={columns} rows={rows} />
    </div>}
    <ul className="hr-leave-adjustments__ledger-list" role="list">
      {rows.map(row => <li key={row.id}>
        {row.movement}
        <dl>
          <div><dt>Change</dt><dd>{row.change}</dd></div>
          <div><dt>Balance</dt><dd>{row.balance}</dd></div>
        </dl>
        {row.action}
      </li>)}
    </ul>
  </section>;
}

function AdjustmentPanel({ onOpen }) {
  const id = useId();
  const proposal = ledger?.proposal;

  return <section className="hr-panel hr-leave-adjustments__proposal" aria-labelledby={id}>
    <SectionHeading id={id} icon={FilePenLine} title="Proposed adjustment" />
    {proposal ? <>
      <LabeledRows rows={[
        ['Available balance', hoursLabel(proposal.before)],
        ['Adjustment', <MovementAmount direction={proposal.direction} amount={proposal.amount} />],
        ['Proposed balance', hoursLabel(proposal.after)],
      ]} />
      <button type="button" className="hr-button" aria-haspopup="dialog" onClick={onOpen}>
        Review adjustment
      </button>
    </> : <PreviewAction explanation="A leave balance is needed to review an adjustment.">Review adjustment</PreviewAction>}
  </section>;
}

function MovementDialog({ movement, onClose }) {
  return <PreviewDialog title="Leave movement" onClose={onClose}>
    <LabeledRows rows={[
      ['Employee', ledger.person.name],
      ['Leave type', ledger.type.label],
      ['Movement', movement.label],
      ['Reference', movement.id],
      ['Date', <time dateTime={movement.date}>{movement.dateLabel}</time>],
      ['Change', <MovementAmount direction={movement.direction} amount={movement.amount} />],
      ['Balance after movement', hoursLabel(movement.balance)],
      ['Reason', movement.reason],
    ]} />
  </PreviewDialog>;
}

function AdjustmentDialog({ onClose }) {
  const { person, type, proposal } = ledger;

  return <PreviewDialog title="Confirm leave adjustment" onClose={onClose}>
    <PreviewForm>
      <div className="hr-leave-adjustments__form-grid">
        <PreviewField label="Employee" value={person.name} />
        <PreviewField label="Leave type" value={type.label} />
        <PreviewField label="Balance before adjustment" value={hoursLabel(proposal.before)} />
        <PreviewField label="Balance after adjustment" value={hoursLabel(proposal.after)} />
      </div>
      <LabeledRows rows={[
        ['Adjustment', <MovementAmount direction={proposal.direction} amount={proposal.amount} />],
        ['Reason', proposal.reason],
      ]} />
      <div className="hr-leave-adjustments__form-actions">
        <button type="button" className="hr-button" onClick={onClose}>Cancel</button>
        <PreviewAction explanation="Applying leave adjustments is unavailable in this preview.">
          Apply adjustment
        </PreviewAction>
      </div>
    </PreviewForm>
  </PreviewDialog>;
}

export function LeaveAdjustments({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [movement, setMovement] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const openingHours = state === 'missing-opening' ? null : ledger?.opening?.hours;

  if (!canAccess(leaveAdjustmentsRoute, permissions)) return null;

  return <HRPage title="Leave Adjustments" state={state} empty="No leave movements to display."
    className="hr-leave-adjustments">
    <BalanceSummary openingHours={openingHours} />
    <div className="hr-leave-adjustments__layout">
      <Ledger onOpen={setMovement} />
      <AdjustmentPanel onOpen={() => setReviewing(true)} />
    </div>
    {movement && <MovementDialog movement={movement} onClose={() => setMovement(null)} />}
    {reviewing && <AdjustmentDialog onClose={() => setReviewing(false)} />}
  </HRPage>;
}
