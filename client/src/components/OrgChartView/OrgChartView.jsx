import { useMemo, useState } from 'react';
import { flattenOrgTree } from '../../utils/orgData.js';
import './OrgChartView.css';

function matches(node, query) {
  const profile = node.data?.profile || {};
  return [node.label, profile.name, profile.position, profile.email, profile.unit]
    .some(value => (value || '').toLowerCase().includes(query));
}

function filterTree(nodes, query) {
  if (!query) return nodes;
  return nodes.flatMap(node => {
    const children = filterTree(node.children || [], query);
    return matches(node, query) || children.length ? [{ ...node, children }] : [];
  });
}

function NodeCard({ node, highlighted }) {
  const profile = node.data?.profile || {};
  const initials = (profile.name || node.label || '').split(' ').map(part => part[0]).slice(0, 2).join('');
  const emailParts = (profile.email || '').split('@');
  return <div className={`node-card${highlighted ? ' node-card--match' : ''}`}>
    <div className="node-top">
      <div className="avatar" aria-hidden="true"><div className="avatar-placeholder">{initials}</div></div>
      <div className="node-info">
        <div className="node-name">{profile.name || node.label}</div>
        <div className="node-position">{profile.position || '—'}</div>
        {profile.unit && <div className="node-unit">{profile.unit}</div>}
        <div className="node-email">{emailParts.length === 2 ? <>{emailParts[0]}@<wbr />{emailParts[1]}</> : profile.email || ''}</div>
        {node.reportingIssue && <div className="org-reporting-issue">{node.reportingIssue}</div>}
      </div>
    </div>
  </div>;
}

function OrgNode({ node, query }) {
  return <div className="org-node-wrap">
    <NodeCard node={node} highlighted={!!query && matches(node, query)} />
    {!!node.children?.length && <div className="org-children">
      {node.children.map(child => <OrgNode key={child.key} node={child} query={query} />)}
    </div>}
  </div>;
}

function TreeNode({ node, searching }) {
  const [open, setOpen] = useState(true);
  const hasChildren = !!node.children?.length;
  const expanded = searching || open;
  const profile = node.data?.profile || {};
  return <li className="tree-node">
    <div className="tree-row">
      {hasChildren && !searching ? <button type="button" className="tree-toggle" aria-expanded={expanded}
        aria-label={`${expanded ? 'Collapse' : 'Expand'} reports for ${node.label}`} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button> : <span className="tree-toggle" aria-hidden="true" />}
      <span className={`tree-label${searching && matches(node, searching) ? ' tree-label--match' : ''}`}>{node.label}</span>
      {profile.position && <span className="tree-meta">{profile.position}</span>}
      {node.reportingIssue && <span className="org-reporting-issue">{node.reportingIssue}</span>}
    </div>
    {hasChildren && expanded && <ul className="tree-children">
      {node.children.map(child => <TreeNode key={child.key} node={child} searching={searching} />)}
    </ul>}
  </li>;
}

function ListView({ nodes, demoMode }) {
  const rows = flattenOrgTree(nodes);
  return <div className="list-view simple-card"><table className="list-table">
    <thead><tr><th scope="col">Name</th><th scope="col">Position</th><th scope="col">Department</th><th scope="col">Work email</th></tr></thead>
    <tbody>{rows.map(row => <tr key={row.key}><td>{row.name}</td><td>{row.position || '—'}</td>
      <td>{row.unit || '—'}</td><td>{row.email && !demoMode ? <a href={`mailto:${row.email}`}>{row.email}</a> : row.email || '—'}</td></tr>)}</tbody>
  </table></div>;
}

export default function OrgChartView({ searchQuery = '', nodes = [], demoMode = false, view = 'org' }) {
  const query = searchQuery.toLowerCase().trim();
  const filtered = useMemo(() => filterTree(nodes, query), [nodes, query]);
  const all = useMemo(() => flattenOrgTree(nodes), [nodes]);
  const matchingIds = new Set(all.filter(row => [row.name, row.position, row.email, row.unit].some(value => (value || '').toLowerCase().includes(query))).map(row => row.key));
  const listNodes = query ? all.filter(row => matchingIds.has(row.key)).map(row => ({ key: row.key, label: row.name, data: { profile: row }, children: [] })) : nodes;
  const hasIssues = (items) => items.some(node => node.reportingIssue || hasIssues(node.children || []));
  return <div className="org-wrapper">
    {hasIssues(nodes) && <p className="org-issue-notice" role="status">Some reporting lines are unavailable or circular. Affected people appear at the top level.</p>}
    {query && <p className="org-search-result" role="status">{matchingIds.size} {matchingIds.size === 1 ? 'person matches' : 'people match'} your search.{view !== 'list' && matchingIds.size > 0 ? ' Matching people are highlighted; reporting lines are shown for context.' : ''}</p>}
    <div className="view-area">
      {query && !matchingIds.size ? <p>No people found. Try another name, role, department, or work email.</p> : <>
        {view === 'list' && <ListView nodes={listNodes} demoMode={demoMode} />}
        {view === 'tree' && <ul className="tree-view simple-card">{filtered.map(node => <TreeNode key={node.key} node={node} searching={query} />)}</ul>}
        {view === 'org' && <div className="org-view simple-card" tabIndex={0} aria-label="Organization chart, scroll horizontally to explore"><div className="org-chart">{filtered.map(node => <OrgNode key={node.key} node={node} query={query} />)}</div></div>}
      </>}
    </div>
  </div>;
}
