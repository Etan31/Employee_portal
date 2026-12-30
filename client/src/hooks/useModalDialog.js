import { useEffect, useRef } from 'react';

const modalStack = [];

export function useModalDialog(open) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open || !ref.current) return;
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    modalStack.push(dialog);
    const keepTabInside = event => {
      if (event.key !== 'Tab' || modalStack.at(-1) !== dialog) return;
      const controls = [...dialog.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]')]
        .filter(element => element.closest('dialog') === dialog && element.tabIndex >= 0 &&
          !element.disabled && element.getClientRects().length);
      const first = controls[0], last = controls.at(-1);
      if (!first) { event.preventDefault(); dialog.focus(); }
      else if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !controls.includes(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    };
    dialog.addEventListener('keydown', keepTabInside);
    return () => {
      dialog.removeEventListener('keydown', keepTabInside);
      modalStack.splice(modalStack.indexOf(dialog), 1);
      dialog.close();
      if (opener?.isConnected && !opener.closest('[inert]')) opener.focus();
      // A destination may already have focused the matching record during navigation.
      else if (document.activeElement === document.body) document.querySelector('#nx-main-content')?.focus();
    };
  }, [open]);
  return ref;
}
