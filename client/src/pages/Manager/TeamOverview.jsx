import { useId, useRef, useState } from 'react';
import { CalendarOff, ChevronRight, CircleCheck, Clock3, Flag, Search, Users, X } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewFeedback, PreviewOptions, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { coverage, team } from '../../data/sampleManager.js';
import { managerAttendanceWeeks } from '../../data/sampleManagerAttendance.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { AttendanceDetails } from './AttendanceDetails.jsx';
import { ManagerPage } from './ManagerPage.jsx';
import './TeamOverview.css';

const taskRoute = ROUTES.find(({ id }) => id === 'manager/tasks');
const attendanceRoute = ROUTES.find(({ id }) => id === 'manager/attendance-exceptions');
const currentWeek = managerAttendanceWeeks.at(-1);
const punchIssues = currentWeek.rows.flatMap(({ member, flags }) =>
  flags.map(record => ({ member, record })));
const attendanceTotals = [
  { label: 'Direct reports', value: coverage.total, icon: Users, tone: 'team' },
  { label: 'On shift', value: coverage.onShift, icon: CircleCheck, tone: 'positive' },
  { label: 'On leave', value: coverage.onLeave, icon: CalendarOff, tone: 'warning' },
  { label: 'Away', value: coverage.away, icon: Clock3, tone: 'neutral' },
];
const attendanceTones = { 'On shift': 'positive', 'On leave': 'warning', Away: 'neutral' };

function AttendanceSummary() {
  const headingId = useId();
  return <section className="mgr-panel mgr-team-overview__summary" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Daily attendance" />
    <dl className="mgr-team-overview__totals">
      {attendanceTotals.map(({ label, value, icon: Icon, tone }) => <div key={label} className={`mgr-team-overview__total mgr-team-overview__total--${tone}`}>
        <Icon size={19} aria-hidden="true" />
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>)}
    </dl>
  </section>;
}

function PunchIssues() {
  const headingId = useId();
  const [detail, setDetail] = useState(null);
  return <section className="mgr-panel mgr-team-overview__issues" aria-labelledby={headingId}>
    <SectionHeading id={headingId} title="Punch issues" icon={Flag} route={attendanceRoute} linkLabel="View calendar" />
    {punchIssues.length ? <ul aria-label={`Flagged punches for ${currentWeek.label}`}>
      {punchIssues.map(({ member, record }) => <li key={`${member.id}-${record.date}`}>
        <button type="button" className="mgr-team-overview__issue" aria-haspopup="dialog"
          onClick={() => setDetail({ member, record })}>
          <span className="mgr-team-overview__avatar" aria-hidden="true">{member.initials}</span>
          <span className="mgr-team-overview__identity">
            <strong>{member.name}</strong>
            <time dateTime={record.date}>{record.dateLabel}</time>
          </span>
          <PreviewStatus tone="warning">{record.status}</PreviewStatus>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </li>)}
    </ul> : <p className="mgr-team-overview__role">No punch issues this week.</p>}
    {detail && <AttendanceDetails {...detail} onClose={() => setDetail(null)} />}
  </section>;
}

function AttendanceStatus({ status, id }) {
  return <span className="mgr-team-overview__status" id={id}>
    <PreviewStatus tone={attendanceTones[status]}>{status ?? 'Unavailable'}</PreviewStatus>
  </span>;
}

function MemberDetails({ member, showTasks }) {
  const rows = [
    ['Work location', member.location ?? 'Unassigned'],
    ['Scheduled shift', member.shift],
    ['Attendance', <AttendanceStatus status={member.status} />],
  ];
  if (showTasks) rows.push(['Open tasks', member.openTasks]);
  return <>
    <p className="mgr-team-overview__role">{member.title ?? 'Unassigned'}</p>
    <LabeledRows rows={rows} />
  </>;
}

export function TeamOverview({ state }) {
  const { permissions } = useAuth();
  const rosterHeading = useId();
  const searchHint = useId();
  const memberHeading = useId();
  const inlineDetail = useRef(null);
  const selectedMemberButton = useRef(null);
  const [selected, setSelected] = useState(team[0]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const noResults = state === 'no-results';
  const pageState = noResults ? 'ready' : state ?? (team.length ? 'ready' : 'empty');
  const showTasks = canAccess(taskRoute, permissions);
  const showIssues = canAccess(attendanceRoute, permissions);

  function openMember(member) {
    setSelected(member);
    if (!inlineDetail.current?.getClientRects().length) setSheetOpen(true);
  }

  function closeInlineDetail() {
    selectedMemberButton.current?.focus();
    setSelected(null);
  }

  return <ManagerPage title="Team Overview" state={pageState} empty="There are no direct reports to show." className="mgr-team-overview">
    <div className="mgr-team-overview__attendance">
      <AttendanceSummary />
      {showIssues && <PunchIssues />}
    </div>
    <div className={`mgr-team-overview__layout${noResults ? '' : ' mgr-team-overview__layout--with-detail'}`}>
      <section className="mgr-panel" aria-labelledby={rosterHeading}>
        <SectionHeading id={rosterHeading} icon={Users} title="Direct reports" />
        <div className="mgr-team-overview__filters">
          <label className="mgr-team-overview__search">
            <span>Search direct reports</span>
            <span className="mgr-team-overview__search-field">
              <Search size={16} aria-hidden="true" />
              <input type="search" readOnly value={noResults ? 'Taylor Green' : ''} placeholder="Search by name" aria-describedby={searchHint} />
            </span>
          </label>
          <PreviewOptions label="Attendance options" options={['All statuses', 'On shift', 'On leave', 'Away']} />
        </div>
        <p className="mgr-team-overview__hint" id={searchHint}>Search and filters are unavailable in this preview.</p>
        {noResults ? <PreviewFeedback kind="no-results" title="No direct reports match this search." /> :
          <ul className="mgr-team-overview__roster" aria-label="Direct reports and attendance">
            {team.map(member => {
              const statusId = `${rosterHeading}-${member.id}-status`;
              return <li key={member.id}>
                <button className="mgr-team-overview__member" type="button"
                  aria-label={`View details for ${member.name}`} aria-describedby={statusId}
                  ref={selected === member ? selectedMemberButton : undefined}
                  aria-current={selected === member ? 'true' : undefined} onClick={() => openMember(member)}>
                  <span className="mgr-team-overview__avatar" aria-hidden="true">{member.initials}</span>
                  <span className="mgr-team-overview__identity">
                    <strong>{member.name}</strong>
                    <span className="mgr-team-overview__role">{member.title ?? 'Unassigned'}</span>
                  </span>
                  <AttendanceStatus status={member.status} id={statusId} />
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </li>;
            })}
          </ul>}
      </section>
      {!noResults && <section className="mgr-panel mgr-team-overview__detail" ref={inlineDetail} aria-labelledby={memberHeading}>
        <div className="mgr-team-overview__detail-header">
          <SectionHeading title="Work details" id={memberHeading} />
          {selected && <button className="mgr-button" type="button" onClick={closeInlineDetail} aria-label="Close work details">
            <X size={18} aria-hidden="true" />
          </button>}
        </div>
        <div className="mgr-team-overview__detail-body" aria-live="polite">
          {selected ? <>
            <h3>{selected.name}</h3>
            <MemberDetails member={selected} showTasks={showTasks} />
          </> : <p className="mgr-team-overview__role">Select a direct report to view their work details.</p>}
        </div>
      </section>}
    </div>
    {!noResults && sheetOpen && selected && <PreviewDialog title={selected.name} onClose={() => setSheetOpen(false)}
      className="nx-preview-dialog mgr-team-overview__sheet">
      <span className="mgr-sample">Sample data</span>
      <MemberDetails member={selected} showTasks={showTasks} />
    </PreviewDialog>}
  </ManagerPage>;
}
