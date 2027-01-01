import { DayButton, DayPicker } from '@daypicker/react';
import { Check, ChevronLeft, ChevronRight, CircleAlert, X } from 'lucide-react';
import ScrollableMonthGrid from '../../components/ScrollableMonthGrid.jsx';
import './AttendanceHistoryCalendar.css';

const statuses = {
  good: { label: 'Good', description: 'All required hours recorded', icon: Check },
  action: { label: 'Action', description: 'Review incomplete hours or a missing punch', icon: CircleAlert },
  missing: { label: 'Missing', description: 'Both clock-in and clock-out are missing', icon: X },
};

function AttendanceDayButton(props) {
  const status = Object.keys(statuses).find(key => props.modifiers[key]);
  if (!status) return <DayButton {...props} />;

  const { label, icon: Icon } = statuses[status];
  return <DayButton {...props} data-status={status} aria-haspopup="dialog"
    aria-label={`${props.children} ${label}, ${props['aria-label']}`}>
    <time dateTime={props.day.isoDate}>{props.children}</time>{' '}
    <span className="attendance-calendar-day-status" aria-hidden="true"><Icon size={15} /><span>{label}</span></span>
  </DayButton>;
}

function CalendarChevron({ orientation, className }) {
  const Chevron = orientation === 'left' ? ChevronLeft : ChevronRight;
  return <Chevron size={18} className={className} aria-hidden="true" />;
}

const components = { DayButton: AttendanceDayButton, Chevron: CalendarChevron, MonthGrid: ScrollableMonthGrid };
const labels = {
  labelDayButton(date, modifiers, options, dateLib) {
    // Available buttons prepend the visible day number and status to this context.
    return modifiers.disabled
      ? `${dateLib.format(date, 'EEEE, MMMM d, yyyy')}, no attendance records`
      : dateLib.format(date, 'EEEE, MMMM yyyy');
  },
};

export default function AttendanceHistoryCalendar({ month, onMonthChange, today, timeZone, days, onOpen }) {
  const records = new Map(days.map(day => [day.date, day]));
  const getRecord = date => {
    const monthNumber = String(date.getMonth() + 1).padStart(2, '0');
    const dayNumber = String(date.getDate()).padStart(2, '0');
    return records.get(`${date.getFullYear()}-${monthNumber}-${dayNumber}`);
  };
  const modifiers = Object.fromEntries(Object.keys(statuses).map(status => [status, date => {
    const entry = getRecord(date);
    if (!entry) return false;
    const entryStatus = Object.hasOwn(statuses, entry.historyStatus) ? entry.historyStatus : 'action';
    return entryStatus === status;
  }]));

  return <div className="attendance-calendar">
    <DayPicker className="attendance-calendar-month nx-month-picker" navLayout="after" weekStartsOn={1}
      month={month} onMonthChange={onMonthChange} today={today} timeZone={timeZone}
      components={components} labels={labels} modifiers={modifiers} disabled={date => !getRecord(date)}
      onDayClick={date => { const record = getRecord(date); if (record) onOpen(record); }}
      footer={!days.length ? 'No attendance records for this month.' : undefined} />
    <dl className="attendance-calendar-legend" aria-label="Attendance status legend">
      {Object.entries(statuses).map(([status, { label, description, icon: Icon }]) => <div key={status} data-status={status}>
        <dt><Icon size={16} aria-hidden="true" />{label}</dt><dd>{description}</dd>
      </div>)}
    </dl>
  </div>;
}
