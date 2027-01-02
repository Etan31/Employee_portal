import { WorkspacePreview } from '../../components/WorkspacePreview.jsx';

export { WorkspaceChart as ManagerChart } from '../../components/WorkspacePreview.jsx';

const feedback = {
  skeleton: 'Loading team information…',
  error: 'Team information could not be displayed.',
  unavailable: 'Team information is unavailable for this period.',
};

export function ManagerPage({ context, className = '', ...props }) {
  return <WorkspacePreview {...props} className={`mgr-page ${className}`}
    context={context} feedback={feedback} />;
}
