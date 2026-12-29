import { useId, useState } from 'react';
import { CalendarDays, ChevronRight, Plus } from 'lucide-react';
import {
  LabeledRows, PreviewAction, PreviewDialog, PreviewField, PreviewForm, PreviewOptions, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import {
  sampleHolidayMonths, sampleHolidayTotals, sampleHolidayYear, sampleHolidayYearOptions, sampleProposedHoliday,
} from '../../data/sampleHRHolidays.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { HRPage } from './HRPage.jsx';
import './HolidayCalendar.css';

const holidayRoute = ROUTES.find(route => route.id === 'hr/holidays');
const paidLabel = paid => paid ? 'Paid holiday' : 'Unpaid holiday';

function AnnualOverview({ onAdd }) {
  const heading = useId();

  return <section className="hr-panel hr-holidays__overview" aria-labelledby={heading}>
    <div className="hr-holidays__overview-header">
      <SectionHeading id={heading} title={`${sampleHolidayYear} overview`} icon={CalendarDays} />
      <div className="hr-holidays__controls">
        <div className="hr-holidays__year">
          <PreviewOptions overlay label={`Year ${sampleHolidayYear}`} options={sampleHolidayYearOptions} />
        </div>
        <button type="button" className="hr-button hr-holidays__add" aria-haspopup="dialog" onClick={onAdd}>
          <Plus size={17} aria-hidden="true" /> Add holiday
        </button>
      </div>
    </div>
    <dl className="hr-holidays__totals">
      {sampleHolidayTotals.map(({ label, value }) => <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>)}
    </dl>
  </section>;
}

function HolidayMonths({ onOpen }) {
  const heading = useId();

  return <section className="hr-holidays__calendar" aria-labelledby={heading}>
    <SectionHeading id={heading} title="Holidays by month" />
    <div className="hr-holidays__months">
      {sampleHolidayMonths.map(({ name, holidays }) => <section key={name}
        className={`hr-panel hr-holidays__month${holidays.length ? '' : ' hr-holidays__month--empty'}`}>
        <h3>{name}</h3>
        {holidays.length ? <ul role="list" className="hr-holidays__list">
          {holidays.map(holiday => <li key={holiday.id}>
            <button type="button" className="hr-holidays__row" aria-haspopup="dialog" onClick={() => onOpen(holiday)}>
              <span className="hr-holidays__row-copy">
                <strong>{holiday.title}</strong>
                <time dateTime={holiday.date}>{holiday.dateLabel}</time>
                <PreviewStatus tone={holiday.paid ? 'positive' : 'neutral'}>{paidLabel(holiday.paid)}</PreviewStatus>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </li>)}
        </ul> : <p>No holidays</p>}
      </section>)}
    </div>
  </section>;
}

function HolidayDetails({ holiday }) {
  return <LabeledRows rows={[
    ['Date', <time dateTime={holiday.date}>{holiday.dateLabel}</time>],
    ['Holiday pay', paidLabel(holiday.paid)],
  ]} />;
}

function AddHolidayDialog({ onClose }) {
  const [reviewing, setReviewing] = useState(false);
  const holiday = sampleProposedHoliday;

  return <>
    <PreviewDialog title="Add holiday" onClose={onClose}>
      <span className="hr-sample">Sample data</span>
      <PreviewForm>
        <PreviewField label="Holiday name" value={holiday.title} />
        <PreviewField label="Date" value={holiday.dateLabel} />
        <PreviewField label="Holiday pay" value={paidLabel(holiday.paid)} />
        <div className="hr-holidays__dialog-actions">
          <button type="button" className="hr-button" onClick={onClose}>Cancel</button>
          <button type="button" className="hr-button hr-holidays__add" aria-haspopup="dialog"
            onClick={() => setReviewing(true)}>Review holiday</button>
        </div>
      </PreviewForm>
    </PreviewDialog>
    {reviewing && <PreviewDialog variant="confirmation" title="Confirm holiday entry" onClose={() => setReviewing(false)}>
      <span className="hr-sample">Sample data</span>
      <p><strong>{holiday.title}</strong></p>
      <HolidayDetails holiday={holiday} />
      <div className="hr-holidays__dialog-actions">
        <button type="button" className="hr-button" onClick={() => setReviewing(false)}>Back</button>
        <PreviewAction explanation="Adding holidays is unavailable in this preview.">Add holiday</PreviewAction>
      </div>
    </PreviewDialog>}
  </>;
}

export function HolidayCalendar({ state = 'ready' }) {
  const { permissions } = useAuth();
  const [holiday, setHoliday] = useState(null);
  const [adding, setAdding] = useState(false);

  if (!canAccess(holidayRoute, permissions)) return null;

  return <HRPage title="Holiday Calendar" context="Philippines · Philippine Time (PHT)" state={state}
    empty="No holidays to display for 2026." className="hr-holidays">
    <AnnualOverview onAdd={() => setAdding(true)} />
    <HolidayMonths onOpen={setHoliday} />
    {holiday && <PreviewDialog title={holiday.title} onClose={() => setHoliday(null)}>
      <span className="hr-sample">Sample data</span>
      <HolidayDetails holiday={holiday} />
    </PreviewDialog>}
    {adding && <AddHolidayDialog onClose={() => setAdding(false)} />}
  </HRPage>;
}
