import { Component } from 'react';
import { CalendarDays } from 'lucide-react';
import { ChartFrame, PreviewFeedback } from './PreviewUI.jsx';
import './WorkspacePreview.css';

// Keep the accompanying values readable even if the canvas fails to mount.
export class WorkspaceChart extends Component {
  state = { unavailable: false };

  static getDerivedStateFromError() {
    return { unavailable: true };
  }

  render() {
    return this.state.unavailable
      ? <PreviewFeedback kind="unavailable" title="Chart unavailable">The values are listed on this page.</PreviewFeedback>
      : <ChartFrame className={this.props.className}>{this.props.children}</ChartFrame>;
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
