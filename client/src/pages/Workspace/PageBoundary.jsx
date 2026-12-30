import { Suspense, useEffect, useState } from 'react';
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary.jsx';
import { PreviewFeedback } from '../../components/PreviewUI.jsx';
import './Workspace.css';

function PageLoad({ label, dashboard, failed = false }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (failed) return;
    const timer = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(timer);
  }, [failed]);

  if (!dashboard && !failed && !slow) {
    return <div className="nx-page-loading" role="status">
      <div className="nx-page-loading__spinner" /><span className="nx-sr-only">Loading {label}</span>
    </div>;
  }

  const error = dashboard ? 'This dashboard could not load.' : 'This page could not load.';
  return <div className="nx-workspace-load">
    {failed && <h1>{label}</h1>}
    <PreviewFeedback kind={failed ? 'error' : 'skeleton'} title={failed ? error : `Loading ${label}…`}>
      {(failed || slow) && 'Check your connection and reload, or open another page from the menu.'}
    </PreviewFeedback>
    {(failed || slow) && <button type="button" className="nx-workspace__button nx-workspace__button--primary"
      onClick={() => window.location.reload()}>Reload page</button>}
  </div>;
}

// Keep recovery eager. React.lazy caches rejected imports, so retrying a stale
// bundle needs a fresh document. Other pages can still open in this one.
export function PageBoundary({ label, dashboard = false, children }) {
  return <ErrorBoundary fallback={<PageLoad label={label} dashboard={dashboard} failed />}>
    <Suspense fallback={<PageLoad label={label} dashboard={dashboard} />}>
      {children}
    </Suspense>
  </ErrorBoundary>;
}
