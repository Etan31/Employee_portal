import { WorkspacePreview } from '../../components/WorkspacePreview.jsx';
import { asOf } from '../../data/sampleHR.js';
import './HRPage.css';

export { WorkspaceChart as HRChart } from '../../components/WorkspacePreview.jsx';

const feedback = {
  skeleton: 'Loading HR information…',
  error: 'HR information could not be displayed.',
  unavailable: 'HR information is unavailable for this period.',
  'no-results': 'No records match these options.',
};

export function HRPage({ context = `As of ${asOf}`, className = '', empty = 'No records to show.', ...props }) {
  return <WorkspacePreview {...props} className={`hr-page ${className}`}
    context={context} empty={empty} feedback={feedback} sampleClass="hr-sample" />;
}
