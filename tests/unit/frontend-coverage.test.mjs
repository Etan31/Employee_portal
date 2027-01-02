import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from '@jest/globals';
import { ROUTES } from '../../client/src/data/nav.js';

const dashboardGrants = [
  'dashboard.read', 'admin.workspace', 'hr.workspace', 'manager.workspace', 'support.workspace',
];

// Each entry lists the route's required grants followed by its preview fixture IDs.
const expectedRoutes = {
  dashboard: [[], 'E01', 'M00', 'H00', 'S00', 'A00'],
  'my-dashboard': [['dashboard.read'], 'E01'],
  profile: [['profile.self'], 'E02'],
  employees: [['directory.read'], 'E03'],
  'org-view': [['org.read'], 'E04'],
  'time-management': [['time.self'], 'E05', 'E06', 'E07'],
  calendar: [['calendar.read'], 'E08'],
  'task-box': [['task.self'], 'E09'],
  helpdesk: [['ticket.self'], 'E10'],
  'hr-policies': [['policy.read'], 'E11'],
  settings: [['preferences.self'], 'E12'],
  team: [['manager.workspace', 'team.read'], 'M01'],
  'team-calendar': [['manager.workspace', 'team.read'], 'M02'],
  'leave-approvals': [['manager.workspace', 'leave.approve'], 'M03'],
  'attendance-exceptions': [['manager.workspace', 'attendance.review'], 'M04'],
  'team-tasks': [['manager.workspace', 'task.assign_team'], 'M05'],
  'team-reports': [['manager.workspace', 'team.report.read'], 'M06'],
  'people-administration': [['hr.workspace', 'employee.read_private'], 'H01'],
  'employee-records': [['hr.workspace', 'employee.read_private'], 'H02'],
  'attendance-administration': [['hr.workspace', 'attendance.read_hr'], 'H03'],
  'employee-lifecycle': [['hr.workspace', 'employee.update_employment'], 'H04'],
  'leave-policies': [['hr.workspace', 'leave.policy.manage'], 'H05'],
  'leave-adjustments': [['hr.workspace', 'leave.adjust'], 'H06'],
  'holiday-administration': [['hr.workspace', 'holiday.manage'], 'H07'],
  'policy-administration': [['hr.workspace', 'policy.publish'], 'H08'],
  'people-requests': [['hr.workspace', 'hr.request.read'], 'H09'],
  'people-reports': [['hr.workspace', 'hr.report.read'], 'H10'],
  queues: [['support.workspace', 'ticket.triage'], 'S01'],
  'assigned-tickets': [['support.workspace', 'ticket.assigned'], 'S02'],
  escalations: [['support.workspace', 'ticket.escalate'], 'S03'],
  'knowledge-base': [['support.workspace', 'knowledge.read'], 'S04'],
  'queue-analytics': [['support.workspace', 'queue.report.read'], 'S05'],
  accounts: [['admin.workspace', 'account.read'], 'A01'],
  'roles-permissions': [['admin.workspace', 'role.assign'], 'A02'],
  'organization-configuration': [['admin.workspace', 'org.configure'], 'A03'],
  'feature-flags': [['admin.workspace', 'feature_flag.manage'], 'A04'],
  integrations: [['admin.workspace', 'integration.manage'], 'A05'],
  'security-audit': [['admin.workspace', 'audit.read_security'], 'A06'],
  'system-health': [['admin.workspace', 'system.health'], 'A07'],
  'fallback-leave-approvals': [['admin.workspace', 'leave.approve_fallback'], 'A08'],
};

test('registered frontend routes use the expected access grants', () => {
  const expectedHashes = Object.keys(expectedRoutes).map(path => `#/${path}`);
  assert.deepEqual(ROUTES.map(({ route }) => route).sort(), expectedHashes.sort());

  for (const { route, permissions, anyPermissions = [] } of ROUTES) {
    const [expectedPermissions] = expectedRoutes[route.slice(2)];
    const expectedAlternatives = route === '#/dashboard' ? dashboardGrants : [];
    assert.deepEqual(permissions.toSorted(), expectedPermissions.toSorted(), `${route} required grants`);
    assert.deepEqual(anyPermissions.toSorted(), expectedAlternatives.toSorted(), `${route} alternative grants`);
  }
});

test('frontend pages and header panels have preview state fixtures', () => {
  const fixture = readFileSync(new URL('../fixtures/preview-states.jsx', import.meta.url), 'utf8');
  const ids = Array.from(fixture.matchAll(/\b([FEMHSA]\d{2}): /g), ([, id]) => id);
  const pageIds = Object.values(expectedRoutes).flatMap(([, ...ids]) => ids);
  const expectedIds = new Set([...pageIds, 'F04', 'F05']);
  assert.deepEqual(ids.sort(), [...expectedIds].sort());
});
