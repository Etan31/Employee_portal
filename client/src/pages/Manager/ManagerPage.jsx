import { WorkspacePreview } from '../../components/WorkspacePreview.jsx';
import { snapshot } from '../../data/sampleManager.js';
import './ManagerPage.css';

export { WorkspaceChart as ManagerChart } from '../../components/WorkspacePreview.jsx';

const feedback = {
  skeleton: 'Loading team information…',
  error: 'Team information could not be displayed.',
  unavailable: 'Team information is unavailable for this period.',
};

export function ManagerPage({ context = snapshot, className = '', ...props }) {
  return <WorkspacePreview {...props} className={`mgr-page ${className}`}
    context={context} feedback={feedback} sampleClass="mgr-sample" />;
}
