// Public requester content shared by E10 and the Support queue and assigned-ticket examples.
export const LAPTOP_SUPPORT_REQUEST = {
  id: 'TKT-2002',
  subject: 'Laptop battery issue',
  requester: 'Liam Cruz',
  category: 'IT Support',
  queue: 'IT',
  priority: 'urgent',
  status: 'In Progress',
  created: '2026-05-14',
  createdLabel: 'May 14, 2026',
  updated: '2026-05-15',
  updatedLabel: 'May 15, 2026',
  description: 'My laptop goes from a full charge to a low-battery warning in about 45 minutes, even with only email and a browser open. It stays on when plugged in, but I need to use it away from a charger during training.',
  publicMessages: [
    {
      id: 'TKT-2002-01',
      speaker: 'Sam Lee',
      role: 'Support',
      dateTime: '2026-05-14T14:10:00+08:00',
      timeLabel: 'May 14, 2026 · 2:10 PM PHT',
      body: 'Thanks, Liam. Does the battery also drop quickly when the laptop is idle? That will help us narrow down what to check at the service desk.',
    },
    {
      id: 'TKT-2002-02',
      speaker: 'Liam Cruz',
      role: 'Requester',
      dateTime: '2026-05-15T08:42:00+08:00',
      timeLabel: 'May 15, 2026 · 8:42 AM PHT',
      body: 'Yes. It lost about half its charge while idle this morning. I can bring the laptop and charger to the service desk after 1 PM.',
    },
    {
      id: 'TKT-2002-03',
      speaker: 'Sam Lee',
      role: 'Support',
      dateTime: '2026-05-15T09:20:00+08:00',
      timeLabel: 'May 15, 2026 · 9:20 AM PHT',
      body: 'Please bring both when you stop by. We can check whether the battery or the charger needs attention.',
    },
  ],
};

export const TRAINING_FOLDER_REQUEST = {
  id: 'TKT-1997',
  subject: 'Access to the team training folder',
  requester: LAPTOP_SUPPORT_REQUEST.requester,
  category: 'Access Request',
  priority: 'normal',
  status: 'Open',
  created: '2026-05-13',
  createdLabel: 'May 13, 2026',
  updated: '2026-05-13',
  updatedLabel: 'May 13, 2026',
  description: 'I can open the training schedule, but the shared folder linked from the schedule asks me to request access. I need to read the materials for next week’s onboarding session.',
  publicMessages: [],
};

export const SAMPLE_HELPDESK_TICKETS = [
  LAPTOP_SUPPORT_REQUEST,
  TRAINING_FOLDER_REQUEST,
  {
    id: 'TKT-1984',
    subject: 'Meeting room display loses its connection',
    requester: LAPTOP_SUPPORT_REQUEST.requester,
    category: 'Facilities',
    priority: 'high',
    status: 'Resolved',
    created: '2026-05-06',
    createdLabel: 'May 6, 2026',
    updated: '2026-05-08',
    updatedLabel: 'May 8, 2026',
    description: 'The display in the Lake meeting room goes blank a few minutes into a presentation. It happens with both laptops we tried.',
    publicMessages: [
      {
        id: 'TKT-1984-01',
        speaker: 'Jo Kim',
        role: 'Support',
        dateTime: '2026-05-08T11:05:00+08:00',
        timeLabel: 'May 8, 2026 · 11:05 AM PHT',
        body: 'We replaced the loose display cable and checked the connection with two laptops. The display is ready to use.',
      },
    ],
  },
];

export const SAMPLE_HELPDESK_FAQS = [
  {
    id: 'describe-a-problem',
    question: 'What should I include in a request?',
    answer: 'Describe what you expected to happen, what happened instead, and when you first noticed it. For a device issue, mention the device type and any steps you have already tried.',
  },
  {
    id: 'select-a-category',
    question: 'Which category should I choose?',
    answer: 'Use IT Support for device and software problems, Access Request for permissions, and Facilities for equipment or room issues. Choose HR Question for employment documents or Payroll for payslip questions.',
  },
  {
    id: 'check-for-replies',
    question: 'Where can I see replies from Support?',
    answer: 'Open a request in My tickets. The original request appears above the public conversation, where replies are shown in date order.',
  },
];

export const SAMPLE_HELPDESK_FORM = {
  subject: 'External monitor goes blank after sleep',
  categories: ['IT Support', 'Access Request', 'Facilities', 'HR Question', 'Payroll'],
  priorities: ['Normal', 'High', 'Urgent'],
  description: 'My external monitor stays blank after my laptop wakes from sleep. Unplugging the display cable and reconnecting it restores the picture.',
  reply: 'Thanks for taking a look. I can share more details if that would help.',
};
