import { useRef, useState } from 'react';
import { readUndoCountdown } from '../../../../shared/undoCountdown.js';
import { setUndoCountdown } from '../../api/auth.api.js';
import { CountdownContext } from '../../hooks/useUndoCountdown.js';
import { UndoBanner } from './UndoBanner.jsx';

// Keep the offer across routes and workspaces, clear it on account or access changes.
export function UndoCountdownProvider({ children, profile, allowed, save = setUndoCountdown }) {
  if (!allowed) return children;
  return <AccountCountdown key={profile.id} profile={profile} save={save}>{children}</AccountCountdown>;
}

function AccountCountdown({ children, profile, save }) {
  const [lastWrite, setLastWrite] = useState(null);
  const [pending, setPending] = useState(null);
  const [offer, setOffer] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const selectedOption = useRef(null);

  // A refresh that started before a write may arrive after it.
  const remote = readUndoCountdown(profile);
  const { seconds, revision } = lastWrite?.revision > remote.revision ? lastWrite : remote;
  const visible = offer?.revision === revision;

  function dismiss() {
    setOffer(null);
    setFeedback('');
    if (document.activeElement?.closest('.nx-undo')) selectedOption.current?.focus();
  }

  async function changeDuration(next, restoring = false) {
    if (pending !== null || next === seconds) return;
    if (!restoring) setOffer(null);
    setPending(next);
    setError('');
    setFeedback(restoring ? 'Restoring countdown…' : 'Saving countdown…');
    try {
      const result = await save(profile.id, next, revision);
      setLastWrite(result);
      if (!result.saved) {
        setOffer(null);
        setFeedback('');
        setError('The countdown changed elsewhere. We kept the newer setting.');
      } else if (restoring) {
        setOffer(null);
        setFeedback(`Countdown restored to ${next} seconds.`);
      } else {
        setOffer({ previous: seconds, revision: result.revision });
        setFeedback(`Countdown set to ${next} seconds. Undo available for ${next} seconds.`);
      }
    } catch {
      setFeedback('');
      setError('Couldn’t confirm the countdown change. Refresh to check your saved time.');
    } finally {
      setPending(null);
      if (restoring) {
        requestAnimationFrame(() => {
          if (document.activeElement === document.body || document.activeElement?.closest('.nx-undo')) {
            selectedOption.current?.focus();
          }
        });
      }
    }
  }

  return (
    <CountdownContext.Provider value={{ seconds, changeDuration: next => changeDuration(next), pending, selectedOption }}>
      {children}
      <span className="nx-sr-only" role="status">{feedback}</span>
      {error && <div className="nx-countdown-error nx-account-alert" role="alert">
        {error}<button type="button" onClick={() => setError('')}>Dismiss</button>
      </div>}
      {visible && <UndoBanner key={revision} message={`Undo set to ${seconds} seconds`}
        onDismiss={dismiss} onUndo={() => changeDuration(offer.previous, true)} busy={pending !== null} />}
    </CountdownContext.Provider>
  );
}
