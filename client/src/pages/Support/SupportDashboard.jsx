import { Activity, ArrowRight, BookOpen, ClipboardList, Inbox, Timer } from 'lucide-react';
import { PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { ROUTES, WORKSPACES } from '../../data/nav.js';
import { agentName, assignedTickets, flaggedTickets, queues, reportPeriod, summary } from '../../data/sampleSupport.js';
import { canAccess } from '../../utils/access.js';
import { DashboardList } from '../Workspace/DashboardList.jsx';
import { formatAmount, hasBreakdown, isAmount, textOr } from '../Workspace/dashboardValues.js';
import { RecordLink } from '../Workspace/RecordLink.jsx';
import { ResolutionTrend } from './ResolutionTrend.jsx';
import { SlaStatus, SupportPage } from './SupportPage.jsx';
import './SupportDashboard.css';

const workspace = WORKSPACES.find(({ id }) => id === 'support');
const routes = {
  queues: ROUTES.find(({ id }) => id === 'support/queues'),
  assigned: ROUTES.find(({ id }) => id === 'support/my-tickets'),
  sla: ROUTES.find(({ id }) => id === 'support/escalations'),
  knowledge: ROUTES.find(({ id }) => id === 'support/knowledge-base'),
  analytics: ROUTES.find(({ id }) => id === 'support/reports'),
  employee: ROUTES.find(({ id }) => id === 'my-dashboard'),
};

const ticketVolume = [
  { key: 'open', label: 'Open' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'urgent', label: 'Urgent' },
];

const slaVolume = [
  { key: 'atRisk', label: 'At risk', tone: 'warning' },
  { key: 'breached', label: 'Breached', tone: 'danger' },
  { key: 'unknown', label: 'Unknown' },
];

function DashboardPanel({ id, title, icon, route, children }) {
  return <section className="support-panel sdash-panel" aria-labelledby={id}>
    <SectionHeading id={id} title={title} icon={icon} route={route} linkLabel={route.label} />
    {children}
  </section>;
}

function Metrics({ items, label }) {
  const wide = items.some(({ key }) => !isAmount(summary?.[key]) || formatAmount(summary[key]).length > 4);
  return <dl className={wide ? 'sdash-metrics sdash-metrics--wide' : 'sdash-metrics'} aria-label={label}>
    {items.map(({ key, label, tone }) => <div key={key} data-tone={tone}>
      <dt>{label}</dt>
      <dd>{formatAmount(summary?.[key])}</dd>
    </div>)}
  </dl>;
}

function TicketList({ tickets, showSla = false, empty }) {
  return <DashboardList items={tickets} empty={empty} className="sdash-tickets">
    {(ticket, index) => <li key={ticket.id || index}>
      <RecordLink className="sdash-ticket-copy" route={showSla ? routes.sla : routes.assigned} itemId={ticket.id}>
        <strong dir="auto">{textOr(ticket.subject, 'Subject unavailable')}</strong>
        <span><bdi>{textOr(ticket.id, 'Ticket ID unavailable')}</bdi> · <bdi>{textOr(ticket.queue, 'Queue unavailable')}</bdi></span>
        {showSla && <span>{textOr(ticket.deadline, '') ? `Due ${ticket.deadline}` : 'Deadline unavailable'}</span>}
      </RecordLink>
      {showSla ? <SlaStatus ticket={ticket} /> : <PreviewStatus>{textOr(ticket.status, 'Status unavailable')}</PreviewStatus>}
    </li>}
  </DashboardList>;
}

function SlaPanel() {
  return <DashboardPanel id="sdash-sla" title="SLA risk" icon={Timer} route={routes.sla}>
    <Metrics items={slaVolume} label="SLA classifications across queues" />
    <p className="sdash-note sdash-list-note">{isAmount(summary?.flagged)
      ? <><strong>{formatAmount(summary.flagged)}</strong> flagged {summary.flagged === 1 ? 'ticket' : 'tickets'}</>
      : 'Flagged ticket count unavailable'}</p>
    <TicketList tickets={flaggedTickets} showSla empty="No flagged tickets in this snapshot." />
  </DashboardPanel>;
}

function QueuePanel() {
  return <DashboardPanel id="sdash-queues" title="Queue volume" icon={Inbox} route={routes.queues}>
    <Metrics items={ticketVolume} label="Ticket volume across queues" />
    {queues?.length > 0 && <h3 className="sdash-list-note">Assignments by queue</h3>}
    <DashboardList as="dl" items={queues} className="sdash-queues" empty="No queue counts in this snapshot.">
      {({ name, open, assigned, unassigned }, index) => <div key={index}>
        <dt dir="auto">{textOr(name, 'Queue unavailable')}</dt>
        <dd>{isAmount(open) ? <><strong>{formatAmount(open)}</strong> open</> : 'Open count unavailable'}</dd>
        <dd className="sdash-split">
          {hasBreakdown(open, [assigned, unassigned]) && <span className="sdash-bar" aria-hidden="true">
            <span style={{ flexGrow: assigned }} /><span style={{ flexGrow: unassigned }} />
          </span>}
          <span className="sdash-key">{isAmount(assigned) ? `${formatAmount(assigned)} assigned` : 'Assigned count unavailable'}</span>
          <span className="sdash-key">{isAmount(unassigned) ? `${formatAmount(unassigned)} unassigned` : 'Unassigned count unavailable'}</span>
        </dd>
      </div>}
    </DashboardList>
  </DashboardPanel>;
}

function AssignedPanel() {
  return <DashboardPanel id="sdash-assigned" title="Assigned work" icon={ClipboardList} route={routes.assigned}>
    <p className="sdash-note sdash-list-note">{isAmount(summary?.assigned)
      ? <><strong>{formatAmount(summary.assigned)}</strong> {summary.assigned === 1 ? 'ticket' : 'tickets'} assigned to <bdi>{textOr(agentName, 'unknown agent')}</bdi></>
      : 'Assigned ticket count unavailable'}</p>
    <TicketList tickets={assignedTickets} empty="No assigned tickets in this snapshot." />
  </DashboardPanel>;
}

function TrendPanel() {
  return <DashboardPanel id="sdash-analytics" title="Resolution trend" icon={Activity} route={routes.analytics}>
    <p className="sdash-note">{reportPeriod}</p>
    <ResolutionTrend dashboard />
  </DashboardPanel>;
}

export function SupportDashboard({ permissions, state = 'ready' }) {
  const showSla = canAccess(routes.sla, permissions);
  const showQueues = canAccess(routes.queues, permissions);
  const showAssigned = canAccess(routes.assigned, permissions);
  const showAnalytics = canAccess(routes.analytics, permissions);
  const showKnowledge = canAccess(routes.knowledge, permissions);
  const hasWidgets = showSla || showQueues || showAssigned || showAnalytics;

  return <SupportPage title={workspace.label} context={hasWidgets ? undefined : null}
    className="sdash" state={state} empty="No support activity to show for this period.">
    {(showSla || showQueues) && <div className="sdash-grid">
      {showSla && <SlaPanel />}
      {showQueues && <QueuePanel />}
    </div>}
    {(showAssigned || showAnalytics) && <div className="sdash-grid">
      {showAssigned && <AssignedPanel />}
      {showAnalytics && <TrendPanel />}
    </div>}
    {showKnowledge && <DashboardPanel id="sdash-knowledge" title="Support resources" icon={BookOpen} route={routes.knowledge} />}
    {!hasWidgets && !showKnowledge && <PreviewFeedback title="No support tools have been assigned to your account.">
      Contact your administrator if you need access.
    </PreviewFeedback>}
    {canAccess(routes.employee, permissions) && <footer>
      <a className="nx-preview-link" href={routes.employee.route}>
        My employee dashboard<ArrowRight size={15} aria-hidden="true" />
      </a>
    </footer>}
  </SupportPage>;
}
