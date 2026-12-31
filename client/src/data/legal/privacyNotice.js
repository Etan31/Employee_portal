export function createPrivacyNotice(company) {
  const controller = company.legalName || 'Your employer';
  const contact = company.privacyOfficer || (company.privacyEmail ? 'the privacy team' : 'your HR team');
  const email = company.privacyEmail
    ? { label: company.privacyEmail, href: `mailto:${company.privacyEmail}` }
    : null;

  return {
    title: 'Privacy Policy',
    fullTitle: 'Employee Privacy Notice',
    version: '1.0',
    updatedOn: '2026-12-31',
    effectiveOn: null,
    overview: [
      {
        heading: 'Your work account',
        text: `${controller} uses your name, work email and role to set up your Nexus account and decide which workspaces you can open.`,
      },
      {
        heading: 'Sign-in and access',
        text: 'Nexus stores session information in your browser. Authorized staff can review account changes and invitation history. Sign out before leaving a shared device.',
      },
      {
        heading: 'Your choices',
        text: `Contact ${contact} to see or correct your information or report a privacy concern.`,
        link: email,
      },
    ],
    sections: [
      {
        heading: 'Who is responsible',
        text: `${controller} decides how employee information is used in Nexus. This notice covers invited employees, current users and former employees whose account records are still held.`,
      },
      {
        heading: 'What we collect and why',
        text: 'Your account can be created before your first sign-in. Information comes from your employer, from you and from activity in the portal.',
        items: [
          'HR supplies work details such as your name, staff number, work email, department, job title, manager and start date to identify you and set up access.',
          'You provide your work email and password to sign in. Nexus uses your work email for account invitations and password recovery.',
          'Nexus checks your account status, roles and permissions to determine which pages and actions are available.',
          'Audit records can include who sent or accepted an invitation, changed access or updated an account, when it happened and the reason for the change.',
        ],
      },
      {
        heading: 'Sample workspaces',
        text: 'Pages marked “Sample data” use examples for attendance, leave, HR requests and support tickets. Your sign-in is real. Keep personal details and medical documents out of sample forms.',
      },
      {
        heading: 'Legal grounds for use',
        text: company.legalGrounds || 'Under the Philippine Data Privacy Act of 2012, the legal basis depends on the purpose. Providing work access may be necessary to carry out your employment agreement. Laws may require your employer to keep certain records. Security checks may serve a legitimate interest where your rights do not override it. Where consent is needed, it must be requested separately.',
      },
      {
        heading: 'Who can see your information',
        text: 'Authorized HR staff manage employment details. Account administrators can review work identities, roles and invitation status. Reviewing security logs or private HR information requires separate permissions. Your employer may also disclose records when required by law.',
      },
      {
        heading: 'Service providers',
        text: company.processingLocations,
        items: company.serviceProviders,
      },
      {
        heading: 'Storage on your device',
        text: 'Nexus keeps session information in browser storage so you can stay signed in. It also remembers your workspace and recent page in the current tab. Sign out when you finish, especially on a shared device.',
      },
      {
        heading: 'How long records are kept',
        text: company.retentionPeriods.length
          ? 'Deactivating an account ends access. The following periods apply to retained records.'
          : `Deactivating an account ends access. Audit records can remain after you leave. Ask ${contact} how long account, invitation and audit records are kept and how they are disposed of.`,
        items: company.retentionPeriods,
      },
      {
        heading: 'Security and incident reports',
        items: company.incidentResponse ? [company.incidentResponse] : [],
        text: `Nexus checks your permissions before granting access and records changes to accounts. If you see someone else’s private records or suspect unauthorized access, contact ${company.securityContact} immediately. Include the time and page involved. Never send a password or a reset link.`,
      },
      {
        heading: 'Your rights',
        text: 'You can ask how your information is used, request access and correct errors. Where applicable, you can object, withdraw consent, ask for a portable copy, request blocking or deletion, or seek compensation for harm. You can also file a complaint with the Philippine National Privacy Commission.',
        link: { label: 'How to file a privacy complaint', href: 'https://privacy.gov.ph/filing-a-complaint/', external: true },
      },
      {
        heading: 'Privacy requests and questions',
        text: `Contact ${contact} and describe the record or issue you want reviewed. You may need to verify your identity before receiving a copy of your information.`,
        items: company.address ? [company.address] : [],
        link: email,
      },
      {
        heading: 'Changes to this notice',
        text: 'Check the version and date above for the latest revision. You can reopen this notice from the sign-in page or Settings.',
      },
    ],
  };
}
