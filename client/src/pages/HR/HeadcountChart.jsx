import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, Tooltip } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { dashboardChartProps } from '../Workspace/dashboardCharts.js';
import { headcountData, headcountOptions } from './hrCharts.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

const chartProps = dashboardChartProps(headcountOptions);

export default function HeadcountChart() {
  return <Bar data={headcountData} {...chartProps} role="img"
    aria-label="Active employee counts by department. Open View department counts for the values." />;
}
