import express from 'express';
import { requirePermission } from '../middleware/auth.middleware.js';
import { supabaseAdmin } from '../utils/supabaseAdmin.js';
import { sendStaffInvitation } from '../services/invitations.service.js';
import { invitationRoles } from '../../shared/invitationRoles.js';

const router = express.Router();

function invitationRedirect() {
  const redirect = process.env.INVITATION_REDIRECT_URL?.trim();
  if (!redirect || !URL.canParse(redirect)) return null;
  const url = new URL(redirect);
  const local = process.env.NODE_ENV !== 'production' && url.hostname === 'localhost' && url.protocol === 'http:';
  if (url.protocol !== 'https:' && !local) return null;
  return redirect;
}

router.get('/directory', requirePermission('account.read'), async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!invitationRedirect()) return res.json({ configured: false });
  try {
    const { data: staff, error: staffError } = await supabaseAdmin.from('employees')
      .select('company_id').eq('auth_user_id', req.user.id).single();
    if (staffError || !staff?.company_id) return res.status(403).json({ error: 'Company membership required.' });

    const { data, error } = await supabaseAdmin.from('employees')
      .select('id,employee_no,first_name,last_name,work_email,account_status,staff_invitations(state,initial_role,requested_at,sent_at,accepted_at)')
      .eq('company_id', staff.company_id)
      .order('last_name').order('first_name').order('id');
    if (error) return res.status(503).json({ error: 'Account directory unavailable.' });
    res.json({ configured: true, accounts: data });
  } catch (error) { next(error); }
});

// Only HR requests from the caller's company can supply recipients for delivery.
router.get('/', requirePermission('account.read'), requirePermission('account.invite'), async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!invitationRedirect()) return res.json({ configured: false });
  try {
    const { data: staff, error: staffError } = await supabaseAdmin.from('employees')
      .select('company_id').eq('auth_user_id', req.user.id).single();
    if (staffError || !staff?.company_id) return res.status(403).json({ error: 'Company membership required.' });

    const { data, error } = await supabaseAdmin.from('staff_invitations')
      .select('employee_id,state,initial_role,employees!inner(first_name,last_name,work_email)')
      .eq('employees.company_id', staff.company_id)
      .eq('employees.employment_status', 'pending_onboarding')
      .eq('employees.account_status', 'invited')
      .is('employees.auth_user_id', null)
      .or(`state.eq.requested,and(state.eq.sending,lease_until.lt.${new Date().toISOString()})`)
      .order('requested_at');
    if (error) return res.status(503).json({ error: 'Invitation requests unavailable.' });
    const canAssign = req.user.permissions.includes('role.assign');
    const recipients = data.filter(row => row.state !== 'sending' || canAssign || row.initial_role === 'employee')
      .map(({ employee_id, employees, state, initial_role }) => ({
        id: employee_id, name: `${employees.first_name} ${employees.last_name}`.trim(), email: employees.work_email,
        ...(state === 'sending' && { lockedRole: initial_role }),
      }));
    res.json({ configured: true, recipients });
  } catch (error) { next(error); }
});

router.post('/:staffId/send', requirePermission('account.invite'), async (req, res, next) => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.staffId)) {
    return res.status(400).json({ error: 'Provide a valid staff ID.' });
  }
  const { role = 'employee' } = req.body ?? {};
  if (Array.isArray(req.body) || Object.keys(req.body ?? {}).some(key => key !== 'role') ||
      typeof role !== 'string' || !Object.hasOwn(invitationRoles, role)) {
    return res.status(400).json({ error: 'Choose one valid invitation role.' });
  }
  if (role !== 'employee' && !req.user.permissions.includes('role.assign')) {
    return res.status(403).json({ error: 'Role assignment permission required.' });
  }
  const redirectTo = invitationRedirect();
  if (!redirectTo) return res.status(503).json({ error: 'Invitation delivery is not configured.' });
  try {
    const result = await sendStaffInvitation(supabaseAdmin, req.user.id, req.params.staffId, redirectTo, role);
    res.setHeader('Cache-Control', 'no-store');
    res.json(result);
  } catch (error) { next(error); }
});
export default router;
