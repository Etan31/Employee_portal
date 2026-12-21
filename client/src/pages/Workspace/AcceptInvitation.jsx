import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import { staffRpc } from '../../api/staff.api.js';
import './Workspace.css';

export function AcceptInvitation() {
  const auth = useAuth();
  return <InvitationSetup key={auth.user?.id || 'no-session'} auth={auth} />;
}

function InvitationSetup({ auth: { user, loading, refreshProfile, signOut, demoRole } }) {
  const [password, setPassword] = useState('');
  const [passwordSet, setPasswordSet] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function accept(event) {
    if (demoRole) return;
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (!passwordSet) {
        const { error: passwordError } = await supabase.auth.updateUser({ password });
        if (passwordError) throw passwordError;
        setPasswordSet(true);
        setPassword('');
      }
      await staffRpc('accept_staff_invitation');
      await refreshProfile(); window.location.hash = '#/dashboard';
    } catch (err) { setError(err.message || 'Onboarding failed. Ask your administrator to check the invitation.'); }
    finally { setBusy(false); }
  }
  if (demoRole) return <main className="nx-workspace nx-onboarding"><h1 className="nx-h1">Account setup is unavailable in demo</h1>
    <p>Demo uses fictional personas. It cannot accept invitations or change passwords.</p><a href="#/dashboard">Return to demo workspace</a></main>;
  return <main className="nx-workspace nx-onboarding"><h1 className="nx-h1">Complete your account setup</h1>
    {loading ? <p role="status">Checking your session…</p> : !user ? <p>Open the invitation link in your work email to verify your identity. If it expired, ask your administrator for a new invitation. <a href="#/login">Back to sign in</a></p> : <>
      <p>Signed in as {user.email}. Set your password and confirm that this is your assigned work account.</p>
      {error && <p role="alert">{error}</p>}<form className="nx-workspace__form" onSubmit={accept}>
        {passwordSet ? <p role="status">Your password was set. Retry account setup to complete your invitation.</p> :
          <label>New password<input type="password" autoComplete="new-password" required minLength={12} value={password} onChange={event => setPassword(event.target.value)} /></label>}
        <label className="nx-workspace__check"><input type="checkbox" required checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />I confirm that this is my work account.</label>
        <button className="nx-workspace__button nx-workspace__button--primary" disabled={busy || !confirmed}>{busy ? 'Completing setup…' : 'Complete account setup'}</button>
      </form><button className="nx-workspace__button" disabled={busy} onClick={() => signOut().catch(() => setError('Sign out failed. Please retry.'))}>Sign out</button></>}
  </main>;
}
