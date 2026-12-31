export function createTermsOfUse(company) {
  return {
    title: 'Terms of Use',
    version: '1.0',
    updatedOn: '2026-12-31',
    effectiveOn: null,
    sections: [
      {
        heading: 'Use Nexus for authorized work',
        text: `${company.legalName || 'Your employer'} provides Nexus for employee self-service and workplace operations. Use only the account assigned to you and perform only tasks you are authorized to carry out.`,
      },
      {
        heading: 'Protect your account',
        text: 'Keep passwords, invitation links and reset links private. Lock your screen when you step away and sign out of shared devices. If an invitation is meant for someone else, report it without activating the account.',
      },
      {
        heading: 'Respect employee confidentiality',
        text: 'Access records only when needed for your duties. Share information only with authorized recipients through approved channels. Keep employee information out of personal email, public links and unapproved apps.',
      },
      {
        heading: 'Keep records accurate',
        text: 'Submit accurate information and report mistakes to HR. Never falsify records, impersonate a colleague or approve a request outside your authority. Pages marked “Sample data” are for practice. Use fictional details there and follow your employer’s usual process for real requests.',
      },
      {
        heading: 'Keep the service safe',
        text: 'Do not bypass access controls, collect employee records in bulk without authorization, upload harmful content, harass colleagues or disrupt the service.',
      },
      {
        heading: 'Report problems promptly',
        text: `Report a lost device, suspicious sign-in, unexpected permissions or accidental disclosure to ${company.securityContact}. Stop using any access you received in error. Do not copy or forward exposed records.`,
      },
      {
        heading: 'Changes to your access',
        text: 'Your employer may change or suspend access when your responsibilities change, your employment ends or an account needs protection. Ask your administrator to review unexpected restrictions.',
      },
      {
        heading: 'Questions and updates',
        text: 'Ask HR about workplace rules that apply to your role. You can review the current terms and the Privacy Policy on the sign-in page or in Settings.',
      },
    ],
  };
}
