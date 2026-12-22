import { useMemo, useState } from "react";
import { useAsyncData } from "../../hooks/useAsyncData.js";
import { getDirectory } from '../../api/staff.api.js';
import { Icon } from "../../components/Icon/Icon.jsx";
import { useModalDialog } from "../../hooks/useModalDialog.js";
import { useAuth } from "../../hooks/auth.hooks.jsx";
import { useAppData } from "../../hooks/appData.hooks.jsx";
import "./Employees.legacy.css";

// Avatar initials, e.g. "Nicole Anderson" -> "NA".
function initialsOf(name) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function EmployeeDialog({ person, demoMode, onClose }) {
  const ref = useModalDialog(true);
  return <dialog ref={ref} className="emp-dialog" aria-labelledby="emp-dialog-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="emp-dialog__top">
      <span className="emp-dialog__context">{demoMode ? 'Fictional employee' : 'Employee directory'}</span>
      <button type="button" className="emp-dialog__close" aria-label="Close" onClick={onClose}><Icon name="x" size={20} /></button>
    </div>
    <div className="emp-dialog__identity">
      <div className="emp-dialog__avatar" aria-hidden="true">{initialsOf(person.name)}</div>
      <div><h2 id="emp-dialog-title">{person.name}</h2><p>{person.position || 'Job title not set'}</p></div>
    </div>
    <section className="emp-dialog__section" aria-labelledby="emp-dialog-work-heading">
      <h3 id="emp-dialog-work-heading">Work details</h3>
      <dl className="emp-detail">
        <div><dt>Department</dt><dd>{person.unit || 'Not assigned'}</dd></div>
        <div><dt>Reporting to</dt><dd>{person.manager_name || 'Not assigned'}</dd></div>
        <div><dt>Work email</dt><dd>{person.email || 'Not provided'}</dd></div>
      </dl>
    </section>
    <footer className="emp-dialog__footer"><button type="button" className="emp-dialog__done" onClick={onClose}>Close</button></footer>
  </dialog>;
}

export function Employees({ teamOnly = false }) {
  const { demoRole } = useAuth();
  return demoRole ? <DemoDirectory teamOnly={teamOnly} /> : <LiveDirectory teamOnly={teamOnly} />;
}

function LiveDirectory({ teamOnly }) {
  const { data, loading, error } = useAsyncData(() => getDirectory(teamOnly));
  return <Directory teamOnly={teamOnly} people={data || []} loading={loading} error={error} />;
}

function DemoDirectory({ teamOnly }) {
  const { demo } = useAppData();
  let people = [];
  let error = null;
  try { people = demo.select('employees', { scope: teamOnly ? 'team' : 'directory' }); }
  catch (failure) { error = failure; }
  return <Directory teamOnly={teamOnly} people={people} error={error} demoMode />;
}

function Directory({ teamOnly, people, loading, error, demoMode = false }) {
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState("All");
  const [selectedId, setSelectedId] = useState(null);

  const units = useMemo(() => [...new Set(people.map((p) => p.unit))], [people]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people.filter(
      (p) =>
        (unit === "All" || p.unit === unit) &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          (p.position || '').toLowerCase().includes(q)),
    );
  }, [people, query, unit]);
  const selected = people.find(person => person.key === selectedId);

  if (loading) {
    return (
      <div className="nx-page-loading" role="status" aria-label="Loading employee directory">
        <div className="nx-page-loading__spinner" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="emp-page">
        <h1 className="nx-h1">{teamOnly ? 'My Team' : 'Employees'}</h1>
        <p className="emp-load-error" role="alert">The directory could not be loaded. {demoMode ? 'Reset the demo or choose another persona.' : 'Refresh to try again.'}</p>
      </div>
    );
  }

  return (
    <div className="emp-page">
      <header className="emp-header">
        <h1 className="nx-h1">{teamOnly ? 'My Team' : 'Employees'}</h1>
        {demoMode && <p className="nx-demo-banner">Demo mode · Fictional employee directory</p>}
        <p className="emp-subtitle">
          {people.length} people across {units.length} units
        </p>
      </header>

      <div className="emp-toolbar">
        <div className="emp-search">
          <Icon name="search" size={16} className="emp-search__icon" />
          <input
            type="search"
            className="emp-search__input"
            placeholder="Search by name or position"
            aria-label="Search employees by name or position"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="emp-units" role="group" aria-label="Filter by department">
          {["All", ...new Set([...units, ...(unit !== 'All' ? [unit] : [])])].map((u) => (
            <button
              key={u}
              type="button"
              className={`emp-unit-chip ${unit === u ? "emp-unit-chip--active" : ""}`}
              aria-pressed={unit === u}
              onClick={() => setUnit(u)}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <p className="emp-count" role="status">
        Showing {filtered.length} of {people.length} people
      </p>

      {filtered.length === 0 ? (
        <div className="emp-empty">
          <Icon name="users" size={36} className="emp-empty__icon" />
          <p className="emp-empty__text">{people.length ? 'No one matches your search or department filter.' : 'No employees are available in this directory.'}</p>
          <button
            type="button"
            className="emp-empty__reset"
            onClick={() => {
              setQuery("");
              setUnit("All");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="emp-grid">
          {filtered.map((person, i) => (
            <li
              key={person.key}
              className="emp-card"
              style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            >
              <div className="emp-card__avatar" aria-hidden="true">
                {initialsOf(person.name)}
              </div>
              <div className="emp-card__body">
                <div className="emp-card__name-row">
                  <h2 className="emp-card__name">{person.name}</h2>
                  {person.hasReports && (
                    <span className="nx-status-pill nx-status-pill--info">Lead</span>
                  )}
                </div>
                <p className="emp-card__position">{person.position}</p>
                <p className="emp-card__unit">{person.unit}</p>
                <p className="emp-card__unit">Manager: {person.manager_name || 'Not assigned'}</p>
                {person.email && !demoMode && (
                  <a className="emp-card__email" href={`mailto:${person.email}`}>
                    {person.email}
                  </a>
                )}
                {person.email && demoMode && <p className="emp-card__email">{person.email}</p>}
                <button type="button" className="emp-card__details" onClick={() => setSelectedId(person.key)} aria-label={`View details for ${person.name}`}>View details</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {selected && <EmployeeDialog person={selected} demoMode={demoMode} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
