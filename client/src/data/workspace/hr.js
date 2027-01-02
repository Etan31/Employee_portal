export const asOf = null;
export const workforce = [];
export const workRecordsById = new Map(workforce.map(person => [person.id, person]));
export const activeHeadcount = null;
export const departments = [];
export const lifecycleStages = [];
export const attendanceSummary = { exceptions: [] };
export const requestSummary = { cases: [] };
export const leavePeriod = null;
export const leaveTotal = null;
export const leaveDistribution = [];
export const leaveTrend = [];

export const attendanceDate = null;
export const attendanceTimeZone = null;
export const attendanceRoster = [];
export const attendanceIssues = [];
export const attendanceEmployeeOptions = ['All employees'];

export const departmentOptions = [];
export const lifecycleGroups = [];
export const managerOptions = ['No assigned manager'];

export const holidayMonths = [];
export const holidayTotals = [];
export const holidayYear = new Date().getFullYear();
export const holidayYearOptions = [String(holidayYear)];

export const hrLeaveAdjustments = null;
export const hrLeavePolicies = [];
export const hrPolicyVersions = [];

export const hrRequestCases = [];
export const requestCategoryOptions = ['All categories'];
export const requestStatusOptions = ['All statuses', 'New', 'In review', 'Closed'];
export const requestStatusTones = { New: 'positive', 'In review': 'warning', Closed: 'neutral' };
