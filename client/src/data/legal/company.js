// Public, deployment-wide settings. These documents are readable before sign-in.
// Leave unknown details empty until the employer supplies approved wording.
export const company = {
  legalName: '',
  address: '',
  privacyOfficer: '',
  privacyEmail: '',
  securityContact: 'your IT support team',
  legalGrounds: '',
  incidentResponse: '',
  serviceProviders: [
    'Supabase verifies credentials and stores account and access records.',
    'Hosting providers run the portal and process web requests.',
    'Email providers deliver invitations and password reset links to your work address.',
  ],
  processingLocations: '',
  // One sentence per record type, including the start of the retention period.
  retentionPeriods: [],
};
