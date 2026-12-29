export const accountActionExamples = {
  invite: {
    label: 'Send invitation',
    description: 'The work email receives a setup invitation. Portal access starts after verified onboarding.',
    unavailable: 'Invitation delivery is unavailable in this preview.',
  },
  resend: {
    label: 'Resend invitation',
    description: 'The work email receives another copy of the setup invitation.',
    unavailable: 'Invitation delivery is unavailable in this preview.',
  },
  suspend: {
    label: 'Suspend access',
    proposed: 'Suspended',
    reason: 'Pause access during an account security review.',
    description: 'The account loses access to protected portal pages until access is restored.',
    unavailable: 'Account suspension is unavailable in this preview.',
  },
  restore: {
    label: 'Restore access',
    proposed: 'Active',
    reason: 'The account security review is complete.',
    description: 'The account regains access to its assigned workspace tools.',
    unavailable: 'Restoring access is unavailable in this preview.',
  },
  deactivate: {
    label: 'Deactivate account',
    proposed: 'Deactivated',
    reason: 'The scheduled offboarding date has passed.',
    description: 'The account permanently loses portal access. A return requires a new provisioning review.',
    unavailable: 'Account deactivation is unavailable in this preview.',
  },
};
