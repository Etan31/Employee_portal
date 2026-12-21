import { useEffect, useId, useRef } from 'react';
import { FileText, Search, UserRound, X } from 'lucide-react';
import { ROUTES } from '../../data/nav.js';
import { SEARCH_PAGE_EXAMPLES, SEARCH_PEOPLE_EXAMPLES } from '../../data/sampleSearch.js';
import { canAccess } from '../../utils/access.js';
import { PreviewForm } from '../../components/PreviewUI.jsx';
import './SearchPreview.css';

// Exceptional variants are for isolated review renders, never product switches.
export function SearchPreviewPanel({ permissions, onClose, variant = 'populated', id }) {
  const titleId = useId();
  const pagesId = useId();
  const peopleId = useId();
  const fieldId = useId();
  const hintId = useId();
  const pages = SEARCH_PAGE_EXAMPLES.map(key => ROUTES.find(route => route.id === key))
    .filter(route => canAccess(route, permissions));
  return <section id={id} className="nx-search-preview__panel" aria-labelledby={titleId}>
    <header className="nx-search-preview__heading">
      <div><h2 id={titleId}>Search pages and people</h2><span className="nx-search-preview__sample">Sample data</span></div>
      <button type="button" className="nx-search-preview__close" onClick={onClose} aria-label="Close search preview"><X size={20} aria-hidden="true" /></button>
    </header>
    <div className="nx-search-preview__body">
      <PreviewForm><div className="nx-preview-field"><label htmlFor={fieldId}>Search example</label><input id={fieldId} readOnly value={variant === 'empty' ? 'No matching example' : 'Pages and people'} aria-describedby={hintId} /><small id={hintId}>Fixed example. Typing, searching and opening results are unavailable.</small></div></PreviewForm>
      {variant === 'populated' ? <>
        <section aria-labelledby={pagesId}><h3 id={pagesId}>Page examples</h3>
          {pages.length ? <ul className="nx-search-preview__rows">{pages.map(page => <li key={page.id}>
            <FileText size={18} aria-hidden="true" /><div><strong>{page.label}</strong><span>Page · Example only</span></div>
          </li>)}</ul> : <p className="nx-search-preview__message">No page examples are available with your current access.</p>}
        </section>
        {permissions.includes('directory.read') && <section aria-labelledby={peopleId}><h3 id={peopleId}>People examples</h3>
          <ul className="nx-search-preview__rows">{SEARCH_PEOPLE_EXAMPLES.map(person => <li key={person.id}>
            <UserRound size={18} aria-hidden="true" /><div><strong>{person.name}</strong><span>{person.title} · {person.department}</span><span>{person.email}</span></div>
          </li>)}</ul>
        </section>}
      </> : <div className={`nx-search-preview__message nx-search-preview__message--${variant}`}>
        {variant === 'empty' && <><Search size={24} aria-hidden="true" /><h3>No results</h3><p>No pages or people appear in this prepared example.</p></>}
        {variant === 'skeleton' && <><h3>Loading layout example</h3><div className="nx-search-preview__skeleton" aria-hidden="true" /><div className="nx-search-preview__skeleton" aria-hidden="true" /><p>Static placeholder. No search is running.</p></>}
        {variant === 'error' && <><h3>Search could not be shown</h3><p>Example error layout. No request was made. Close this preview to return to your workspace.</p></>}
        {variant === 'unavailable' && <><h3>Search unavailable</h3><p>Search is unavailable in this preview. Use the permitted navigation in your workspace.</p></>}
      </div>}
      <p className="nx-search-preview__guidance">Use the sidebar or account menu to open permitted pages.</p>
    </div>
  </section>;
}

export function SearchPreview({ permissions, open, onOpenChange }) {
  const ref = useRef(null);
  const trigger = useRef(null);
  const panelId = useId();
  useEffect(() => {
    if (!open) return;
    const dismiss = event => {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'pointerdown' && ref.current?.contains(event.target)) return;
      // A click on plain content must not undo the restored disclosure focus.
      if (event.type === 'pointerdown' && !event.target.closest('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')) event.preventDefault();
      if (event.type === 'keydown') { event.preventDefault(); event.stopPropagation(); }
      onOpenChange(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', dismiss); };
  }, [open, onOpenChange]);
  return <div ref={ref} className="nx-search-preview" onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onOpenChange(false);
  }}>
    <button ref={trigger} type="button" className="nx-search-preview__trigger" aria-label="Search pages and people" aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => onOpenChange(!open)}>
      <Search size={18} aria-hidden="true" /><span>Search pages and people</span><span className="nx-search-preview__tag">Preview</span>
    </button>
    {open && <SearchPreviewPanel id={panelId} permissions={permissions} onClose={() => { onOpenChange(false); trigger.current?.focus(); }} />}
  </div>;
}
