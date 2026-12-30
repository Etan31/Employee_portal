// Historical controls retained for the modal and table regression fixture.

import { useId, useState } from 'react';
import { useModalDialog } from '../../client/src/hooks/useModalDialog.js';
import { X } from 'lucide-react';

export function DetailPanel({ open, title, subtitle, onClose, children }) {
  const ref = useModalDialog(open);
  const titleId = useId();
  if (!open) return null;
  return (
    <dialog ref={ref} className="nx-detail-panel" aria-labelledby={titleId} onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}>
      <header className="nx-detail-panel__header">
        <div className="nx-detail-panel__heading"><h2 id={titleId} className="nx-detail-panel__title">{title}</h2>{subtitle && <p className="nx-detail-panel__subtitle">{subtitle}</p>}</div>
        <button type="button" className="nx-detail-panel__close" onClick={onClose} aria-label="Close">
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div className="nx-detail-panel__body">{children}</div>
    </dialog>
  );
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

export function ConfirmDialog({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  if (!open) return null;
  return <Confirmation title={title} description={description} confirmLabel={confirmLabel} onConfirm={onConfirm} onCancel={onCancel} />;
}

function Confirmation({ title, description, confirmLabel, onConfirm, onCancel }) {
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
