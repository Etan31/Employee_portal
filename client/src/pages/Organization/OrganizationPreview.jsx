import { useId, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, Building2, ChevronRight, CircleAlert, ContactRound, ListTree, Network } from 'lucide-react';
import { LabeledRows, PreviewDialog, PreviewFeedback, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import { ROUTES } from '../../data/nav.js';
import { sampleOrganization } from '../../data/sampleOrganization.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';
import { useReportingScope } from './useReportingScope.js';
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

function ReportingNode({ node, showReporting, onDetail, onReports }) {
  const { person, reports } = node;
  const reportCount = reports?.length ?? 0;
  const reportsLabel = reportCount === 1 ? '1 direct report' : `${reportCount} direct reports`;

  return <li className="org-preview-person">
    <div className="org-preview-identity">
      <span className="org-preview-avatar" aria-hidden="true">{person.initials}</span>
      <div><p className="org-preview-name">{person.name}</p><p className="org-preview-title">{person.title ?? 'Title unavailable'}</p></div>
    </div>
    {(showReporting || node.missingManager) && <p className="org-preview-reporting">
      {node.missingManager ? <PreviewStatus tone="warning">{reportingLabel(node)}</PreviewStatus> : reportingLabel(node)}
    </p>}
    {(reportCount > 0 || onDetail) && <div className="org-preview-node-actions" data-has-reports={reportCount > 0}>
      {reportCount > 0 && <button type="button" className="org-preview-disclosure"
        aria-label={`View ${reportsLabel} for ${person.name}`} onClick={() => onReports(node)}>
        {reportsLabel}<ChevronRight size={17} aria-hidden="true" />
      </button>}
      {onDetail && <button type="button" className="org-preview-contact" aria-label={`View work details for ${person.name}`}
        aria-haspopup="dialog" title="Work details" onClick={() => onDetail(node)}>
        <ContactRound size={17} aria-hidden="true" /><span>Work details</span>
      </button>}
    </div>}
  </li>;
}

function peopleLabel(count) {
  if (count == null) return 'Headcount unavailable';
  return count === 1 ? '1 person' : `${count} people`;
}

function ReportingMembers({ members, label, className = 'org-preview-members', showReporting, onReports, onDetail }) {
  return <ul role="list" aria-label={label} className={className}>
    {members.map(node => <ReportingNode key={node.person.id} node={node} showReporting={showReporting}
      onReports={onReports} onDetail={onDetail} />)}
  </ul>;
}

function ReportingChart({ branch, manager, members, label, onReports, onDetail }) {
  const connected = members.filter(node => !node.missingManager);
  const unassigned = members.filter(node => node.missingManager);
  const person = manager?.person;
  const connections = connected.length === 1 ? 'single' : connected.length > 1 ? 'multiple' : undefined;

  return <div className="org-preview-chart">
    <ul role="list" aria-label="Reporting hierarchy" className="org-preview-chart-tree">
      <li data-connections={connections}>
        <div className="org-preview-chart-origin">
          <span className="org-preview-avatar" aria-hidden="true">{person ? person.initials : <Building2 size={17} />}</span>
          <div>
            <p className="org-preview-name">{person?.name ?? branch.department.name}</p>
            <p className="org-preview-title">{person ? person.title ?? 'Title unavailable' : peopleLabel(branch.headcount)}</p>
          </div>
        </div>
        {connections && <ReportingMembers members={connected} label={label} className="org-preview-chart-children"
          showReporting={!manager} onReports={onReports} onDetail={onDetail} />}
      </li>
    </ul>
    {unassigned.length > 0 && <section className="org-preview-chart-unassigned">
      <h4>Unassigned reporting</h4>
      <ReportingMembers members={unassigned} label="People without an assigned manager" onReports={onReports} onDetail={onDetail} />
    </section>}
  </div>;
}

function ReportingExplorer({ branches, onDetail }) {
  const panelId = useId();
  const headingId = useId();
  const [viewOverride, setView] = useState(null);
  const responsiveView = useSyncExternalStore(subscribeToPhone, defaultView);
  const view = viewOverride ?? responsiveView;
  const { branch, manager, parent, headingRef, viewportRef, selectDepartment, openReports, goBack, goToDepartment } = useReportingScope(branches);
  useLayoutEffect(() => {
    if (viewportRef.current) viewportRef.current.scrollTop = 0;
  }, [view, viewportRef]);
  if (!branch) return <OrganizationFeedback state="empty" />;

  const members = (manager ? manager.reports : branch.roots) ?? [];
  const departmentName = branch.department.name;
  const managerName = manager?.person.name;
  const title = managerName ? `Direct reports for ${managerName}` : departmentName;
  const listLabel = manager ? title : `Reporting roles in ${departmentName}`;
  const context = manager ? `${departmentName} · ${peopleLabel(members.length)}` : peopleLabel(branch.headcount);

  return <>
    <div className="org-preview-toolbar">
      <div className="org-preview-picker">
        <label htmlFor={`${panelId}-department`}>Department</label>
        <select id={`${panelId}-department`} value={branch.department.id} onChange={event => selectDepartment(event.target.value)}>
          {branches.map(({ department, headcount }) => <option value={department.id} key={department.id}>
            {department.name} · {peopleLabel(headcount)}
          </option>)}
        </select>
      </div>
      <OrganizationTabs id={panelId} selected={view} onSelect={setView} />
    </div>
    <div id={panelId} className="org-preview-scope" data-layout={view} role="tabpanel" aria-labelledby={`${panelId}-${view}`}>
      <header className="org-preview-scope-heading">
        {manager && <div className="org-preview-path" role="group" aria-label="Reporting path">
          <button type="button" onClick={goBack}>
            <ArrowLeft size={16} aria-hidden="true" />Back to {parent?.person.name ?? departmentName}
          </button>
          {parent && <button type="button" onClick={goToDepartment}>Department overview</button>}
        </div>}
        <h3 id={headingId} ref={headingRef} tabIndex={-1}>{title}</h3>
        <p className="org-preview-scope-context">{context}</p>
        {!manager && branch.notice && <p className="org-preview-notice"><CircleAlert size={17} aria-hidden="true" />{branch.notice}</p>}
      </header>
      {members.length > 0 ? <div ref={viewportRef} className="org-preview-viewport" role="region" aria-labelledby={headingId} tabIndex={0}>
        {view === 'chart' ? <ReportingChart branch={branch} manager={manager} members={members}
          label={listLabel} onReports={openReports} onDetail={onDetail} />
          : <ReportingMembers members={members} label={listLabel} showReporting={!manager}
            className={manager ? 'org-preview-members org-preview-members--indented' : 'org-preview-members'}
            onReports={openReports} onDetail={onDetail} />}
      </div> : <PreviewFeedback title="No people to show">No reporting information is available for this department.</PreviewFeedback>}
    </div>
  </>;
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
export function OrganizationPreview({ canViewDetails = false, state = 'populated', organization = sampleOrganization }) {
  const [selectedNode, setSelectedNode] = useState(null);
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
          {organization.summary.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <ReportingExplorer branches={organization.branches} onDetail={canViewDetails ? setSelectedNode : undefined} />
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
