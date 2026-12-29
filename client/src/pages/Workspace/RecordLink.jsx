import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess, isRecordId } from '../../utils/access.js';

// Route permissions remain authoritative even when a detail panel is already open.
export function RecordLink({ route, itemId, className = 'nx-preview-link', children }) {
  const { permissions } = useAuth();
  if (!canAccess(route, permissions)) return null;
  if (!isRecordId(itemId)) return children ? <span className={className}>{children}</span> : null;
  return <a className={className} href={`${route.route}?item=${encodeURIComponent(itemId)}`}>
    {children ?? <>Open in {route.label} <ArrowRight size={16} aria-hidden="true" /></>}
  </a>;
}
