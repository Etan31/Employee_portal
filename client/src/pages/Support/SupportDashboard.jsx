import { Activity, ArrowRight, BookOpen, ClipboardList, Inbox, Timer } from 'lucide-react';
import { PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { ROUTES, WORKSPACES } from '../../data/nav.js';
import { agentName, assignedTickets, flaggedTickets, queues, reportPeriod, summary } from '../../data/sampleSupport.js';
import { canAccess } from '../../utils/access.js';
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
  return <dl className="sdash-metrics" aria-label={label}>
    {items.map(({ key, label, tone }) => <div key={key} data-tone={tone}>
      <dt>{label}</dt>
      <dd>{summary[key] ?? 'Unavailable'}</dd>
    </div>)}
  </dl>;
}

function TicketList({ tickets, showSla = false, empty }) {
  return tickets.length ? <ul className="sdash-tickets">
    {tickets.map(ticket => <li key={ticket.id}>
      <RecordLink className="sdash-ticket-copy" route={showSla ? routes.sla : routes.assigned} itemId={ticket.id}>
        <strong>{ticket.subject}</strong>
        <span>{ticket.id} · {ticket.queue ?? 'Queue unavailable'}</span>
        {showSla && <span>{ticket.deadline ? `Due ${ticket.deadline}` : 'Deadline unavailable'}</span>}
      </RecordLink>
      {showSla ? <SlaStatus ticket={ticket} /> : <PreviewStatus>{ticket.status ?? 'Status unavailable'}</PreviewStatus>}
    </li>)}
  </ul> : <PreviewFeedback title={empty} />;
}

function SlaPanel() {
  return <DashboardPanel id="sdash-sla" title="SLA risk" icon={Timer} route={routes.sla}>
    <Metrics items={slaVolume} label="SLA classifications across queues" />
    <p className="sdash-note sdash-list-note"><strong>{summary.flagged ?? 'Unavailable'}</strong> flagged tickets</p>
    <TicketList tickets={flaggedTickets} showSla empty="No flagged tickets in this snapshot." />
  </DashboardPanel>;
}

function QueuePanel() {
  return <DashboardPanel id="sdash-queues" title="Queue volume" icon={Inbox} route={routes.queues}>
    <Metrics items={ticketVolume} label="Ticket volume across queues" />
    {queues.length ? <>
      <h3 className="sdash-list-note">Assignments by queue</h3>
      <dl className="sdash-queues">
        {queues.map(({ name, open, assigned, unassigned }) => <div key={name}>
          <dt>{name}</dt>
          <dd>{open == null ? 'Unavailable' : <><strong>{open}</strong> open</>}</dd>
          <dd className="sdash-split">
            {assigned != null && unassigned != null && <span className="sdash-bar" aria-hidden="true">
              <span style={{ flexGrow: assigned }} /><span style={{ flexGrow: unassigned }} />
            </span>}
            <span className="sdash-key">{assigned ?? 'Unavailable'} assigned</span>
            <span className="sdash-key">{unassigned ?? 'Unavailable'} unassigned</span>
          </dd>
        </div>)}
      </dl>
    </> : <PreviewFeedback title="No queue counts in this snapshot." />}
  </DashboardPanel>;
}

function AssignedPanel() {
  return <DashboardPanel id="sdash-assigned" title="Assigned work" icon={ClipboardList} route={routes.assigned}>
    <p className="sdash-note sdash-list-note"><strong>{summary.assigned ?? 'Unavailable'}</strong> tickets assigned to {agentName}</p>
    <TicketList tickets={assignedTickets} empty="No assigned tickets in this snapshot." />
  </DashboardPanel>;
}

function TrendPanel() {
  return <DashboardPanel id="sdash-analytics" title="Resolution trend" icon={Activity} route={routes.analytics}>
    <p className="sdash-note">{reportPeriod}</p>
    <ResolutionTrend />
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
    {!hasWidgets && !showKnowledge && <PreviewFeedback title="No support tools have been assigned to your account." />}
    {canAccess(routes.employee, permissions) && <footer>
      <a className="nx-preview-link" href={routes.employee.route}>
        My employee dashboard<ArrowRight size={15} aria-hidden="true" />
      </a>
    </footer>}
  </SupportPage>;
}
