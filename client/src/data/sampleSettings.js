import { sampleNotificationSummary } from './sampleNotifications.js';

export const settingsChannels = [
  { id: 'email', label: 'Email', description: 'A notification sent to your work inbox.', example: 'HR letter approval' },
  { id: 'emailCc', label: 'Email CC', description: 'A copy of an email notification for designated recipients.', example: 'Policy sign-off reminder' },
  { id: 'mobile', label: 'Mobile', description: 'A push notification on your mobile device.', example: 'Checkout reminder' },
  { id: 'bell', label: 'Bell', description: 'An in-app notification in the Nexus header.', example: 'Weekly summary reminder' },
];

// A missing channel is unavailable for that event. False is an available channel shown off.
export const settingsNotificationGroups = [
  { id: 'hr-docs', label: 'HR documents', events: [
    { id: 'letter-generated', label: 'HR letter generated', states: { email: true, emailCc: false } },
    { id: 'policy-signoff', label: 'Policy sign-off overdue', states: { email: true, emailCc: true, mobile: false } },
    { id: 'letter-approved', label: 'HR letter approved', states: { email: true, emailCc: false, mobile: false } },
    { id: 'letter-rejected', label: 'HR letter request declined', states: { email: true, emailCc: false, mobile: false } },
  ] },
  { id: 'recognition', label: 'Recognition', events: [
    { id: 'points-received', label: 'Recognition points received', states: { email: false, emailCc: false, bell: true } },
    { id: 'program-assigned', label: 'Recognition program assigned', states: { email: true, emailCc: false, mobile: false, bell: true } },
  ] },
  { id: 'attendance', label: 'Attendance', events: [
    { id: 'checkin-reminder', label: 'Check-in reminder', states: { email: false, emailCc: false } },
    { id: 'checkout-reminder', label: 'Checkout reminder', states: { mobile: true } },
    { id: 'attendance-approved', label: 'Attendance request approved', states: { email: true, emailCc: false } },
    { id: 'shift-assigned', label: 'New shift assigned', states: { email: true, emailCc: false } },
  ] },
  { id: 'tasks', label: 'Task delegation', events: [
    { id: 'task-delegated', label: 'Task delegated to you', states: { email: true, emailCc: false, mobile: true } },
    { id: 'rule-created', label: 'Delegation rule naming you created', states: { email: true, emailCc: false, mobile: false, bell: true } },
  ] },
  { id: 'leave', label: 'Leave', events: [
    { id: 'leave-applied', label: 'Leave request names you as a recipient', states: { email: true, emailCc: false } },
    { id: 'leave-acknowledged', label: 'Leave request acknowledged', states: { email: true, emailCc: false } },
    { id: 'holiday-response', label: 'Optional holiday request answered', states: { email: true, emailCc: false } },
  ] },
  { id: 'other', label: 'Other', events: [
    { id: 'birthday', label: 'Birthday in your network', states: { mobile: false, bell: true } },
    { id: 'anniversary', label: 'Work anniversary in your network', states: { mobile: false, bell: true } },
  ] },
];

export const settingsDateTime = {
  fields: [
    { id: 'date-format', label: 'Date format', value: 'DD-MM-YYYY', options: [
      { label: 'DD-MM-YYYY', example: '18-12-2026' },
      { label: 'MM-DD-YYYY', example: '12-18-2026' },
      { label: 'MMM-DD-YYYY', example: 'Dec-18-2026' },
      { label: 'YYYY-MM-DD', example: '2026-12-18' },
      { label: 'YYYY-MMM-DD', example: '2026-Dec-18' },
      { label: 'DD/MM/YYYY', example: '18/12/2026' },
    ] },
    { id: 'time-format', label: 'Time format', value: '24-hour', options: [
      { label: '24-hour', example: '14:30:00' },
      { label: '12-hour', example: '2:30:00 PM' },
    ] },
    { id: 'time-zone', label: 'Time zone', value: 'Asia/Manila · UTC+08:00', options: [
      { label: 'Asia/Manila', example: 'UTC+08:00' },
      { label: 'Asia/Singapore', example: 'UTC+08:00' },
      { label: 'Africa/Harare', example: 'UTC+02:00' },
      { label: 'Asia/Colombo', example: 'UTC+05:30' },
      { label: 'Asia/Taipei', example: 'UTC+08:00' },
    ] },
  ],
  example: {
    dateTime: sampleNotificationSummary.dateTime,
    date: '18-12-2026',
    time: '14:30:00',
    zone: 'Philippine Time (UTC+08:00)',
  },
};
