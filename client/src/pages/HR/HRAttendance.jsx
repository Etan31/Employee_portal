import { useState } from 'react';
import { CalendarClock, ChevronRight, CircleCheck, Flag, Users } from 'lucide-react';
import {
  LabeledRows, PreviewDialog, PreviewFeedback, PreviewOptions, PreviewStatus, SectionHeading,
} from '../../components/PreviewUI.jsx';
import { attendanceSummary } from '../../data/workspace/hr.js';
import { dismissRecord } from '../../hooks/useNavigation.js';
import {
  attendanceDate, attendanceEmployeeOptions, attendanceIssues, attendanceRoster, attendanceTimeZone,
} from '../../data/workspace/hr.js';
import { HRPage } from './HRPage.jsx';
import './HRAttendance.css';

const metrics = [
  { label: 'Scheduled employees', value: attendanceSummary.total, icon: Users },
  { label: 'Complete records', value: attendanceSummary.complete, icon: CircleCheck, tone: 'positive' },
  { label: 'Exceptions', value: attendanceIssues.length, icon: Flag, tone: 'warning' },
];

function AttendanceStatus({ row }) {
  return <PreviewStatus tone={row.tone}>{row.status}</PreviewStatus>;
}

function AttendanceCoverage({ onOpen }) {
  return <section className="hr-panel hr-attendance__coverage" aria-labelledby="hr-attendance-coverage">
    <div>
      <SectionHeading id="hr-attendance-coverage" title="Daily coverage" icon={CalendarClock} />
      <dl className="hr-attendance__metrics">
        {metrics.map(({ label, value, icon: Icon, tone }) => <div key={label} data-tone={tone}>
          <dt><Icon size={16} aria-hidden="true" />{label}</dt>
          <dd>{value ?? 'Unavailable'}</dd>
        </div>)}
      </dl>
    </div>
    <div className="hr-attendance__exceptions" aria-labelledby="hr-attendance-exceptions">
      <h3 id="hr-attendance-exceptions">Attendance exceptions</h3>
      <ul>
        {attendanceIssues.map(row => <li key={row.employee.id}>
          <button type="button" aria-haspopup="dialog" aria-label={`Punch details for ${row.employee.name}, ${row.status}`}
            onClick={() => onOpen(row)}>
            <strong>{row.employee.name}</strong>
            <AttendanceStatus row={row} />
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </li>)}
      </ul>
    </div>
  </section>;
}

function AttendancePerson({ employee }) {
  return <span className="hr-attendance__person">
    <span className="hr-attendance__avatar" aria-hidden="true">{employee.initials}</span>
    <span>
      <strong>{employee.name}</strong>
      <small>{employee.team}</small>
    </span>
  </span>;
}

function PunchValue({ value, absent }) {
  if (absent) return <span className="hr-attendance__muted">Not recorded</span>;
  return value ?? <strong className="hr-attendance__missing">Missing</strong>;
}

function RosterTable({ onOpen, initialItemId }) {
  return <table className="hr-attendance__table" role="table" aria-labelledby="hr-attendance-roster">
    <thead role="rowgroup">
      <tr role="row">
        <th role="columnheader" scope="col">Employee</th>
        <th role="columnheader" scope="col">Scheduled shift</th>
        <th role="columnheader" scope="col">Recorded punches</th>
        <th role="columnheader" scope="col">Worked</th>
        <th role="columnheader" scope="col">Status</th>
        <th role="columnheader" scope="col"><span className="nx-sr-only">Punch details</span></th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      {!attendanceRoster.length && <tr role="row"><td role="cell" colSpan={6}>
        <PreviewFeedback title="No attendance records for this date." />
      </td></tr>}
      {attendanceRoster.map(row => <tr key={row.employee.id} role="row">
        <th role="rowheader" scope="row"><AttendancePerson employee={row.employee} /></th>
        <td role="cell" className="hr-attendance__schedule">
          <span className="hr-attendance__mobile-label" aria-hidden="true">Scheduled shift</span>
          {row.schedule}
        </td>
        <td role="cell" className="hr-attendance__punch-cell">
          <dl className="hr-attendance__punches">
            <dt>Clock-in</dt><dd><PunchValue value={row.clockIn} absent={row.tone === 'danger'} /></dd>
            <dt>Clock-out</dt><dd><PunchValue value={row.clockOut} absent={row.tone === 'danger'} /></dd>
          </dl>
        </td>
        <td role="cell" className="hr-attendance__worked">
          <span className="hr-attendance__mobile-label" aria-hidden="true">Worked</span>
          {row.worked ?? <span className="hr-attendance__muted">Unavailable</span>}
        </td>
        <td role="cell" className="hr-attendance__status"><AttendanceStatus row={row} /></td>
        <td role="cell" className="hr-attendance__action">
          <button type="button" className="hr-button" aria-haspopup="dialog" autoFocus={row.employee.employeeNumber === initialItemId}
            aria-label={`Punch details for ${row.employee.name}`} onClick={() => onOpen(row)}>
            Details<ChevronRight size={15} aria-hidden="true" />
          </button>
        </td>
      </tr>)}
    </tbody>
  </table>;
}

function AttendanceRoster({ onOpen, initialItemId }) {
  return <section className="hr-panel" aria-labelledby="hr-attendance-roster">
    <div className="hr-attendance__roster-header">
      <SectionHeading id="hr-attendance-roster" title="Attendance roster" icon={Users} />
      <div className="hr-attendance__options" role="group" aria-label="Attendance options">
        <PreviewOptions overlay label="Date options" options={[attendanceSummary.date].filter(Boolean)} />
        <PreviewOptions overlay scrollable label="Employee options" options={attendanceEmployeeOptions} />
      </div>
    </div>
    <p className="hr-attendance__hint">Date and employee selections are fixed in this preview.</p>
    <RosterTable onOpen={onOpen} initialItemId={initialItemId} />
  </section>;
}

function AttendanceDetail({ row, onClose }) {
  const absent = row.tone === 'danger';
  return <PreviewDialog title="Punch details" onClose={onClose}>
    <div className="hr-attendance__detail-header">
      <AttendancePerson employee={row.employee} />
    </div>
    <p className="hr-attendance__detail-date">
      <time dateTime={attendanceDate}>{attendanceSummary.date}</time> · {attendanceTimeZone}
    </p>
    <LabeledRows rows={[
      ['Status', <AttendanceStatus row={row} />],
      ['Scheduled shift', row.schedule],
      ['Scheduled hours', row.scheduledHours],
      ['Clock-in', <PunchValue value={row.clockIn} absent={absent} />],
      ['Clock-out', <PunchValue value={row.clockOut} absent={absent} />],
      ['Worked hours', row.worked],
    ]} />
  </PreviewDialog>;
}

export function HRAttendance({ state = 'ready', initialItemId }) {
  const [detail, setDetail] = useState(() => attendanceRoster.find(row => row.employee.employeeNumber === initialItemId));

  function closeDetail() {
    dismissRecord(detail?.employee.employeeNumber);
    setDetail(null);
  }

  return <HRPage title="Attendance" context={[attendanceSummary.date, attendanceTimeZone].filter(Boolean).join(' · ')}
    className="hr-attendance" state={state} empty="No attendance records for this date.">
    <AttendanceCoverage onOpen={setDetail} />
    <AttendanceRoster onOpen={setDetail} initialItemId={initialItemId} />
    {detail && <AttendanceDetail row={detail} onClose={closeDetail} />}
  </HRPage>;
}
