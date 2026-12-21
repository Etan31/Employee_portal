// Display-ready fictional examples shared by F05 and future preferences previews.
// Counts, dates and read styles are authored together; never age or mutate them.
export const sampleNotificationSummary = {
  unreadCount: 3,
  asOf: '18 Dec 2026 · 2:30 PM PHT',
  dateTime: '2026-12-18T14:30:00+08:00',
};

export const sampleNotifications = [
  {
    id: 'NTF-1041',
    type: 'task',
    title: 'Weekly summary due',
    message: 'Example task TSK-1148, Submit weekly activity summary, is due on 18 Dec at 4:00 PM PHT.',
    unread: true,
    dateTime: '2026-12-18T14:15:00+08:00',
    timeLabel: '18 Dec 2026 · 2:15 PM PHT',
  },
  {
    id: 'NTF-1040',
    type: 'leave',
    title: 'Leave request awaiting review',
    message: 'Example request LV-1028 for 8 hours of annual leave on 23 Dec is awaiting manager approval.',
    unread: true,
    dateTime: '2026-12-18T11:30:00+08:00',
    timeLabel: '18 Dec 2026 · 11:30 AM PHT',
  },
  {
    id: 'NTF-1039',
    type: 'attendance',
    title: 'Attendance correction under review',
    message: 'Example correction COR-1042 for the 15 Dec clock-out remains under review.',
    unread: true,
    dateTime: '2026-12-18T09:10:00+08:00',
    timeLabel: '18 Dec 2026 · 9:10 AM PHT',
  },
  {
    id: 'NTF-1038',
    type: 'system',
    title: 'Workspace guide updated',
    message: 'The fictional workspace guide includes a new section on planning a team handover.',
    unread: false,
    dateTime: '2026-12-17T15:00:00+08:00',
    timeLabel: '17 Dec 2026 · 3:00 PM PHT',
  },
];
