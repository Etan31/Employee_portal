import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { LabeledRows, PreviewDialog, PreviewFeedback, PreviewStatus } from '../../components/PreviewUI.jsx';
import {
  calendarCategories, calendarMonths, calendarOwnLeaveAccess, calendarWeekdays,
} from '../../data/sampleCalendar.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import './CalendarPreview.css';

const feedback = {
  skeleton: ['Loading calendar', 'The month and agenda will appear here.'],
  error: ['Calendar could not be displayed', 'The month and agenda are unavailable in this example.'],
  unavailable: ['Calendar unavailable', 'No calendar information is available for this example.'],
};

function EventCategory({ category }) {
  return <span className={`calendar-preview-category calendar-preview-category--${category}`}>
    <span className="calendar-preview-category-label">{calendarCategories[category]}</span>
  </span>;
}

function MonthEventButton({ event, onOpen, tooltipHandlers }) {
  return <button type="button" className={`calendar-preview-event calendar-preview-event--${event.category}`}
    aria-label={`${event.title} · ${calendarCategories[event.category]} · ${event.fullDate}`} aria-haspopup="dialog"
    data-calendar-title={event.title} {...tooltipHandlers} onClick={() => onOpen(event)}>
    <strong className="calendar-preview-event-title">{event.title}</strong>
    <EventCategory category={event.category} />
  </button>;
}

function MonthGrid({ month, period, showOwnLeave, empty, onOpen, tooltipHandlers }) {
  return <>
    <ul role="list" className="calendar-preview-legend" aria-label="Event legend">
      <li><EventCategory category="company" /></li>
      <li><EventCategory category="holiday" /></li>
      {showOwnLeave && <li><EventCategory category="leave" /></li>}
    </ul>
    <div className="calendar-preview-scroll" role="region" aria-label="Month grid" tabIndex={0}>
      <table className="calendar-preview-grid">
        <caption className="calendar-preview-visually-hidden">{period.label}</caption>
        <thead>
          <tr>{calendarWeekdays.map(([short, full]) => <th key={full} scope="col">
            <span aria-hidden="true">{short}</span><span className="calendar-preview-visually-hidden">{full}</span>
          </th>)}</tr>
        </thead>
        <tbody>
          {period.weeks.map((week, weekIndex) => <tr key={weekIndex}>
            {week.map((day, index) => {
              const [, weekday] = calendarWeekdays[index];
              const event = day?.event;
              return <td key={weekday}>
                {day && <>
                  <time dateTime={`${month}-${String(day.number).padStart(2, '0')}`}>
                    <span aria-hidden="true">{day.number}</span>
                    <span className="calendar-preview-visually-hidden">{weekday}, {day.number} {period.label}</span>
                  </time>
                  {!empty && event && (event.category !== 'leave' || showOwnLeave) &&
                    <MonthEventButton event={event} onOpen={onOpen} tooltipHandlers={tooltipHandlers} />}
                </>}
              </td>;
            })}
          </tr>)}
        </tbody>
      </table>
    </div>
    {empty && <PreviewFeedback title="No events this month" />}
  </>;
}

function UpcomingAgenda({ period, showOwnLeave, empty, tooltipHandlers }) {
  const heading = useId();

  return <section className="calendar-preview-agenda" aria-labelledby={heading}>
    <h3 id={heading}>Upcoming agenda</h3>
    <p className="calendar-preview-meta">From <time dateTime={period.agendaStart.date}>{period.agendaStart.label}</time></p>
    {empty ? <PreviewFeedback title="No upcoming events" /> : <ol className="calendar-preview-agenda-list" role="list">
      {period.agenda.map(event => (event.category !== 'leave' || showOwnLeave) && <li key={event.id}>
        <strong className="calendar-preview-event-title" data-calendar-title={event.title} {...tooltipHandlers}>{event.title}</strong>
        <time dateTime={event.date}>{event.fullDate}</time>
        <EventCategory category={event.category} />
      </li>)}
    </ol>}
  </section>;
}

function LongWeekends({ weekends, empty }) {
  const heading = useId();

  return <section className="calendar-preview-card calendar-preview-weekends" aria-labelledby={heading}>
    <h3 id={heading}>Long weekends</h3>
    <p className="calendar-preview-meta">Saturday–Sunday schedule</p>
    {empty ? <PreviewFeedback title="No long weekends this month" /> : <ul role="list" className="calendar-preview-weekend-list">
      {weekends.map(weekend => <li key={weekend.startDate}>
        <div>
          <strong>{weekend.title}</strong>
          <p className="calendar-preview-meta">
            <time dateTime={weekend.startDate}>{weekend.startLabel}</time>
            {' – '}
            <time dateTime={weekend.endDate}>{weekend.endLabel}</time>
          </p>
        </div>
        <PreviewStatus>{weekend.days} days</PreviewStatus>
      </li>)}
    </ul>}
  </section>;
}

function EventDetail({ event, onClose }) {
  return <PreviewDialog title={event.title} onClose={onClose} className="nx-preview-dialog calendar-preview-dialog">
    <div className="calendar-preview-detail-meta">
      <EventCategory category={event.category} />
      <span className="calendar-preview-sample">Sample data</span>
    </div>
    <LabeledRows rows={[
      ['Date', <time dateTime={event.date}>{event.fullDate}</time>],
      ...(event.details ?? []),
    ]} />
    {event.description && <p>{event.description}</p>}
  </PreviewDialog>;
}

// Alternate states are available for isolated renders.
export function CalendarPreview({ showOwnLeave = false, state = 'populated' }) {
  const periodHeading = useId();
  const [month, setMonth] = useState('2026-12');
  const [event, setEvent] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const period = calendarMonths[month];
  const empty = state === 'empty';
  const showCalendar = state === 'populated' || empty;
  const [feedbackTitle, feedbackMessage] = feedback[state] ?? feedback.unavailable;

  const tooltipVisible = tooltip !== null;
  useEffect(() => {
    if (!tooltipVisible) return;

    const dismiss = () => setTooltip(null);
    const handleEscape = event => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', dismiss);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', dismiss);
    };
  }, [tooltipVisible]);

  function showTooltip(anchor) {
    const { top, bottom, left, width } = anchor.getBoundingClientRect();
    const below = top < 88;
    setTooltip({ anchor, title: anchor.dataset.calendarTitle, x: left + width / 2, y: below ? bottom : top, below });
  }

  const hideTooltip = () => setTooltip(null);
  const tooltipHandlers = {
    onPointerEnter: event => {
      if (event.pointerType !== 'touch') showTooltip(event.currentTarget);
    },
    onPointerLeave: event => {
      if (!event.relatedTarget?.closest?.('.calendar-preview-tooltip')) hideTooltip();
    },
    onFocus: event => {
      if (event.currentTarget.matches(':focus-visible')) showTooltip(event.currentTarget);
    },
    onBlur: hideTooltip,
  };

  function onContentScroll(event) {
    const { anchor } = tooltip;
    const bounds = anchor.getBoundingClientRect();
    const scrollArea = event.target.getBoundingClientRect();
    if (bounds.bottom > scrollArea.top && bounds.top < scrollArea.bottom &&
        bounds.right > scrollArea.left && bounds.left < scrollArea.right) {
      showTooltip(anchor);
    } else {
      hideTooltip();
    }
  }

  function openEvent(record) {
    hideTooltip();
    setEvent(record);
  }

  return <div className="calendar-preview">
    <header className="calendar-preview-header">
      <div>
        <h1>Calendar</h1>
        <p className="calendar-preview-meta">Philippines · <abbr title="Philippine Time">PHT</abbr></p>
      </div>
      <span className="calendar-preview-sample">Sample data</span>
    </header>
    <div className="calendar-preview-body" role="region" aria-label="Calendar content" tabIndex={0}
      onScrollCapture={tooltipVisible ? onContentScroll : undefined}>
      {showCalendar ? <>
        <header className="calendar-preview-period">
          <h2 id={periodHeading}>{period.label}</h2>
          <label className="calendar-preview-month-select">
            Month
            <select value={month} onChange={event => { hideTooltip(); setMonth(event.target.value); }}>
              {Object.entries(calendarMonths).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </header>
        <div className="calendar-preview-layout">
          <aside className="calendar-preview-aside" aria-label="Calendar highlights">
            <div className="calendar-preview-card">
              <UpcomingAgenda period={period} showOwnLeave={showOwnLeave} empty={empty} tooltipHandlers={tooltipHandlers} />
            </div>
            <LongWeekends weekends={period.weekends} empty={empty} />
          </aside>
          <section className="calendar-preview-card calendar-preview-main" aria-labelledby={periodHeading}>
            <MonthGrid key={month} month={month} period={period} showOwnLeave={showOwnLeave} empty={empty}
              onOpen={openEvent} tooltipHandlers={tooltipHandlers} />
          </section>
        </div>
      </> : <section className="calendar-preview-card calendar-preview-feedback" aria-label="Calendar status">
        <PreviewFeedback kind={state} title={feedbackTitle}>{feedbackMessage}</PreviewFeedback>
        {state === 'skeleton' && <div className="calendar-preview-skeleton" aria-hidden="true" />}
      </section>}
    </div>
    {tooltip && !event && createPortal(
      <div className="calendar-preview-tooltip" aria-hidden="true" data-below={tooltip.below}
        style={{ '--calendar-tooltip-x': `${tooltip.x}px`, '--calendar-tooltip-y': `${tooltip.y}px` }} onPointerLeave={hideTooltip}>
        {tooltip.title}
      </div>, document.body,
    )}
    {state === 'populated' && event && (event.category !== 'leave' || showOwnLeave) &&
      <EventDetail event={event} onClose={() => setEvent(null)} />}
  </div>;
}

export default function CalendarRoute() {
  const { permissions } = useAuth();
  return <CalendarPreview showOwnLeave={canAccess(calendarOwnLeaveAccess, permissions)} />;
}
