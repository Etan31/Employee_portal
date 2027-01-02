import { useId } from 'react';
import { useHeaderDisclosure } from './useHeaderDisclosure.js';
import { Search, X } from 'lucide-react';
import './SearchPreview.css';

// Exceptional variants are for isolated review renders, never product switches.
export function SearchPreviewPanel({ onClose, variant = 'unavailable', id }) {
  const titleId = useId();
  return <section id={id} tabIndex={-1} className="nx-search-preview__panel" aria-labelledby={titleId}>
    <header className="nx-search-preview__heading">
      <div><h2 id={titleId}>Search pages and people</h2></div>
      <button type="button" className="nx-search-preview__close" onClick={onClose} aria-label="Close search preview"><X size={20} aria-hidden="true" /></button>
    </header>
    <div className="nx-search-preview__body">
      <div className={`nx-search-preview__message nx-search-preview__message--${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
        {variant === 'empty' && <><Search size={24} aria-hidden="true" /><h3>No results</h3><p>No pages or people match.</p></>}
        {variant === 'skeleton' && <><h3>Loading search</h3><div className="nx-search-preview__skeleton" aria-hidden="true" /><div className="nx-search-preview__skeleton" aria-hidden="true" /></>}
        {variant === 'error' && <><h3>Search could not be shown</h3><p>Use the workspace navigation to open a page.</p></>}
        {variant === 'unavailable' && <><h3>Search unavailable</h3></>}
      </div>
      <p className="nx-search-preview__guidance">Use the sidebar or account menu to open permitted pages.</p>
    </div>
  </section>;
}

export function SearchPreview({ open, onOpenChange }) {
  const { panelId, trigger, close, containerProps } = useHeaderDisclosure(open, onOpenChange);
  return <div className="nx-search-preview" {...containerProps}>
    <button ref={trigger} type="button" className="nx-search-preview__trigger" aria-label="Search pages and people" aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => onOpenChange(!open)}>
      <Search size={18} aria-hidden="true" /><span>Search<span className="nx-search-preview__scope"> pages and people</span></span>
    </button>
    {open && <SearchPreviewPanel id={panelId} onClose={close} />}
  </div>;
}
