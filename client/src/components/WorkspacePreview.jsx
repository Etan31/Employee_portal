import { Component, Suspense } from 'react';
import { CalendarDays } from 'lucide-react';
import { ChartFrame, PreviewFeedback } from './PreviewUI.jsx';
import './WorkspacePreview.css';

// Chart.js can leave a blank canvas without throwing when 2D drawing is disabled.
function canDrawChart() {
  try { return Boolean(document.createElement('canvas').getContext('2d')); }
  catch { return false; }
}

// Keep the accompanying values readable even if the canvas fails to mount.
export class WorkspaceChart extends Component {
  state = { unavailable: !canDrawChart() };

  static getDerivedStateFromError() {
    return { unavailable: true };
  }

  render() {
    if (this.state.unavailable) {
      return <PreviewFeedback kind="unavailable" title="Chart unavailable">The values are listed on this page.</PreviewFeedback>;
    }
    // Reserve the plot's normal dimensions while its module loads.
    return <ChartFrame className={this.props.className}>
      <Suspense fallback={<span className="nx-workspace-chart-loading" role="status">Loading chart…</span>}>
        {this.props.children}
      </Suspense>
    </ChartFrame>;
  }
}

export function WorkspacePreview({
  title, context, state = 'ready', empty, feedback, children, className, sampleClass,
}) {
  const message = state === 'empty' ? empty : feedback[state];
  return <section className={`nx-workspace-preview ${className}`}>
    <header className="nx-workspace-preview__header">
      <div>
        <h1>{title}</h1>
        {context && <p><CalendarDays size={16} aria-hidden="true" />{context}</p>}
      </div>
      {context && <span className={sampleClass}>Sample data</span>}
    </header>
    {message ? <PreviewFeedback kind={state} title={message} /> : children}
  </section>;
}
