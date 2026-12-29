import { SAMPLE_HELPDESK_FAQS } from './sampleHelpdesk.js';

export const articleCategories = ['All categories', 'IT', 'Facilities', 'Using Helpdesk'];

// Published examples for the Support reader and its read-only editor preview.
export const supportArticles = [
  {
    id: 'connect-to-the-vpn',
    title: 'Connect to the company VPN',
    category: 'IT',
    topic: 'Remote access',
    updated: '2026-05-12',
    updatedLabel: 'May 12, 2026',
    summary: 'Use the company VPN to reach internal tools and shared drives while working away from the office.',
    sections: [
      {
        title: 'Connect from a work device',
        steps: [
          'Check that your device can reach the internet, then open the company VPN app.',
          'Choose your work account, select Connect, and complete the verification prompt.',
          'Wait for Connected before opening the shared drive or internal tool you need.',
        ],
      },
      {
        title: 'Request access for a missing account',
        text: 'If your work account is missing from the VPN app, open an Access Request in Helpdesk. Include the resource you need, the work you need it for, and when access is needed.',
      },
      {
        title: 'Report repeated disconnects',
        text: 'If the VPN keeps disconnecting, open an IT Support request with the time it happened, the network type, and any error message. Tell Support if the same problem affects teammates or happens on another network.',
      },
    ],
  },
  {
    id: 'laptop-battery',
    title: 'Check a laptop that loses charge quickly',
    category: 'IT',
    topic: 'Device support',
    updated: '2026-05-13',
    updatedLabel: 'May 13, 2026',
    summary: 'Record what happens on battery power so the service desk can check the laptop and charger.',
    sections: [
      {
        title: 'Compare normal use and idle time',
        text: 'Record the battery level at the start and end of normal use, along with how much time passed. Include any charge loss you already noticed while the laptop was idle and whether it runs normally while plugged in.',
      },
      {
        title: 'Share the results with Support',
        text: 'Open an IT Support request with your work device’s asset tag and the battery readings you collected. If the service desk asks you to bring in the laptop, bring its usual charger so both can be checked together.',
      },
    ],
  },
  {
    id: 'replace-verification-device',
    title: 'Set up sign-in verification on a new phone',
    category: 'IT',
    topic: 'Account access',
    updated: '2026-05-11',
    updatedLabel: 'May 11, 2026',
    summary: 'Restore work sign-in verification when you replace your phone or lose access to your current verification device.',
    sections: [
      {
        title: 'When you still have a working sign-in method',
        text: 'Sign in to your work account and open its security settings. Add the new phone using the company’s approved verification method. Confirm it works before removing the old phone.',
      },
      {
        title: 'When you cannot verify your sign-in',
        text: 'Contact IT Support through the service desk and explain which sign-in screen you reached and which verification method is unavailable. Keep passwords and verification codes private.',
      },
    ],
  },
  {
    id: 'meeting-room-display',
    title: 'Get a meeting room display working',
    category: 'Facilities',
    topic: 'Meeting rooms',
    updated: '2026-05-14',
    updatedLabel: 'May 14, 2026',
    summary: 'Check the room controls and presentation connection before reporting a blank or intermittent display.',
    sections: [
      {
        title: 'Check the room equipment',
        steps: [
          'Use the room controls to turn on the display or projector and select the input named on the room instructions.',
          'Reseat the presentation cable at your laptop or adapter and check the laptop’s display settings.',
          'If a second laptop is available, check whether the same connection problem affects both devices.',
        ],
      },
      {
        title: 'Give Facilities the room and meeting details',
        text: 'Include the room name, equipment, input, and what the screen showed. For an upcoming session, include its start time so Facilities can assess whether another room or display is available.',
      },
    ],
  },
  {
    id: 'find-a-shared-printer',
    title: 'Find and connect to a shared printer',
    category: 'Facilities',
    topic: 'Office equipment',
    updated: '2026-05-08',
    updatedLabel: 'May 8, 2026',
    summary: 'Identify the right printer for your floor and check whether it is available from your work device.',
    sections: [
      {
        title: 'Identify the printer',
        text: 'Check the printer label for its name, floor, wing, and room number. Open your work device’s printer settings and look for the matching printer name.',
      },
      {
        title: 'Request help with setup',
        text: 'If the printer is missing or a test page does not print, include the printer name and location in a Facilities request. Add the message shown on your device or the printer screen, if available.',
      },
    ],
  },
  {
    id: 'submit-a-helpdesk-request',
    title: 'Submit and follow up on a Helpdesk request',
    category: 'Using Helpdesk',
    topic: 'Requests and replies',
    updated: '2026-05-07',
    updatedLabel: 'May 7, 2026',
    summary: 'Choose the right category, give Support the details it needs, and find replies in My tickets.',
    sections: SAMPLE_HELPDESK_FAQS.map(({ question, answer }) => ({ title: question, text: answer })),
  },
];
