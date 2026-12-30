import { useEffect, useId, useRef, useState } from 'react';
import { DayPicker } from '@daypicker/react';
import { CalendarCheck, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewOptions, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { sampleAttendanceWeek } from '../../data/sampleAttendance.js';
import { team } from '../../data/sampleManager.js';
import { managerCalendarWeek, shiftDate } from '../../data/sampleManagerCalendar.js';
import { ManagerPage } from './ManagerPage.jsx';
import ScrollableMonthGrid from '../../components/ScrollableMonthGrid.jsx';
import './TeamCalendar.css';

const people = team.map(member => member.name);
const dateLabel = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const snapshotDate = new Date(sampleAttendanceWeek.businessDate);
const pickerLabels = {
  labelDayButton(date, modifiers, options, dateLib) {
    const label = dateLib.format(date, 'EEEE, MMMM d, yyyy');
    return [modifiers.today && 'Today', label, modifiers.selected && 'selected'].filter(Boolean).join(', ');
  },
};

function DatePicker({ date, onChange }) {
  const [open, setOpen] = useState(false);
  const picker = useRef(null);
  const popup = useRef(null);
  const trigger = useRef(null);
  const id = useId();
  const selected = new Date(date);

  useEffect(() => {
    if (!open) return;
    // Bring the month controls into view as well as the focused day.
    popup.current?.scrollIntoView({ block: 'nearest' });
    function closeOutside(event) {
      if (!picker.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  function closePicker() {
    setOpen(false);
    trigger.current?.focus();
  }

  return <div className="mcal-date-controls" role="group" aria-label="Calendar date">
    <button type="button" aria-label="Previous week" onClick={() => onChange(shiftDate(date, -7))}>
      <ChevronLeft size={18} aria-hidden="true" />
    </button>
    <div ref={picker} className="mcal-picker" onKeyDown={event => {
      if (open && event.key === 'Escape') {
        event.stopPropagation();
        closePicker();
      }
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open}
        aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        <CalendarDays size={17} aria-hidden="true" />
        <span className="mcal-visually-hidden">Choose date, </span>
        <time dateTime={date}>{dateLabel.format(selected)}</time>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && <div ref={popup} className="mcal-date-popup" id={id} role="dialog" aria-label="Choose a date to view its workweek">
        <DayPicker className="nx-month-picker" components={{ MonthGrid: ScrollableMonthGrid }} labels={pickerLabels}
          mode="single" required autoFocus selected={selected} defaultMonth={selected}
          today={snapshotDate} timeZone="UTC" navLayout="around" weekStartsOn={1} showOutsideDays
          onSelect={day => {
            onChange(day.toISOString().slice(0, 10));
            closePicker();
          }} />
      </div>}
    </div>
    <button type="button" aria-label="Next week" onClick={() => onChange(shiftDate(date, 7))}>
      <ChevronRight size={18} aria-hidden="true" />
    </button>
  </div>;
}

function AbsenceButton({ absence, onOpen, inAgenda = false }) {
  return <button type="button" className={inAgenda ? 'mcal-agenda-event' : 'mgr-button mcal-lane-event'}
    aria-label={inAgenda ? undefined : `${absence.name}, ${absence.type}, ${absence.status}, ${absence.dates}`}
    aria-haspopup="dialog" onClick={() => onOpen(absence)}>
    <CalendarCheck size={16} aria-hidden="true" />
    {inAgenda ? <span>
      <strong>{absence.name}</strong>
      <span>{absence.type} · {absence.status}</span>
      <span>{absence.dates}</span>
    </span> : <span>{absence.type}</span>}
    {inAgenda && <ChevronRight size={16} aria-hidden="true" />}
  </button>;
}

function CalendarLanes({ week, onOpen }) {
  return <div className="mgr-panel mcal-lanes">
    <table className="mcal-table">
      <caption className="mcal-visually-hidden">Direct-report leave and public holidays for {week.title}</caption>
      <colgroup><col className="mcal-people-column" /><col span={5} /></colgroup>
      <thead>
        <tr>
          <th scope="col">Direct reports</th>
          {week.days.map(day => <th key={day.date} scope="col" className={day.holiday ? 'mcal-holiday-column' : undefined}>
            <time dateTime={day.date} aria-current={day.selected ? 'date' : undefined}>
              <span aria-hidden="true">{day.weekday} <strong>{day.number}</strong></span>
              <span className="mcal-visually-hidden">{day.label} {day.date.slice(0, 4)}</span>
            </time>
          </th>)}
        </tr>
      </thead>
      <tbody>
        {team.map(member => <tr key={member.id}>
          <th scope="row">
            <span className="mcal-person"><span className="mcal-avatar" aria-hidden="true">{member.initials}</span>{member.name}</span>
          </th>
          {week.lanes[member.id].map((cell, index) => <td key={index} colSpan={cell?.span}>
            {cell && <AbsenceButton absence={cell.absence} onOpen={onOpen} />}
          </td>)}
        </tr>)}
        <tr className="mcal-holiday-row">
          <th scope="row"><span className="mcal-person"><Sparkles size={17} aria-hidden="true" />Public holidays</span></th>
          {week.days.map(day => <td key={day.date} className={day.holiday ? 'mcal-holiday-column' : undefined}>
            {day.holiday && <span className="mcal-holiday-cell">{day.holiday.title}</span>}
          </td>)}
        </tr>
      </tbody>
    </table>
  </div>;
}

function DayAgenda({ week, onOpen }) {
  const heading = useId();

  return <section className="mgr-panel mcal-agenda" aria-labelledby={heading}>
    <SectionHeading icon={CalendarDays} id={heading} title="Day agenda" />
    <ol className="mcal-agenda-days" role="list">
      {week.days.map(day => <li key={day.date} className="mcal-agenda-day">
        <h3><time dateTime={day.date} aria-current={day.selected ? 'date' : undefined}>{day.label}</time></h3>
        {day.holiday && <div className="mcal-agenda-event mcal-agenda-event--holiday">
          <Sparkles size={16} aria-hidden="true" />
          <span><strong>{day.holiday.title}</strong><span>Public holiday</span><span>{day.holiday.fullDate}</span></span>
        </div>}
        {day.absences.length > 0 && <ul className="mcal-agenda-absences" role="list">
          {day.absences.map(absence => <li key={absence.id}><AbsenceButton absence={absence} onOpen={onOpen} inAgenda /></li>)}
        </ul>}
        {!day.holiday && day.absences.length === 0 && <p>No approved leave or holidays.</p>}
      </li>)}
    </ol>
  </section>;
}

function AbsenceDetail({ absence, onClose }) {
  return <PreviewDialog title="Approved absence" onClose={onClose}>
    <div className="mcal-detail-meta">
      <PreviewStatus tone="positive">{absence.status}</PreviewStatus>
      <span className="mgr-sample">Sample data</span>
    </div>
    <LabeledRows rows={[
      ['Team member', absence.name],
      ['Leave type', absence.type],
      ['Date range', absence.dates],
      ['Approved hours', `${absence.hours} hours`],
    ]} />
  </PreviewDialog>;
}

export function TeamCalendar({ state } = {}) {
  const [date, setDate] = useState('2026-12-21');
  const [absence, setAbsence] = useState(null);
  const week = managerCalendarWeek(date);

  return <ManagerPage title="Team Calendar" state={state} empty="No approved leave or holidays for this interval."
    context="Direct reports · Philippine Time (PHT)" className="mcal-page">
    <div className="mcal-toolbar">
      <div className="mcal-toolbar-period">
        <h2 aria-live="polite">{week.title}</h2>
        <ul className="mcal-legend" aria-label="Calendar legend" role="list">
          <li><CalendarCheck size={16} aria-hidden="true" />Approved leave</li>
          <li><Sparkles size={16} aria-hidden="true" />Public holiday</li>
        </ul>
      </div>
      <div className="mcal-controls">
        <DatePicker date={date} onChange={setDate} />
        <div className="mcal-person-selector">
          <PreviewOptions label="All direct reports" options={people} />
          <p>Roster choices are read-only.</p>
        </div>
      </div>
    </div>
    <div className="mcal-layout">
      <CalendarLanes week={week} onOpen={setAbsence} />
      <DayAgenda week={week} onOpen={setAbsence} />
    </div>
    {absence && <AbsenceDetail absence={absence} onClose={() => setAbsence(null)} />}
  </ManagerPage>;
}
