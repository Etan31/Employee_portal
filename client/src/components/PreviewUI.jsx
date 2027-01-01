import { useId } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useModalDialog } from '../hooks/useModalDialog.js';
import './PreviewUI.css';

// Presentation-only primitives. Authorization belongs to the caller.
export function SectionHeading({ icon: Icon, title, id, route, linkLabel, className = 'nx-preview-heading', iconClassName = 'nx-preview-heading__icon', linkClassName = 'nx-preview-link' }) {
  return <header className={className}><h2 id={id}>{Icon && <span className={iconClassName}><Icon size={18} aria-hidden="true" /></span>}{title}</h2>
    {route && <a className={linkClassName} href={route.route}>{linkLabel}<ArrowRight size={15} aria-hidden="true" /></a>}</header>;
}

export function PreviewStatus({ children, tone = 'neutral', className = 'nx-preview-status' }) {
  return <span className={`${className} ${className}--${tone}`}>{children}</span>;
}

export function MetricRow({ label, value, unit }) {
  return <div className="nx-preview-metric"><dt>{label}</dt><dd>{value == null ? 'Unavailable' : <>{value}{unit && <> {unit}</>}</>}</dd></div>;
}

export function LabeledRows({ rows }) {
  return <dl className="nx-preview-labeled">{rows.map(([label, value], index) => <div key={`${label}-${index}`}><dt>{label}</dt><dd>{value ?? 'Unavailable'}</dd></div>)}</dl>;
}

export function PreviewTable({ caption, columns, rows, empty = 'No records to show.' }) {
  return <div className="nx-preview-table-wrap" role="region" aria-label={caption} tabIndex={0}><table className="nx-preview-table"><caption>{caption}</caption><thead><tr>{columns.map(column => <th scope="col" key={column.key}>{column.label}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, index) => <tr key={row.id ?? index}>{columns.map(column => <td key={column.key}>{row[column.key] ?? 'Unavailable'}</td>)}</tr>) : <tr><td colSpan={Math.max(columns.length, 1)}>{empty}</td></tr>}</tbody></table></div>;
}

export function ChartFrame({ children, className = 'nx-preview-chart' }) {
  return <div className={className}>{children}</div>;
}

export function PreviewField({ label, value, hint }) {
  const id = useId();
  return <label className="nx-preview-field"><span id={id}>{label}</span><input readOnly value={value ?? ''} aria-labelledby={id} aria-describedby={hint ? `${id}-hint` : undefined} />{hint && <small id={`${id}-hint`}>{hint}</small>}</label>;
}

export function PreviewAction({ children, explanation = 'This action is unavailable in the preview.' }) {
  const id = useId();
  return <div className="nx-preview-action"><button type="button" disabled aria-describedby={id}>{children}</button><small id={id}>{explanation}</small></div>;
}

export function PreviewForm({ children }) {
  return <form onSubmit={event => event.preventDefault()}>{children}</form>;
}

export function PreviewOptions({ label, options, overlay = false, scrollable = false }) {
  function dismiss(event) {
    const disclosure = event.currentTarget;
    if (event.key !== 'Escape' || !disclosure.open) return;
    event.preventDefault();
    event.stopPropagation();
    disclosure.open = false;
    disclosure.querySelector('summary').focus();
  }

  function leaveOverlay(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
  }

  return <details className="nx-preview-options" onKeyDown={dismiss} onBlur={overlay ? leaveOverlay : undefined}>
    <summary>{label}</summary>
    <ul tabIndex={scrollable ? 0 : undefined}>
      {options.length ? options.map(option => <li key={option}><button type="button" disabled>{option}</button></li>) :
        <li><button type="button" disabled>No options available</button></li>}
    </ul>
  </details>;
}

export function PreviewTabs({ tabs, selected, onSelect }) {
  return <div className="nx-preview-tabs" role="group" aria-label="Sections">{tabs.map(tab => <button key={tab.id} type="button" aria-pressed={selected === tab.id} onClick={() => onSelect(tab.id)}>{tab.label}</button>)}</div>;
}

export function PreviewDialog({ title, onClose, children, variant = 'detail', className = `nx-preview-dialog nx-preview-dialog--${variant}`, header, bodyClassName = 'nx-preview-dialog__body' }) {
  const ref = useModalDialog(true);
  const id = useId();
  return <dialog ref={ref} className={className} aria-labelledby={id} onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}>
    {header ? header(id) : <header className="nx-preview-dialog__header"><h2 id={id}>{title}</h2><button type="button" onClick={onClose} aria-label="Close"><X size={20} aria-hidden="true" /></button></header>}
    <div className={bodyClassName}>{typeof children === 'function' ? children(id) : children}</div>
  </dialog>;
}

export function PreviewFeedback({ kind = 'empty', title, children }) {
  return <div className={`nx-preview-feedback nx-preview-feedback--${kind}`} role={kind === 'error' ? 'alert' : 'status'}><strong>{title}</strong>{children && <p>{children}</p>}</div>;
}
