import { useEffect, useRef, useState } from 'react';

export function useHelpdeskPreview(defaultTicket) {
  const [selection, setSelection] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const detailHeading = useRef(null);

  useEffect(() => {
    if (selection && window.matchMedia('(max-width: 1050px)').matches) {
      detailHeading.current?.focus();
    }
  }, [selection]);

  return {
    ticket: selection?.ticket ?? defaultTicket,
    detailHeading,
    selectTicket: ticket => setSelection({ ticket }),
    dialog,
    openNewTicket: () => setDialog('new'),
    openReply: () => setDialog('reply'),
    closeDialog: () => setDialog(null),
    expandedFaq,
    toggleFaq: id => setExpandedFaq(previous => previous === id ? null : id),
  };
}
