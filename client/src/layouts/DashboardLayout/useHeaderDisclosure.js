import { useEffect, useId, useLayoutEffect, useRef } from 'react';

// Header panels can cover their triggers in short windows. Start on the named
// scroll region so Page Down works immediately, but allow Tab to leave it.
export function useHeaderDisclosure(open, onOpenChange) {
  const panelId = useId();
  const container = useRef(null);
  const trigger = useRef(null);

  useLayoutEffect(() => {
    if (open) document.getElementById(panelId)?.focus({ preventScroll: true });
  }, [open, panelId]);

  function close() {
    onOpenChange(false);
    trigger.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (container.current?.contains(event.target)) return;
      // Keep the browser's native focus transfer to links, controls and disclosures.
      if (!event.target.closest('button, a[href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')) {
        event.preventDefault();
        trigger.current?.focus();
      }
      onOpenChange(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, onOpenChange]);

  function onKeyDown(event) {
    if (!open || event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  function onBlur(event) {
    if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onOpenChange(false);
  }

  return { panelId, trigger, close, containerProps: { ref: container, onBlur, onKeyDown } };
}
