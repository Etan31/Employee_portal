import { useId, useState, useSyncExternalStore } from 'react';
import { Building2, ChevronDown, ChevronRight, CircleAlert, ContactRound, ListTree, Network } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { sampleOrganization } from '../../data/sampleOrganization.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import './OrganizationPreview.css';

const directoryRoute = ROUTES.find(({ id }) => id === 'employees');
const viewTabs = [
  { id: 'chart', label: 'Org chart', icon: Network },
  { id: 'list', label: 'Reporting list', icon: ListTree },
];
const phoneQuery = '(max-width: 560px)';

function subscribeToPhone(onChange) {
  const media = window.matchMedia(phoneQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function defaultView() {
  return window.matchMedia(phoneQuery).matches ? 'list' : 'chart';
}

function OrganizationTabs({ id, selected, onSelect }) {
  function handleKey(event, index) {
    const next = {
      ArrowRight: (index + 1) % viewTabs.length,
      ArrowLeft: (index + viewTabs.length - 1) % viewTabs.length,
      Home: 0,
      End: viewTabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(viewTabs[next].id);
    event.currentTarget.parentElement.children[next].focus();
  }

  return <div className="org-preview-tabs" role="tablist" aria-label="Organization layout">
    {viewTabs.map(({ id: view, label, icon: Icon }, index) => <button
      key={view} id={`${id}-${view}`} type="button" role="tab" aria-controls={id}
      aria-selected={view === selected} tabIndex={view === selected ? 0 : -1}
      onClick={() => onSelect(view)} onKeyDown={event => handleKey(event, index)}
    ><Icon size={16} aria-hidden="true" />{label}</button>)}
  </div>;
}

function reportingLabel({ person, missingManager }) {
  if (missingManager) return 'Manager not assigned';
  return person.managerName ? `Reports to ${person.managerName}` : 'Top-level role';
}

function ReportingNode({ node, onDetail }) {
  const { person, reports } = node;
  const [expanded, setExpanded] = useState(true);
  const reportsId = useId();
  const hasReports = Boolean(reports?.length);
  const Chevron = expanded ? ChevronDown : ChevronRight;

  return <li className="org-preview-node">
    <div className="org-preview-person">
      <div className="org-preview-identity">
        <span className="org-preview-avatar" aria-hidden="true">{person.initials}</span>
        <div><p className="org-preview-name">{person.name}</p><p className="org-preview-title">{person.title ?? 'Title unavailable'}</p></div>
      </div>
      <p className="org-preview-reporting">
        {node.missingManager ? <PreviewStatus tone="warning">{reportingLabel(node)}</PreviewStatus> : reportingLabel(node)}
      </p>
      {(hasReports || onDetail) && <div className="org-preview-node-actions">
        {hasReports && <button type="button" className="org-preview-disclosure" aria-expanded={expanded} aria-controls={reportsId}
          aria-label={`Direct reports for ${person.name}`} onClick={() => setExpanded(open => !open)}>
          <Chevron size={17} aria-hidden="true" />Direct reports
        </button>}
        {onDetail && <button type="button" className="org-preview-contact" aria-label={`View work details for ${person.name}`}
          aria-haspopup="dialog" onClick={() => onDetail(node)}>
          <ContactRound size={17} aria-hidden="true" /><span>Work details</span>
        </button>}
      </div>}
    </div>
    {hasReports && <ul id={reportsId} role="list" aria-label={`Direct reports for ${person.name}`} className="org-preview-reports" hidden={!expanded}>
      {reports.map(report => <ReportingNode key={report.person.id} node={report} onDetail={onDetail} />)}
    </ul>}
  </li>;
}

function ReportingBranches({ onDetail }) {
  return <div className="org-preview-branches">
    {sampleOrganization.branches.map(({ department, roots }) => <section className="org-preview-branch"
      key={department.id} aria-labelledby={`org-preview-department-${department.id}`}>
      <h3 id={`org-preview-department-${department.id}`}><Building2 size={17} aria-hidden="true" />{department.name}</h3>
      <ul className="org-preview-roots" role="list">
        {roots.map(node => <ReportingNode key={node.person.id} node={node} onDetail={onDetail} />)}
      </ul>
    </section>)}
  </div>;
}

function WorkDetail({ node, onClose }) {
  const { person } = node;
  return <PreviewDialog title={person.name} onClose={onClose} variant="drawer"
    className="nx-preview-dialog nx-preview-dialog--drawer org-preview-detail">
    <span className="org-preview-sample">Sample data</span>
    <p className="org-preview-detail-title">{person.title ?? 'Title unavailable'}</p>
    <h3>Work details</h3>
    <LabeledRows rows={[
      ['Department', person.department],
      ['Team', person.team],
      ['Reporting line', reportingLabel(node)],
      ['Work email', person.email],
      ['Slack username', person.slackUsername],
      ['Work location', person.location],
    ]} />
  </PreviewDialog>;
}

const feedback = {
  empty: ['No reporting lines to show', 'Departments and reporting relationships would appear here.'],
  skeleton: ['Loading organization structure', 'Reporting relationships would appear here.'],
  error: ['Organization could not be displayed', 'Reporting relationships are unavailable in this example.'],
  unavailable: ['Organization structure unavailable', 'No reporting information is available in this example.'],
};

function OrganizationFeedback({ state }) {
  const [title, description] = feedback[state];
  return <div className="org-preview-feedback">
    <PreviewFeedback kind={state} title={title}>{description}</PreviewFeedback>
    {state === 'skeleton' && <div className="org-preview-skeleton" aria-hidden="true"><span /><span /><span /></div>}
  </div>;
}

// Exceptional states render in isolation during review. The route renders populated content.
export function OrganizationPreview({ canViewDetails = false, state = 'populated' }) {
  const panelId = useId();
  const [viewOverride, setView] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const responsiveView = useSyncExternalStore(subscribeToPhone, defaultView);
  const view = viewOverride ?? responsiveView;
  const populated = state === 'populated';

  return <div className="org-preview-page">
    <header className="org-preview-page-heading">
      <h1>Organization</h1>
      <p>Explore teams and see who reports to whom.</p>
    </header>
    <section className="org-preview-structure" aria-labelledby="org-preview-heading">
      <div className="org-preview-structure-heading">
        <SectionHeading id="org-preview-heading" icon={Network} title="Reporting structure" />
        <span className="org-preview-sample">Sample data</span>
      </div>
      {populated ? <>
        <dl className="org-preview-summary" aria-label="Organization summary">
          {sampleOrganization.summary.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <div className="org-preview-toolbar">
          <OrganizationTabs id={panelId} selected={view} onSelect={setView} />
          <p className="org-preview-notice"><CircleAlert size={17} aria-hidden="true" />
            <span>Elliot Reed appears separately because a manager is not assigned.</span>
          </p>
        </div>
        <div id={panelId} className="org-preview-viewport" data-layout={view} role="tabpanel"
          aria-labelledby={`${panelId}-${view}`} tabIndex={0}>
          <ReportingBranches onDetail={canViewDetails ? setSelectedNode : undefined} />
        </div>
      </> : <OrganizationFeedback state={state} />}
    </section>
    {populated && canViewDetails && selectedNode && <WorkDetail node={selectedNode} onClose={() => setSelectedNode(null)} />}
  </div>;
}

export default function Organization() {
  const { permissions } = useAuth();
  const canViewDetails = canAccess(directoryRoute, permissions);
  return <OrganizationPreview key={String(canViewDetails)} canViewDetails={canViewDetails} />;
}
