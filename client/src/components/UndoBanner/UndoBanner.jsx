import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { Undo2, X } from 'lucide-react';
import { useUndoSeconds } from '../../hooks/useUndoCountdown.js';
import './UndoBanner.css';

// Mount with a new key for each completed action. Expiry and dismissal only
// close the offer. The caller owns the inverse operation and its result.
export function UndoBanner({ message, onUndo, onDismiss, busy = false }) {
  const id = useId();
  const accountSeconds = useUndoSeconds();
  // Changing the account preference must not resize an offer already in progress.
  const [seconds] = useState(accountSeconds);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [remaining, setRemaining] = useState(seconds);
  const timeLeft = useRef(seconds * 1000);
  const paused = hovered || focused || busy;
  const expire = useEffectEvent(onDismiss);

  useEffect(() => {
    if (paused) return;
    const end = performance.now() + timeLeft.current;
    let timer;
    function tick() {
      const ms = end - performance.now();
      if (ms <= 0) return expire();
      const count = Math.ceil(ms / 1000);
      setRemaining(count);
      timer = window.setTimeout(tick, ms - (count - 1) * 1000);
    }
    tick();
    return () => {
      window.clearTimeout(timer);
      timeLeft.current = Math.max(0, end - performance.now());
    };
  }, [paused]);

  return (
    <div className="nx-undo" role="group" aria-labelledby={id}
      onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      onKeyDown={event => { if (event.key === 'Escape' && !busy) onDismiss(); }}>
      <div className="nx-undo__timer" role="timer" aria-label="Time left to undo">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="18" />
          <circle cx="20" cy="20" r="18" pathLength="1" strokeDasharray="1"
            strokeDashoffset={1 - remaining / seconds}
            style={{ animationDuration: `${seconds}s`, animationPlayState: paused ? 'paused' : 'running' }} />
        </svg>
        <span aria-hidden="true">{remaining}s</span>
        <span className="nx-sr-only">{remaining} {remaining === 1 ? 'second' : 'seconds'}</span>
      </div>
      <p id={id}>{message}</p>
      <button type="button" className="nx-undo__action" onClick={onUndo} disabled={busy} aria-describedby={id}>
        <Undo2 size={17} aria-hidden="true" />{busy ? 'Undoing…' : 'Undo'}
      </button>
      <button type="button" className="nx-undo__dismiss" aria-label="Dismiss undo" onClick={onDismiss} disabled={busy}>
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
