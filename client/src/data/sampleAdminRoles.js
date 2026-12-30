// These role descriptions are fictional display content, independent of the access resolver.
export const roleScopes = {
  Employee: 'Personal workspace and shared resources',
  Manager: 'Team operations within a reporting scope',
  'HR Administrator': 'People operations within an HR scope',
  'Support Agent': 'Ticket work within assigned queues',
  'System Administrator': 'Account access and system configuration',
};

export const roleCapabilityGroups = [
  {
    id: 'employee',
    label: 'Employee self-service',
    capabilities: [
      { label: 'Personal workspace', description: 'View the dashboard and own profile.' },
      { label: 'Time and leave', description: 'View own attendance and leave records.' },
      { label: 'Shared resources', description: 'View the work directory and published policies.' },
    ],
  },
  {
    id: 'manager',
    label: 'Team management',
    capabilities: [
      { label: 'Team roster and reports', description: 'View direct reports and team summaries.', included: ['Manager'] },
      { label: 'Team leave review', description: 'Review requests routed to the manager.', included: ['Manager'] },
      { label: 'Team attendance and tasks', description: 'Review exceptions and assign work within the team.', included: ['Manager'] },
    ],
  },
  {
    id: 'hr',
    label: 'HR administration',
    capabilities: [
      { label: 'Employment records', description: 'Read and maintain employment records within the HR scope.', included: ['HR Administrator'] },
      { label: 'Company attendance', description: 'Review attendance within the authorized HR scope.', included: ['HR Administrator'] },
      { label: 'HR policies and balances', description: 'Maintain policies, holidays and leave balances.', included: ['HR Administrator'] },
    ],
  },
  {
    id: 'support',
    label: 'Support operations',
    capabilities: [
      { label: 'Queue and ticket work', description: 'Triage, work and escalate tickets in assigned queues.', included: ['Support Agent'] },
      { label: 'Knowledge base management', description: 'Prepare and maintain support articles.', included: ['Support Agent'] },
      { label: 'Queue analytics', description: 'View queue performance within the authorized scope.', included: ['Support Agent'] },
    ],
  },
  {
    id: 'admin',
    label: 'System administration',
    capabilities: [
      { label: 'Account access and roles', description: 'Manage account access and role assignments.', included: ['System Administrator'] },
      { label: 'System configuration', description: 'Review organization settings, feature flags and integrations.', included: ['System Administrator'] },
      { label: 'Security and health', description: 'View security audit records and service health.', included: ['System Administrator'] },
      { label: 'Fallback leave review', description: 'Review only leave requests routed to the fallback queue.', included: ['System Administrator'] },
    ],
  },
];

// Account IDs refer to the shared admin snapshot. The sole administrator has no proposed change.
export const roleAssignmentAccountIds = ['AC-1042', 'AC-1021', 'AC-1018', 'AC-1051', 'AC-1012', 'AC-1036'];

export const roleAssignmentPreviews = {
  'AC-1042': {
    roles: ['Employee', 'HR Administrator', 'Manager'],
    reason: 'Add team review access for People & Culture.',
  },
  'AC-1021': {
    roles: ['Employee'],
    reason: 'Remove team review access after the reporting handover.',
  },
  'AC-1018': {
    roles: ['Employee', 'Manager', 'Support Agent'],
    reason: 'Add queue coverage access for the service desk rotation.',
  },
  'AC-1051': {
    roles: ['Employee'],
    reason: 'Remove support queue access after the service desk handover.',
  },
  'AC-1036': {
    roles: ['Employee'],
    reason: 'Remove team review access at the end of temporary coverage.',
  },
};
