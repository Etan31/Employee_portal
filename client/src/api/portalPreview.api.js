const text = value => typeof value === 'string' && value.trim().length > 0;
const number = value => typeof value === 'number' && Number.isFinite(value);
const boolean = value => typeof value === 'boolean';
const date = value => text(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
const timestamp = value => text(value) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value) && !Number.isNaN(Date.parse(value));
const nullable = check => value => value === null || check(value);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const messages = value => Array.isArray(value) && value.every(row => object(row) && text(row.body) && timestamp(row.createdAt));
const labels = value => Array.isArray(value) && value.every(text);
const metrics = value => object(value) && Object.values(value).every(number);

const person = { displayName: text, jobTitle: text, department: text, managerLabel: text, employmentStatus: text };
const attendance = { businessDate: date, clockInAt: nullable(timestamp), clockOutAt: nullable(timestamp), workedHours: nullable(number), lateMinutes: nullable(number), exception: nullable(text) };
const correction = { businessDate: date, punchType: text, proposedAt: timestamp, status: text };
const leave = { employeeId: text, leaveTypeId: text, startDate: date, endDate: date, hours: number, status: text, routing: text };
const task = { title: text, description: text, creatorLabel: text, assigneeLabel: text, priority: text, status: text, dueDate: date };
const ticket = { subject: text, description: text, categoryId: text, queueLabel: text, requesterLabel: text, assigneeLabel: nullable(text), priority: text, status: text, publicMessages: messages };
const report = { periodStart: date, periodEnd: date, metrics, sourceCount: number };
const collections = {
  employee: {
    highlights: { title: text, message: text, createdAt: timestamp },
    notifications: { title: text, message: text, category: text, isRead: boolean, createdAt: timestamp },
    shifts: { businessDate: date, startAt: timestamp, endAt: timestamp },
    attendance, corrections: correction,
    leaveBalances: { leaveTypeId: text, balanceHours: number },
    leaveRequests: leave,
    tasks: { ...task, assignedToMe: boolean, raisedByMe: boolean },
    tickets: ticket,
  },
  shared: {
    holidays: { date, title: text, kind: text },
    calendarEvents: { date, title: text, kind: text },
    leaveTypes: { name: text, paid: boolean, requiresAttachment: boolean },
    policies: { title: text, category: text, content: text, status: text, owner: text, version: text, effectiveDate: date, acknowledgmentStatus: text },
    ticketCategories: { name: text },
    faqs: { question: text, answer: text },
  },
  manager: {
    team: person,
    attendance: { ...attendance, employeeId: text },
    corrections: { ...correction, employeeId: text },
    leaveApprovals: leave, calendar: leave, tasks: task, reports: report,
  },
  hr: {
    employmentSummaries: person,
    attendance: { ...attendance, employeeId: text },
    leavePolicies: { leaveTypeId: text, effectiveDate: date, accrualHours: nullable(number), capHours: nullable(number) },
    leaveLedger: { employeeId: text, leaveTypeId: text, date, deltaHours: number, beforeHours: number, afterHours: number },
    policySummaries: { policyId: text, version: text, audienceLabel: text, acknowledged: number, total: number },
    reports: report,
  },
  support: {
    queueTickets: ticket, assignedTickets: ticket,
    escalations: { ticketId: text, slaState: text, ownerLabel: text, asOf: timestamp },
    articles: { title: text, category: text, content: text, status: text },
    reports: report,
  },
  admin: { fallbackApprovals: leave },
};

function freeze(value) {
  if (object(value) || Array.isArray(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export function validatePortalPreview(value) {
  if (!object(value) || value.schemaVersion !== 1 || value.source !== 'fictional-preview' ||
      !timestamp(value.generatedAt) || !text(value.timezone)) throw new Error('Invalid preview metadata.');
  try { new Intl.DateTimeFormat('en', { timeZone: value.timezone }); }
  catch { throw new Error('Invalid preview timezone.'); }
  for (const [section, fields] of Object.entries(collections)) {
    if (!object(value[section])) throw new Error('Invalid preview section.');
    for (const [name, schema] of Object.entries(fields)) {
      const rows = value[section][name];
      if (!Array.isArray(rows)) throw new Error('Invalid preview collection.');
      const ids = new Set();
      for (const row of rows) {
        if (!object(row) || !text(row.id) || ids.has(row.id) ||
            Object.entries(schema).some(([field, check]) => !check(row[field])) ||
            ('labels' in row && !labels(row.labels)) ||
            ('paid' in row && !boolean(row.paid)) ||
            ('queueLabel' in row && !text(row.queueLabel))) throw new Error('Invalid preview record.');
        ids.add(row.id);
      }
    }
  }
  return freeze(value);
}

export async function loadPortalPreview(signal) {
  const response = await fetch('/data/portal-preview.v1.json', { signal, headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Preview data could not be loaded.');
  if (!/^application\/(?:[\w.+-]+\+)?json(?:\s*;|$)/i.test(response.headers.get('content-type') || '')) {
    throw new Error('Preview data is unavailable.');
  }
  return validatePortalPreview(await response.json());
}
