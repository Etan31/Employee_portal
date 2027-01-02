import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { NexusLogo } from '../../components/NexusLogo/NexusLogo.jsx';
import { requestPasswordReset } from '../../api/auth.api.js';
import { verifyRecoveryLink } from '../../api/recovery.api.js';
import { useAuth } from '../../hooks/auth.hooks.jsx';
import nexusFold from './nexus-fold.png';
import './PasswordRecovery.css';

function RecoveryPage({ title, description, children, completed = false }) {
  const heading = useRef(null);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title + ' · Nexus';
    heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return () => { document.title = previousTitle; };
  }, [title]);

  return (
    <main className="recovery">
      <header className="recovery-brand">
        <img src={nexusFold} alt="" fetchPriority="high" />
        <div className="recovery-wordmark"><NexusLogo />NEXUS</div>
      </header>
      <section aria-labelledby="recovery-title" className="recovery-panel">
        {!completed && <a className="recovery-back" href="#/login">
          <ArrowLeft size={19} aria-hidden="true" />Back to login
        </a>}
        <h1 id="recovery-title" ref={heading} tabIndex={-1}>{title}</h1>
        <p className="recovery-description" id="recovery-description">{description}</p>
        {children}
      </section>
      <footer>© {new Date().getFullYear()} Nexus. All rights reserved.</footer>
    </main>
  );
}

function Action({ href, children, busy, ...props }) {
  const className = 'nx-workspace__button nx-workspace__button--primary recovery-action';
  if (href) return <a className={className} href={href}>{children}</a>;
  return <button className={className} disabled={busy} aria-busy={busy} {...props}>{children}</button>;
}

function Notice({ message }) {
  return message ? <p role="alert" className="nx-account-alert">{message}</p> : null;
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [inbox, setInbox] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [resent, setResent] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const coolingDown = remaining > 0;
  useEffect(() => {
    if (!coolingDown) return;
    const timer = setInterval(() => setRemaining(seconds => Math.max(0, seconds - 1)), 1000);
    return () => clearInterval(timer);
  }, [coolingDown]);

  async function send(event) {
    event.preventDefault();
    if (busy || coolingDown) return;
    setError('');
    setResent(false);
    setBusy(true);
    try {
      await requestPasswordReset(email.trim());
      setResent(inbox);
      setInbox(true);
      setRemaining(60);
    } catch (failure) {
      if (failure.status === 429) {
        setError('Too many requests. Wait a minute before trying again.');
        setRemaining(60);
      } else {
        setError(failure.status === 400 ? 'Enter a valid work email.' :
          'We couldn’t request a reset link. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  if (inbox) {
    return (
      <RecoveryPage title="Check your inbox"
        description="If this email matches a Nexus account, you’ll receive a link to reset your password.">
        <p>Can’t find it? Check your spam folder.</p>
        <div className="recovery-options">
          <button type="button" onClick={send} disabled={busy || coolingDown} aria-busy={busy}>
            {busy ? 'Sending…' : coolingDown ? `Resend link in ${remaining}s` : 'Resend link'}
          </button>
          <button type="button" disabled={busy} onClick={() => {
            setInbox(false);
            setError('');
            setRemaining(0);
          }}>Use a different email</button>
        </div>
        <p role="status">{resent && 'Reset link requested again.'}</p>
        <Notice message={error} />
      </RecoveryPage>
    );
  }
  return (
    <RecoveryPage title="Forgot your password?" description="Enter your work email to get a password reset link.">
      <form onSubmit={send}>
        <div>
          <label htmlFor="recovery-email">Work email</label>
          <div className="nx-account-field recovery-input">
            <Mail size={19} aria-hidden="true" />
            <input type="email" name="email" id="recovery-email" autoComplete="email" required
              maxLength={254} pattern=".+@.+\..+" placeholder="name@company.com" value={email} readOnly={busy}
              onInvalid={event => {
                event.preventDefault();
                setError(email ? 'Enter a valid work email.' : 'Enter your work email.');
                event.currentTarget.focus();
              }}
              onChange={event => { setEmail(event.target.value); setError(''); }} />
          </div>
        </div>
        <Notice message={error} />
        <Action type="submit" busy={busy} disabled={busy || coolingDown}>
          {busy ? 'Sending…' : coolingDown ? `Try again in ${remaining}s` : 'Send reset link'}
        </Action>
      </form>
    </RecoveryPage>
  );
}

function PasswordField({ id, label, placeholder, busy }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className="nx-account-field recovery-input">
        <LockKeyhole size={19} aria-hidden="true" />
        <input type={visible ? 'text' : 'password'} id={id} name={id} placeholder={placeholder}
          required minLength={12} autoComplete="new-password" readOnly={busy}
          aria-describedby="recovery-description" />
        <button type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          onClick={() => setVisible(!visible)}><Icon size={19} aria-hidden="true" /></button>
      </div>
    </div>
  );
}

function isExpired(error) {
  return [401, 403, 404].includes(error.response?.status ?? error.status);
}

export function ResetPassword() {
  const { user, signOut } = useAuth();
  const [step, setStep] = useState('checking');
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (step !== 'checking') return;
    let active = true;
    verifyRecoveryLink().then(verified => {
      if (!active) return;
      setSession(verified);
      setStep('password');
    }).catch(failure => {
      if (active) setStep(isExpired(failure) ? 'expired' : 'unavailable');
    });
    return () => { active = false; };
  }, [step]);

  async function finish() {
    setBusy(true);
    try {
      await session.signOut();
      if (user?.id === session.id) await signOut();
      setSession(null);
      setStep('done');
    } catch {
      setStep('signout');
    } finally {
      setBusy(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const { password, confirmation } = event.currentTarget.elements;
    if (password.value !== confirmation.value) {
      setError('Passwords don’t match. Enter the same password in both fields.');
      confirmation.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      await session.updatePassword(password.value);
      password.value = confirmation.value = '';
      await finish();
    } catch (failure) {
      if (isExpired(failure)) {
        setSession(null);
        setStep('expired');
      }
      else if (failure.response?.status === 429) setError('Too many attempts. Wait before trying again.');
      else if ([400, 422].includes(failure.response?.status)) setError('Choose a different password and try again.');
      else setError('We couldn’t update your password. Please try again.');
      setBusy(false);
    }
  }

  if (step === 'checking') return <RecoveryPage title="Checking your link" description="Please wait while we verify your reset link." />;
  if (step === 'unavailable') return (
    <RecoveryPage title="We couldn’t check your link" description="Check your connection and try again.">
      <Action onClick={() => setStep('checking')}>Try again</Action>
    </RecoveryPage>
  );
  if (step === 'expired') return (
    <RecoveryPage title="This link has expired" description="Enter your work email again to get another reset link.">
      <Action href="#/forgot-password">Request a new link</Action>
    </RecoveryPage>
  );
  if (step === 'signout') return (
    <RecoveryPage title="Password updated" completed
      description="We couldn’t sign you out of all sessions. Try signing out again before you log in.">
      <Action onClick={finish} busy={busy}>{busy ? 'Signing out…' : 'Retry sign out'}</Action>
    </RecoveryPage>
  );
  if (step === 'done') return (
    <RecoveryPage title="Password updated" completed description="You can now log in to Nexus with your new password.">
      <Action href="#/login">Back to login</Action>
    </RecoveryPage>
  );
  return (
    <RecoveryPage title="Create a new password" description="Use at least 12 characters for your new password.">
      <form onSubmit={save} onInput={() => setError('')}>
        <PasswordField id="password" label="New password" placeholder="Enter new password" busy={busy} />
        <PasswordField id="confirmation" label="Confirm password" placeholder="Re-enter password" busy={busy} />
        <Notice message={error} />
        <Action type="submit" busy={busy}>{busy ? 'Resetting…' : 'Reset password'}</Action>
      </form>
    </RecoveryPage>
  );
}
