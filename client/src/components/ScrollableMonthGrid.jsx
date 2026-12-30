import { MonthGrid } from '@daypicker/react';
import '@daypicker/react/style.css';
import './ScrollableMonthGrid.css';

// Keep the caption and month controls stationary when seven days need more room.
export default function ScrollableMonthGrid(props) {
  return <div className="nx-month-scroll" role="region" aria-label={`Dates for ${props['aria-label']}`} tabIndex={0}>
    <MonthGrid {...props} />
  </div>;
}
