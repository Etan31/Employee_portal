import { useState } from 'react';
import { ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import { PreviewFeedback } from '../../components/PreviewUI.jsx';
import { managerAttendanceWeeks } from '../../data/workspace/manager.js';
import { attendanceWeek } from '../../data/workspace/time.js';
import { snapshot } from '../../data/workspace/manager.js';
import { dismissRecord } from '../../hooks/useNavigation.js';
import { AttendanceDetails } from './AttendanceDetails.jsx';
import { ManagerPage } from './ManagerPage.jsx';
import './AttendanceExceptions.css';

function PunchTimes({ record }) {
  if (record.status === 'On leave' || record.status === 'Away') {
    return <span className="mgr-exceptions__off">{record.status}</span>;
  }
  const onShift = record.status === 'On shift';
  return <span className="mgr-exceptions__times">
    <span>In</span><strong>{record.clockIn ?? 'Missing'}</strong>
    <span>Out</span><strong className={onShift ? 'mgr-exceptions__active' : undefined}>
      {onShift ? 'On shift' : record.clockOut ?? 'Missing'}
    </strong>
  </span>;
}

function PunchCell({ member, record, onOpen, linked }) {
  if (!record.flagged) return <PunchTimes record={record} />;

  return <button className="mgr-exceptions__issue" type="button" aria-haspopup="dialog" autoFocus={linked}
    onClick={() => onOpen({ member, record })}>
    <span className="nx-sr-only">{member.name}, {record.dateLabel}.</span>
    <PunchTimes record={record} />
    <span className="mgr-exceptions__reason">
      {record.status}<ChevronRight size={14} aria-hidden="true" />
    </span>
    <span className="nx-sr-only">View details</span>
  </button>;
}

function CalendarGrid({ week, onlyExceptions, onOpen, initialRecord }) {
  const [selectedDate, setSelectedDate] = useState(initialRecord?.date);
  const { days, flaggedDates } = week;
  const rows = onlyExceptions ? week.rows.filter(row => row.flags.length) : week.rows;
  const firstFlag = days.find(day => flaggedDates.has(day.date));
  const activeDate = selectedDate && (!onlyExceptions || flaggedDates.has(selectedDate))
    ? selectedDate : firstFlag?.date ?? days[0].date;

  if (!rows.length) return <PreviewFeedback title="No exceptions this week." />;

  return <>
    <div className="mgr-exceptions__dates" role="group" aria-label="Choose a workday">
      {days.map(day => <button key={day.date} type="button" disabled={onlyExceptions && !flaggedDates.has(day.date)}
        aria-pressed={day.date === activeDate} onClick={() => setSelectedDate(day.date)}>
        {day.weekday}<strong>{day.number}</strong>
        {flaggedDates.has(day.date) && <span className="mgr-exceptions__marker">
          <span className="nx-sr-only">Has exceptions</span>
        </span>}
      </button>)}
    </div>
    <table className="mgr-exceptions__calendar">
      <caption className="nx-sr-only">Team clock-in and clock-out times, {week.label}, PHT</caption>
      <thead>
        <tr>
          <th scope="col">Team member</th>
          {days.map(day => <th key={day.date} scope="col" data-active={day.date === activeDate}>
            <time dateTime={day.date} data-snapshot={day.date === attendanceWeek?.businessDate}>
              {day.weekday} <strong>{day.number}</strong>
            </time>
          </th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ member, records, flags }) => <tr key={member.id}
          data-active={!onlyExceptions || flags.some(record => record.date === activeDate)}>
          <th scope="row">
            <div className="mgr-exceptions__member">
              <span aria-hidden="true" className="mgr-exceptions__avatar">{member.initials}</span>
              <div>
                {member.name}
                {flags.length > 0 && <span className="mgr-exceptions__flag">
                  <Flag size={13} aria-hidden="true" />
                  <span className="mgr-exceptions__flag-count">{flags.length === 1 ? '1 exception' : `${flags.length} exceptions`}</span>
                  <span className="mgr-exceptions__flag-dates">
                    <span className="nx-sr-only">Exceptions on </span>
                    {flags.map(item => `${item.weekday} ${item.number}`).join(', ')}
                  </span>
                </span>}
              </div>
            </div>
          </th>
          {records.map(record => <td key={record.date} data-active={record.date === activeDate}>
            <PunchCell member={member} record={record} onOpen={onOpen} linked={record === initialRecord} />
          </td>)}
        </tr>)}
      </tbody>
    </table>
  </>;
}

function findException(id) {
  if (!id) return null;
  for (const [weekIndex, week] of managerAttendanceWeeks.entries()) {
    for (const { member, flags } of week.rows) {
      const record = flags.find(flag => flag.exceptionId === id);
      if (record) return { member, record, weekIndex };
    }
  }
  return null;
}

export function AttendanceExceptions({ state, initialItemId }) {
  const initial = findException(initialItemId);
  const [index, setIndex] = useState(initial?.weekIndex ?? managerAttendanceWeeks.length - 1);
  const [onlyExceptions, setOnlyExceptions] = useState(false);
  const [detail, setDetail] = useState(initial);
  const week = managerAttendanceWeeks[index];

  function closeDetail() {
    dismissRecord(detail?.record.exceptionId);
    setDetail(null);
  }

  return <ManagerPage title="Attendance Calendar" context={snapshot}
    state={state} empty="No attendance records for this period." className="mgr-exceptions">
    <section className="mgr-panel mgr-exceptions__panel" aria-label="Weekly attendance">
      <div className="mgr-exceptions__toolbar">
        <div className="mgr-exceptions__period">
          <button type="button" aria-label="Previous week" disabled={!week || index === 0} onClick={() => setIndex(index - 1)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <h2 aria-live="polite">{week?.label ?? 'Attendance week'}</h2>
          <button type="button" aria-label="Next week" disabled={!week || index === managerAttendanceWeeks.length - 1}
            onClick={() => setIndex(index + 1)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="mgr-exceptions__filter" role="group" aria-label="Team members this week">
          <button type="button" aria-pressed={!onlyExceptions} onClick={() => setOnlyExceptions(false)}>All members</button>
          <button type="button" aria-pressed={onlyExceptions} onClick={() => setOnlyExceptions(true)}>
            Exceptions {week && <span>{week.exceptionCount}</span>}
          </button>
        </div>
      </div>
      {week ? <CalendarGrid key={week.label} week={week} onlyExceptions={onlyExceptions} onOpen={setDetail}
        initialRecord={index === initial?.weekIndex ? initial.record : undefined} /> :
        <PreviewFeedback title="No attendance records for this period." />}
    </section>
    {detail && <AttendanceDetails {...detail} onClose={closeDetail} />}
  </ManagerPage>;
}
