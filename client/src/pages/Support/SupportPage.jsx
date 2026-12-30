import { WorkspacePreview } from '../../components/WorkspacePreview.jsx';
import { PreviewStatus } from '../../components/PreviewUI.jsx';
import { asOf, scope } from '../../data/sampleSupport.js';
import { textOr } from '../Workspace/dashboardValues.js';

const feedback = {
  skeleton: 'Loading support information…',
  error: 'Support information could not be displayed.',
  unavailable: 'Support information is unavailable for this period.',
  'no-results': 'No results match these options.',
};

export function SupportPage({
  className = '', context = `${scope} · As of ${asOf}`, empty = 'No records to show.', ...props
}) {
  return <WorkspacePreview {...props} className={`support-page ${className}`}
    context={context} empty={empty} feedback={feedback} sampleClass="support-sample" />;
}

const slaTones = { Breached: 'danger', 'At risk': 'warning', 'On track': 'positive' };

export function SlaStatus({ ticket }) {
  return <PreviewStatus tone={slaTones[ticket.sla]}>{textOr(ticket.sla, 'Unknown')}</PreviewStatus>;
}
