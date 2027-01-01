import { departments, leaveDistribution } from '../../data/workspace/hr.js';
import { isAmount, textOr } from '../Workspace/dashboardValues.js';

export const departmentValues = (departments ?? []).map(item => ({
  label: textOr(item?.name, 'Department unavailable'), amount: isAmount(item?.count) ? item.count : null,
}));
export const leaveTypeValues = (leaveDistribution ?? []).map(item => ({
  label: textOr(item?.label, 'Leave type unavailable'), amount: isAmount(item?.hours) ? item.hours : null,
}));
