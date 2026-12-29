import { WorkspacePreview } from '../../components/WorkspacePreview.jsx';
import { asOf } from '../../data/sampleAdmin.js';

const feedback = {
  skeleton: 'Loading administration details…',
  error: 'Administration details could not be displayed.',
  unavailable: 'Administration details are unavailable for this period.',
  'no-results': 'No records match these options.',
};

export function AdminPage({ className = '', context = `As of ${asOf}`, empty = 'No records to show.', ...props }) {
  return <WorkspacePreview {...props} className={`admin-page ${className}`}
    context={context} empty={empty} feedback={feedback} sampleClass="admin-sample" />;
}
