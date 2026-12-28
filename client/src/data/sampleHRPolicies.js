import { PUBLISHED_POLICY_EXAMPLES } from './policies.js';

export const sampleHRPolicyVersions = [
  ...PUBLISHED_POLICY_EXAMPLES.map(policy => ({ ...policy, status: 'Published' })),
  {
    id: 'p2-draft',
    title: 'Remote Work Policy',
    category: 'Remote Work',
    owner: 'HR Operations',
    version: 'v3',
    effective: '2027-02-01',
    effectiveLabel: 'Feb 1, 2027',
    audience: 'Engineering',
    status: 'Draft',
    acknowledged: null,
    total: null,
    summary: 'Proposed guidance for remote schedules and coverage across time zones.',
    sections: [
      {
        heading: 'Planning coverage',
        text: 'Agree on shared hours with your manager and record who will handle work that needs attention outside those hours. Review coverage when the team’s remote schedule changes.',
      },
    ],
  },
];
