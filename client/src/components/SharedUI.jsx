// Shared UI primitives; styles are loaded with the application shell.

import { useId, useState } from 'react';
import { useAuth } from '../hooks/auth.hooks.jsx';
import { useModalDialog } from '../hooks/useModalDialog.js';
import { Icon } from './Icon/Icon.jsx';

// Inventory mode props are historical; the active auth mode determines this label.
export function DemoBanner({ note = 'Sample content shown here is not saved.' }) {
  const { demoRole } = useAuth();
  return (
    <div className="nx-demo-banner">
      <span>{demoRole ? <><strong>Fictional demo content.</strong> Shared demo changes stay in this tab session. Some page controls are still in progress.</>
        : <><strong>Sample content in live mode.</strong> {note}</>}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <header className="nx-page-header">
      <div>
        <h1 className="nx-page-header__title">{title}</h1>
        {subtitle && <p className="nx-page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="nx-page-header__actions">{actions}</div>}
    </header>
  );
}

export function MetricCard({ label, value, unit, delta }) {
  return (
    <div className="nx-metric-card">
      <span className="nx-metric-card__label">{label}</span>
      <span className="nx-metric-card__value">
        {value}
        {unit && <span className="nx-metric-card__unit">{unit}</span>}
      </span>
      {delta && <span className="nx-metric-card__delta">{delta}</span>}
    </div>
  );
}

export function StatusBadge({ status, children }) {
  return (
    <span className={`nx-status-badge nx-status-badge--${status || 'neutral'}`}>
      {children || status}
    </span>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="nx-empty-state">
      <h3 className="nx-empty-state__title">{title}</h3>
      {description && <p className="nx-empty-state__description">{description}</p>}
      {action}
    </div>
  );
}

export function DetailPanel({ open, title, subtitle, onClose, children }) {
  const { demoRole } = useAuth();
  const ref = useModalDialog(open);
  const titleId = useId();
  if (!open) return null;
  return (
    <dialog ref={ref} className="nx-detail-panel" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}>
      <header className="nx-detail-panel__header">
        <div className="nx-detail-panel__heading"><h2 id={titleId} className="nx-detail-panel__title">{title}</h2>{subtitle && <p className="nx-detail-panel__subtitle">{subtitle}</p>}</div>
        <button type="button" className="nx-detail-panel__close" onClick={onClose} aria-label="Close">
          <Icon name="x" size={20} />
        </button>
      </header>
      <div className="nx-detail-panel__body">{demoRole && <p className="nx-detail-panel__mode">Demo mode · Fictional records</p>}{children}</div>
    </dialog>
  );
}

export function FilterBar({ children }) {
  return <div className="nx-filter-bar">{children}</div>;
}

export function DataTable({ columns = [], rows = [], onRowClick, caption = 'Records', loading = false, error, onRetry, emptyMessage = 'No records to show.' }) {
  if (loading) return <p className="nx-table-feedback" role="status">Loading {caption.toLowerCase()}…</p>;
  if (error) return <div className="nx-table-feedback" role="alert"><p>{error}</p>{onRetry && <button type="button" className="nx-btn nx-btn--secondary" onClick={onRetry}>Try again</button>}</div>;
  return (
    <div className="nx-data-table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="nx-data-table">
        <caption className="nx-sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">{column.label}</th>
            ))}
            {onRowClick && <th scope="col"><span className="nx-sr-only">Details</span></th>}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={Math.max(1, columns.length + Number(Boolean(onRowClick)))} className="nx-data-table__empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={row.id ?? row.key ?? index} onClick={event => {
                if (!event.target.closest('button, a, input, select, textarea, [role="button"]')) onRowClick?.(row);
              }}>
                {columns.map((column) => (
                  <td key={column.key}>{column.render ? column.render(row[column.key], row) : row[column.key]}</td>
                ))}
                {onRowClick && <td><button type="button" className="nx-table-details" onClick={() => onRowClick(row)} aria-label={`View details for ${row.name || row.subject || row.title || row.id || `row ${index + 1}`}`}>View details</button></td>}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function FormField({ label, hint, children }) {
  return (
    <label className="nx-form-field">
      <span className="nx-form-field__label">{label}</span>
      {children}
      {hint && <span className="nx-form-field__hint">{hint}</span>}
    </label>
  );
}

export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  if (!open) return null;
  return <Confirmation title={title} description={description} confirmLabel={confirmLabel} onConfirm={onConfirm} onCancel={onCancel} />;
}

function Confirmation({ title, description, confirmLabel, onConfirm, onCancel }) {
  const { demoRole } = useAuth();
  const ref = useModalDialog(true);
  const titleId = useId();
  const descriptionId = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const confirm = async () => {
    if (pending) return;
    setPending(true);
    setError('');
    try { await onConfirm(); }
    catch (failure) { setError(failure.message || 'The action failed. Please try again.'); }
    finally { setPending(false); }
  };
  return (
    <dialog ref={ref} className="nx-confirm-dialog" aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} aria-busy={pending} onCancel={event => { event.preventDefault(); event.stopPropagation(); if (!pending) onCancel(); }}>
      <div className="nx-confirm-dialog__card">
        <h2 id={titleId} className="nx-confirm-dialog__title">{title}</h2>
        {demoRole && <p className="nx-demo-banner">Demo mode · Fictional records</p>}
        {description && <p id={descriptionId} className="nx-confirm-dialog__description">{description}</p>}
        {error && <p role="alert">{error}</p>}
        <div className="nx-confirm-dialog__actions">
          <button type="button" className="nx-btn nx-btn--secondary" disabled={pending} onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="nx-btn nx-btn--primary" disabled={pending} onClick={confirm}>
            {pending ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function WorkspaceSwitcher({ workspaces = [], value, onChange }) {
  if (workspaces.length === 0) return null;
  return (
    <select
      className="nx-workspace-switcher"
      value={value}
      onChange={(event) => onChange && onChange(event.target.value)}
      aria-label="Workspace"
    >
      {workspaces.map((workspace) => (
        <option key={workspace.id} value={workspace.id}>
          {workspace.label}
        </option>
      ))}
    </select>
  );
}

export function RoleSwitcher({ roles = [], value, onChange }) {
  return (
    <select
      className="nx-role-switcher"
      value={value || ''}
      onChange={(event) => onChange && onChange(event.target.value || null)}
      aria-label="Demo role"
    >
      <option value="">Live auth</option>
      {roles.map((role) => (
        <option key={role.key} value={role.key}>
          {role.label}
        </option>
      ))}
    </select>
  );
}
