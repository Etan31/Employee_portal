import { Component } from 'react';
import { CalendarDays } from 'lucide-react';
import { ChartFrame, PreviewFeedback } from '../../components/PreviewUI.jsx';
import { snapshot } from '../../data/sampleManager.js';
import './ManagerPage.css';

const feedback = {
  skeleton: 'Loading team information…',
  error: 'Team information could not be displayed.',
  unavailable: 'Team information is unavailable for this period.',
};

// Keep the accompanying values readable even if the canvas fails to mount.
export class ManagerChart extends Component {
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

export function ManagerPage({ title, context = snapshot, state = 'ready', empty, children, className = '' }) {
  const message = state === 'empty' ? empty : feedback[state];
  return <section className={`mgr-page ${className}`}>
    <header className="mgr-page__header">
      <div>
        <h1>{title}</h1>
        {context && <p><CalendarDays size={16} aria-hidden="true" />{context}</p>}
      </div>
      {context && <span className="mgr-sample">Sample data</span>}
    </header>
    {message ? <PreviewFeedback kind={state} title={message} /> : children}
  </section>;
}
