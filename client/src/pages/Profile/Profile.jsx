import { ProfilePreview } from './ProfilePreview.jsx';
import { ROUTES } from '../../data/nav.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';

const profileRoute = ROUTES.find(({ id }) => id === 'profile');

export function Profile() {
  const { user, profile, permissions } = useAuth();
  if (!canAccess(profileRoute, permissions)) return null;
  return <ProfilePreview account={{
    name: `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim(), email: user?.email,
  }} />;
}
