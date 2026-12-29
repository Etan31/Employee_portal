import { useEffect, useState } from 'react';

// Organization and integrations show the selected record inline on large
// screens. On phones, only an explicit selection opens the detail sheet.
const phoneQuery = '(max-width: 560px)';

export function useDetailSelection(initial) {
  const [selected, setSelected] = useState(initial);
  const [sheet, setSheet] = useState(null);
  const [isPhone, setIsPhone] = useState(() => window.matchMedia(phoneQuery).matches);

  useEffect(() => {
    const media = window.matchMedia(phoneQuery);
    const updateLayout = () => {
      setIsPhone(media.matches);
      if (!media.matches) setSheet(null);
    };
    updateLayout();
    media.addEventListener('change', updateLayout);
    return () => media.removeEventListener('change', updateLayout);
  }, []);

  function select(item) {
    setSelected(item);
    if (isPhone) setSheet(item);
  }

  return { selected, isPhone, sheet, select, closeSheet: () => setSheet(null) };
}
