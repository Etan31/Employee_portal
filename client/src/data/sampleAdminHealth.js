import { attendanceImport, services } from './sampleAdmin.js';

export const availabilityPeriod = '14–18 Dec 2026';

export const availabilityDates = [
  { date: '2026-12-14', label: '14 Dec' },
  { date: '2026-12-15', label: '15 Dec' },
  { date: '2026-12-16', label: '16 Dec' },
  { date: '2026-12-17', label: '17 Dec' },
  { date: '2026-12-18', label: '18 Dec' },
];

const measurements = {
  portal: {
    history: [99.96, 99.99, 100, 99.97],
    note: 'Portal access was within the expected range.',
  },
  identity: {
    history: [99.98, 100, 100, 100],
    note: 'Sign-in was within the expected range.',
  },
  notifications: {
    history: [100, 99.92, 100, 99.35],
    note: 'Some email notifications were delayed.',
  },
  reports: {
    history: [99.98, 99.96, 99.99, 100],
    note: 'No measurement was recorded at snapshot time.',
  },
};

export const healthServices = services.map(service => ({
  ...service,
  note: measurements[service.id].note,
  measurements: [...measurements[service.id].history, service.availability],
}));

export const healthJobs = [
  {
    name: 'Attendance import',
    status: attendanceImport.status,
    time: attendanceImport.time,
    dateTime: attendanceImport.dateTime,
    summary: attendanceImport.description,
  },
  {
    name: 'Notification digest',
    status: 'Delayed',
    time: '18 Dec 2026 · 9:20 AM PHT',
    dateTime: '2026-12-18T09:20:00+08:00',
    summary: 'Some messages remained queued at snapshot time.',
  },
  {
    name: 'Identity sync',
    status: 'Completed',
    time: '18 Dec 2026 · 8:00 AM PHT',
    dateTime: '2026-12-18T08:00:00+08:00',
    summary: 'The scheduled directory sync finished.',
  },
  {
    name: 'Report generation',
    status: null,
    time: null,
    summary: 'No run result was recorded in this snapshot.',
  },
];

export const healthIncidents = [
  {
    id: 'report-measurement',
    service: 'Report generation',
    title: 'Report measurement missing',
    status: 'Monitoring',
    time: '18 Dec 2026 · 9:50 AM PHT',
    dateTime: '2026-12-18T09:50:00+08:00',
    impact: 'Report generation availability could not be determined at the time of the snapshot.',
    update: 'The 10:00 AM snapshot did not contain a report generation measurement or run result.',
  },
  {
    id: 'notification-delays',
    service: 'Notifications',
    title: 'Email delivery delayed',
    status: 'Open',
    time: '18 Dec 2026 · 9:10 AM PHT',
    dateTime: '2026-12-18T09:10:00+08:00',
    impact: 'Some digest and helpdesk emails were delayed. In-app notices remained available.',
    update: 'The 9:20 AM digest left some messages queued. Delivery was still degraded at snapshot time.',
  },
  {
    id: 'portal-slowdown',
    service: 'Employee portal',
    title: 'Portal slowdown cleared',
    status: 'Resolved',
    time: '16 Dec 2026 · 2:25 PM PHT',
    dateTime: '2026-12-16T14:25:00+08:00',
    impact: 'Portal pages loaded slowly for some users between 2:05 PM and 2:25 PM PHT.',
    update: 'Page response returned to the expected range at 2:25 PM PHT.',
  },
];
