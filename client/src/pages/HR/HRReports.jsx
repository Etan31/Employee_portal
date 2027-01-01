import { useId } from 'react';
import {
  BarElement, CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { CalendarDays, ChartNoAxesCombined, ChevronDown, Clock, Download, TrendingUp, UsersRound } from 'lucide-react';
import { MetricRow, PreviewFeedback, PreviewOptions, PreviewStatus, SectionHeading } from '../../components/PreviewUI.jsx';
import {
  activeHeadcount, asOf, leavePeriod, leaveTotal,
} from '../../data/workspace/hr.js';
import { HRChart, HRPage } from './HRPage.jsx';
import {
  dailyLeaveValues, trendData, trendOptions,
  headcountData, headcountOptions, distributionData, distributionOptions,
} from './hrCharts.js';
import { departmentValues, leaveTypeValues } from './hrValues.js';
import './HRReports.css';

ChartJS.register(BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

const periods = [leavePeriod].filter(Boolean);

function ReportValues({ label, values, unit }) {
  return <dl className="hr-reports__values" aria-label={label}>
    {values.map(({ label, amount }) =>
      <MetricRow key={label} label={label} value={amount} unit={unit} />
    )}
  </dl>;
}

export function HRReports({ state = 'ready' }) {
  const exportHintId = useId();
  const headcountId = useId();
  const distributionId = useId();
  const trendId = useId();
  const turnoverId = useId();

  return <HRPage title="HR Reports" context="Workforce and approved leave across all departments"
    state={state} empty="No workforce or leave figures are available for this period." className="hr-reports">
    <div className="hr-reports__toolbar">
      <PreviewOptions overlay label={<>
        <CalendarDays size={16} aria-hidden="true" />
        <span><span className="nx-sr-only">Leave reporting period </span>{leavePeriod ?? 'Reporting period'}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </>} options={periods} />
      <div className="hr-reports__export">
        <button className="hr-button" type="button" disabled aria-describedby={exportHintId}>
          <Download size={16} aria-hidden="true" />Export
        </button>
        <small id={exportHintId}>Export is unavailable in this preview.</small>
      </div>
    </div>

    <section className="hr-panel" aria-labelledby={headcountId}>
      <SectionHeading id={headcountId} icon={UsersRound} title="Headcount by department" />
      {departmentValues.length ? <>
        {asOf && <p className="hr-reports__context">Active employees · As of {asOf}</p>}
        <div className="hr-reports__headcount">
          <HRChart className="hr-reports__plot">
            <Bar data={headcountData} options={headcountOptions} role="img"
              aria-label="Active employee counts by department. Exact values follow the chart." />
          </HRChart>
          <div>
            <p className="hr-reports__total"><strong>{activeHeadcount}</strong> active employees</p>
            <ReportValues label="Active employees by department" values={departmentValues} />
          </div>
        </div>
      </> : <PreviewFeedback title="No headcount data for this period." />}
    </section>

    <div className="hr-reports__leave">
      <section className="hr-panel" aria-labelledby={distributionId}>
        <SectionHeading id={distributionId} icon={Clock} title="Leave distribution" />
        {leaveTypeValues.length ? <>
          <p className="hr-reports__context"><strong>{leaveTotal ?? "Unavailable"}{leaveTotal != null && " h"}</strong> of approved leave</p>
          <HRChart className="hr-reports__plot">
            <Bar data={distributionData} options={distributionOptions} role="img"
              aria-label="Approved leave hours by type. Exact values follow the chart." />
          </HRChart>
          <ReportValues label="Approved leave by type" values={leaveTypeValues} unit="h" />
        </> : <PreviewFeedback title="No leave distribution for this period." />}
      </section>
      <section className="hr-panel hr-reports__trend" aria-labelledby={trendId}>
        <SectionHeading id={trendId} icon={TrendingUp} title="Daily leave trend" />
        {dailyLeaveValues.length ? <>
          <p className="hr-reports__context">Approved hours per day</p>
          <HRChart className="hr-reports__plot">
            <Line data={trendData} options={trendOptions} role="img"
              aria-label="Approved leave hours per day. Exact values follow the chart." />
          </HRChart>
          <ReportValues label="Approved leave by day" values={dailyLeaveValues} unit="h" />
        </> : <PreviewFeedback title="No daily leave data for this period." />}
      </section>
    </div>

    <section className="hr-panel hr-reports__turnover" aria-labelledby={turnoverId}>
      <div>
        <SectionHeading id={turnoverId} icon={ChartNoAxesCombined} title="Turnover" />
        <p className="hr-reports__context">
          Turnover requires separation counts and average headcount over a defined period.
        </p>
      </div>
      <PreviewStatus>Unavailable</PreviewStatus>
    </section>
  </HRPage>;
}
