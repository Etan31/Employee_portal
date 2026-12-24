import { EmployeesPreview } from './EmployeesPreview.jsx';
import { ROUTES } from '../../data/nav.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { canAccess } from '../../utils/access.js';

const directoryRoute = ROUTES.find(({ id }) => id === 'employees');

export function Employees() {
  const { permissions } = useAuth();
  if (!canAccess(directoryRoute, permissions)) return null;
  return <EmployeesPreview />;
}
