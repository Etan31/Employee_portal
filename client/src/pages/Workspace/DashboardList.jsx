import { PreviewFeedback } from '../../components/PreviewUI.jsx';
import { formatAmount } from './dashboardValues.js';

// Keep dashboard previews short. The section heading links to the corresponding tool.
export function DashboardList({ items, empty, className, as: List = 'ul', limit = 6, children }) {
  if (!Array.isArray(items)) return <PreviewFeedback kind="unavailable" title="Records unavailable." />;
  if (!items.length) return <PreviewFeedback title={empty} />;
  const rows = items.slice(0, limit).filter(item => item && typeof item === 'object');
  if (!rows.length) return <PreviewFeedback kind="unavailable" title="Records unavailable." />;
  return <>
    <List className={className}>{rows.map(children)}</List>
    {items.length > rows.length && <p className="nx-dashboard-list-note">
      Showing {formatAmount(rows.length)} of {formatAmount(items.length)}.
    </p>}
  </>;
}
