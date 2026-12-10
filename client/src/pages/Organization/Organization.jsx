import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import OrgChartView from "../../components/OrgChartView/OrgChartView";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { demoSessionRevision, subscribeDemoSession } from "../../data/demoStore.js";
import { getOrgStats } from "../../utils/orgData.js";
import { getDirectory } from '../../api/staff.api.js';
import { staffTree } from '../../utils/staff-tree.js';
import "./Organization.css";

function SearchIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={11} cy={11} r={8} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x={6} y={14} width={12} height={8} />
    </svg>
  );
}

export default function Organization() {
  const [search, setSearch] = useState("");
  const [view, setView] = useState("org");
  const { demoRole } = useAuth();
  const revision = useSyncExternalStore(subscribeDemoSession, demoSessionRevision, demoSessionRevision);
  const directoryRevision = demoRole ? revision : 0;
  const [result, setResult] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    let active = true;
    getDirectory().then(data => { if (active) setResult({ data, loading: false, error: null }); })
      .catch(error => { if (active) setResult({ data: null, loading: false, error }); });
    return () => { active = false; };
  }, [demoRole, directoryRevision]);
  const { data, loading, error } = result;
  const tree = useMemo(() => staffTree(data || []), [data]);

  const stats = useMemo(() => {
    if (!data) return null;
    return getOrgStats(tree);
  }, [data, tree]);

  return (
    <div className="organization-page">
      <header className="org-header">
        <div className="org-header-left">
          <h1 className="org-title">Organization</h1>
          <p className="org-sub">Find people and explore how teams work together.</p>
        </div>
        <div className="org-header-actions">
          <button className="org-export-btn" onClick={() => window.print()}>
            <PrintIcon />
            Print organization
          </button>
        </div>
      </header>

      {stats && (
        <dl className="org-stats" aria-label="Organization summary">
          <div><dt>People</dt><dd>{stats.total}</dd></div>
          <div><dt>Departments</dt><dd>{stats.units}</dd></div>
          <div><dt>Reporting levels</dt><dd>{stats.reportingLevels}</dd></div>
          <div><dt>Individual contributors</dt><dd>{stats.individualContributors}</dd></div>
        </dl>
      )}

      <div className="org-chart-card">
        <div className="org-section-heading">
          <div><h2>Explore the organization</h2><p>Search for a colleague or browse reporting lines.</p></div>
          {stats && <span className="org-count">{stats.total} {stats.total === 1 ? 'person' : 'people'}</span>}
        </div>
        <div className="org-toolbar">
          <div className="org-search-wrap">
            <SearchIcon />
            <input
              type="text"
              aria-label="Search organization"
              placeholder="Search name, role, department, or work email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="org-search-input"
            />
          </div>
          {search && (
            <button className="org-clear-btn" onClick={() => setSearch("")}>Clear</button>
          )}
          {!loading && !error && !!data?.length && (
            <div className="org-controls"><div className="view-group" role="group" aria-label="Organization view">
              {[{ id: 'org', label: 'Org chart' }, { id: 'tree', label: 'Tree' }, { id: 'list', label: 'List' }].map(item => (
                <button type="button" key={item.id} className={view === item.id ? 'active' : ''} aria-pressed={view === item.id} onClick={() => setView(item.id)}>{item.label}</button>
              ))}
            </div></div>
          )}
        </div>
        <div className="org-chart-body">
          {loading ? <p role="status">Loading organization…</p> : error ? <p role="alert">Organization could not be loaded. Refresh to retry.</p> : !data?.length ? <p>No active staff records yet.</p> : <OrgChartView searchQuery={search} nodes={tree} demoMode={!!demoRole} view={view} />}
        </div>
      </div>
    </div>
  );
}
