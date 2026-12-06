// Shared, presentational UI primitives for the F0/F1 redesign.
// No data fetching, no backend calls, no animation. Styling lives in global CSS.

import { useState } from 'react';

// Visible marker for pages that still render sample content. `mode` is the
// page's inventory data mode (WIRE / VERIFY / PARTIAL / PLANNED); `note` says
// exactly which content is sample and what is not persisted.
export function DemoBanner({ mode = 'PLANNED', note = 'Sample content shown here is not saved.' }) {
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('nx:demoBannerDismissed') === '1',
  );
  if (dismissed) return null;
  return (
    <div className="nx-demo-banner" role="status">
      <span><strong>Data mode: {mode}</strong> — sample data. {note}</span>
      <button
        type="button"
        className="nx-demo-banner__dismiss"
        onClick={() => {
          sessionStorage.setItem('nx:demoBannerDismissed', '1');
          setDismissed(true);
        }}
      >
        Dismiss
      </button>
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

export function DetailPanel({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <aside className="nx-detail-panel" aria-label={title}>
      <header className="nx-detail-panel__header">
        <h2 className="nx-detail-panel__title">{title}</h2>
        <button type="button" className="nx-detail-panel__close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </header>
      <div className="nx-detail-panel__body">{children}</div>
    </aside>
  );
}

export function FilterBar({ children }) {
  return <div className="nx-filter-bar">{children}</div>;
}

export function DataTable({ columns = [], rows = [], onRowClick }) {
  return (
    <div className="nx-data-table-wrap">
      <table className="nx-data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="nx-data-table__empty">
                No data
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={row.id || index} onClick={() => onRowClick && onRowClick(row)}>
                {columns.map((column) => (
                  <td key={column.key}>{column.render ? column.render(row[column.key], row) : row[column.key]}</td>
                ))}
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
  return (
    <div className="nx-confirm-dialog" role="dialog" aria-modal="true">
      <div className="nx-confirm-dialog__card">
        <h3 className="nx-confirm-dialog__title">{title}</h3>
        {description && <p className="nx-confirm-dialog__description">{description}</p>}
        <div className="nx-confirm-dialog__actions">
          <button type="button" className="nx-btn nx-btn--secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="nx-btn nx-btn--primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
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