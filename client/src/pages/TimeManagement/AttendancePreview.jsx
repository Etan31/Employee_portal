import { useId, useState } from 'react';
import { TZDate } from '@daypicker/react';
import { ArrowRightToLine, ArrowLeftFromLine, CalendarDays, ChevronRight, Clock3, FileClock, History, List, Umbrella } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewFeedback, PreviewStatus, PreviewTabs, SectionHeading } from '../../components/PreviewUI.jsx';
import { sampleAttendanceCorrectionHistory, sampleAttendanceHistoryByMonth, sampleAttendanceMonth, sampleAttendanceWeek } from '../../data/sampleAttendance.js';
import { sampleLeaveRequests } from '../../data/sampleLeave.js';
import AttendanceHoursChart from './AttendanceHoursChart.jsx';
import AttendanceCorrections from './AttendanceCorrections.jsx';
import AttendanceHistoryCalendar from './AttendanceHistoryCalendar.jsx';
import LeavePreview from './LeavePreview.jsx';
import TimeManagementTabs from './TimeManagementTabs.jsx';
import './AttendancePreview.css';

const attendanceSections = [
  { id: 'attendance', label: 'Attendance', icon: CalendarDays },
  { id: 'corrections', label: 'Corrections', icon: FileClock },
  { id: 'leave', label: 'Leave', icon: Umbrella },
];
const periods = {
  week: { label: 'Week', cadence: 'Daily', sample: sampleAttendanceWeek },
  month: { label: 'Month', cadence: 'Weekly', sample: sampleAttendanceMonth },
};
const periodTabs = Object.entries(periods).map(([id, { label }]) => ({ id, label }));
const historyViews = [
  { id: 'calendar', label: <><CalendarDays size={16} aria-hidden="true" />Calendar</> },
  { id: 'list', label: <><List size={16} aria-hidden="true" />List</> },
];
const { timeZone, timeZoneLabel, businessDate } = sampleAttendanceWeek;
const [sampleYear, sampleMonth, sampleDay] = businessDate.split('-').map(Number);
const historyDate = new TZDate(sampleYear, sampleMonth - 1, sampleDay, timeZone);
const historyMonthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone });
const hours = value => value == null ? 'Unavailable' : `${value} h`;
const minutes = value => value == null ? 'Unavailable' : `${value} min`;
const punch = value => value ?? 'Not recorded';

function ShiftSummary() {
  const { businessDate, dateLabel, snapshotTime, shift } = sampleAttendanceWeek;
  const clockHint = useId();

  return <section className="attendance-preview-panel attendance-preview-shift" aria-labelledby="attendance-shift-heading">
    <div>
      <SectionHeading icon={Clock3} title="Shift summary" id="attendance-shift-heading" />
      <p className="attendance-preview-meta"><time dateTime={businessDate}>{dateLabel}</time> · As of {snapshotTime} PHT</p>
      <dl className="attendance-preview-punches">
        <div><dt>Scheduled shift</dt><dd>{shift.schedule ?? 'Unavailable'}</dd></div>
        <div><dt>Clock-in</dt><dd>{punch(shift.clockIn)}</dd></div>
        <div><dt>Clock-out</dt><dd>{punch(shift.clockOut)}</dd></div>
      </dl>
    </div>
    <div className="attendance-preview-clock">
      <PreviewStatus tone={shift.tone}>{shift.status}</PreviewStatus>
      <div className="attendance-preview-clock-buttons">
        <button type="button" disabled aria-describedby={clockHint}><ArrowRightToLine size={16} aria-hidden="true" />Clock in</button>
        <button type="button" disabled aria-describedby={clockHint}><ArrowLeftFromLine size={16} aria-hidden="true" />Clock out</button>
      </div>
      <p id={clockHint} className="attendance-preview-meta">Clocking is unavailable in this preview.</p>
    </div>
  </section>;
}

function HoursTrend({ selected, onSelect }) {
  const { sample, cadence } = periods[selected];
  const values = sample.chartValues ?? sample.days;

  return <section className="attendance-preview-panel" aria-labelledby="attendance-hours-heading">
    <div className="attendance-preview-trend-heading">
      <div>
        <SectionHeading title="Hours trend" id="attendance-hours-heading" />
        <p className="attendance-preview-meta">{sample.period} · {cadence} comparison</p>
      </div>
      <div className="attendance-preview-segmented" role="group" aria-label="Hours trend period">
        <PreviewTabs tabs={periodTabs} selected={selected} onSelect={onSelect} />
      </div>
    </div>
    <div className="attendance-preview-trend-summary">
      <p className="attendance-preview-total"><strong>{hours(sample.recordedHours)}</strong> recorded of {hours(sample.scheduledHours)} scheduled</p>
      <div className="attendance-preview-legend" aria-hidden="true"><span>Recorded</span><span>Scheduled</span></div>
    </div>
    <AttendanceHoursChart values={values} cadence={cadence} />
    {sample.note && <p className="attendance-preview-meta attendance-preview-period-note">{sample.note}</p>}
    <details className="attendance-preview-chart-values">
      <summary>View chart values <ChevronRight size={16} aria-hidden="true" /></summary>
      <div className="nx-preview-table-wrap" role="region" aria-label="Hours trend values" tabIndex={0}>
        <table>
          <caption className="nx-sr-only">Recorded and scheduled hours, {sample.period}</caption>
          <thead><tr><th scope="col">Period</th><th scope="col">Recorded</th><th scope="col">Scheduled</th></tr></thead>
          <tbody>{values.map(value => <tr key={value.dateLabel}>
            <th scope="row">{value.date ? <time dateTime={value.date}>{value.dateLabel}</time> : value.dateLabel}</th>
            <td>{hours(value.recorded)}</td><td>{hours(value.scheduled)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>;
}

function HistoryCell({ label, children }) {
  return <td role="cell"><span className="attendance-preview-mobile-label" aria-hidden="true">{label}</span>{children}</td>;
}

function AttendanceHistory({ month, onMonthChange, view, onSelect, onOpen }) {
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
  const days = sampleAttendanceHistoryByMonth.get(monthKey) ?? [];

  return <section className="attendance-preview-panel attendance-preview-history" aria-labelledby="attendance-history-heading">
    <div className="attendance-preview-history-heading">
      <div>
        <SectionHeading icon={History} title="Attendance history" id="attendance-history-heading" />
        <p className="attendance-preview-meta">{view === 'list' && `${historyMonthLabel.format(month)} · `}{timeZoneLabel}</p>
      </div>
      <div className="attendance-preview-segmented attendance-preview-view-picker" role="group" aria-label="Attendance history view">
        <PreviewTabs tabs={historyViews} selected={view} onSelect={onSelect} />
      </div>
    </div>
    {view === 'calendar' ? <AttendanceHistoryCalendar month={month} onMonthChange={onMonthChange}
      today={historyDate} timeZone={timeZone} days={days} onOpen={onOpen} />
      : <AttendanceHistoryList days={days} onOpen={onOpen} />}
  </section>;
}

function AttendanceHistoryList({ days, onOpen }) {
  if (!days.length) return <PreviewFeedback title="No sample attendance for this month." />;

  return <table className="attendance-preview-history-table" role="table" aria-labelledby="attendance-history-heading">
    <thead role="rowgroup"><tr role="row">
      <th role="columnheader" scope="col">Date</th>
      <th role="columnheader" scope="col">Clock-in</th>
      <th role="columnheader" scope="col">Clock-out</th>
      <th role="columnheader" scope="col">Recorded</th>
      <th role="columnheader" scope="col">Late</th>
      <th role="columnheader" scope="col">Status</th>
      <th role="columnheader" scope="col"><span className="nx-sr-only">Day details</span></th>
    </tr></thead>
    <tbody role="rowgroup">{days.map(day => <tr key={day.date} role="row">
      <th role="rowheader" scope="row"><time dateTime={day.date}>{day.dateLabel}</time></th>
      <HistoryCell label="Clock-in">{punch(day.clockIn)}</HistoryCell>
      <HistoryCell label="Clock-out">{punch(day.clockOut)}</HistoryCell>
      <HistoryCell label="Recorded">{hours(day.recorded)}</HistoryCell>
      <HistoryCell label="Late">{minutes(day.lateMinutes)}</HistoryCell>
      <td role="cell"><PreviewStatus tone={day.tone}>{day.status ?? 'Unavailable'}</PreviewStatus></td>
      <td role="cell"><button className="attendance-preview-detail-button" type="button" aria-haspopup="dialog"
        aria-label={`View details for ${day.dateLabel}`} onClick={() => onOpen(day)}>
        Details <ChevronRight size={16} aria-hidden="true" />
      </button></td>
    </tr>)}</tbody>
  </table>;
}

function DayDetail({ day, onClose }) {
  return <PreviewDialog title={`Shift details · ${day.dateLabel}`} onClose={onClose}
    className="nx-preview-dialog attendance-preview-dialog">
    <div className="attendance-preview-dialog-meta">
      <span className="attendance-preview-sample">Sample data</span>
      <PreviewStatus tone={day.tone}>{day.status ?? 'Unavailable'}</PreviewStatus>
    </div>
    <p className="attendance-preview-meta">{sampleAttendanceWeek.timeZoneLabel}</p>
    <LabeledRows rows={[
      ['Scheduled shift', day.schedule],
      ['Scheduled hours', hours(day.scheduled)],
      ['Clock-in', punch(day.clockIn)],
      ['Clock-out', punch(day.clockOut)],
      ['Recorded hours', hours(day.recorded)],
      ['Late by', minutes(day.lateMinutes)],
    ]} />
    {day.note && <p className="attendance-preview-detail-note">{day.note}</p>}
  </PreviewDialog>;
}

const feedback = {
  empty: ['No attendance records', 'Dated shifts and punches would appear here.'],
  skeleton: ['Loading attendance', 'The shift summary, comparison and history would appear here.'],
  error: ['Attendance could not be displayed', 'Shift information is unavailable in this example.'],
  unavailable: ['Attendance unavailable', 'There is no shift summary or history for this example.'],
};

function AttendanceFeedback({ state }) {
  const [title, description] = feedback[state] ?? feedback.unavailable;
  return <div className="attendance-preview-panel">
    <PreviewFeedback kind={state} title={title}>{description}</PreviewFeedback>
    {state === 'skeleton' && <div className="attendance-preview-skeleton" aria-hidden="true"><span /><span /><span /></div>}
  </div>;
}

// The route uses the default state. Exceptional examples can be rendered in isolation.
export default function AttendancePreview({ state = 'populated', initialItemId, initialSection }) {
  const sectionsId = useId();
  const [{ section, record }, setSelection] = useState(() => {
    const leave = sampleLeaveRequests.find(row => row.id === initialItemId);
    if (leave) return { section: 'leave', record: leave };
    const correction = sampleAttendanceCorrectionHistory.find(row => row.id === initialItemId);
    if (correction) return { section: 'corrections', record: correction };
    return { section: attendanceSections.find(tab => tab.id === initialSection)?.id ?? 'attendance' };
  });
  const [period, setPeriod] = useState('week');
  const [historyView, setHistoryView] = useState('calendar');
  const [historyMonth, setHistoryMonth] = useState(historyDate);
  const [day, setDay] = useState(null);
  const populated = state === 'populated';
  const showAttendance = section === 'attendance';

  return <div className="attendance-preview">
    <header className="attendance-preview-page-heading">
      <div><h1>Time management</h1><p>Review attendance, correction requests and leave balances.</p></div>
      <span className="attendance-preview-sample">Sample data</span>
    </header>
    <TimeManagementTabs id={sectionsId} label="Time management sections" tabs={attendanceSections}
      selected={section} onSelect={next => setSelection({ section: next })} className="attendance-preview-section-tab" />
    <div className="attendance-preview-content" id={`${sectionsId}-panel-attendance`} role="tabpanel"
      aria-labelledby={`${sectionsId}-tab-attendance`} tabIndex={0} hidden={!showAttendance}>
      {showAttendance && (populated ? <>
        <ShiftSummary />
        <HoursTrend selected={period} onSelect={setPeriod} />
        <AttendanceHistory month={historyMonth} onMonthChange={setHistoryMonth} view={historyView}
          onSelect={setHistoryView} onOpen={setDay} />
        {day && <DayDetail day={day} onClose={() => setDay(null)} />}
      </> : <AttendanceFeedback state={state} />)}
    </div>
    <div id={`${sectionsId}-panel-corrections`} role="tabpanel"
      aria-labelledby={`${sectionsId}-tab-corrections`} tabIndex={0} hidden={section !== 'corrections'}>
      {section === 'corrections' && <AttendanceCorrections state={state} initialRecord={record} />}
    </div>
    <div id={`${sectionsId}-panel-leave`} role="tabpanel"
      aria-labelledby={`${sectionsId}-tab-leave`} tabIndex={0} hidden={section !== 'leave'}>
      {section === 'leave' && <LeavePreview state={state} initialRecord={record} />}
    </div>
  </div>;
}
