import assert from 'node:assert/strict';
import { test } from '@jest/globals';
import { company } from '../../client/src/data/legal/company.js';
import { createPrivacyNotice } from '../../client/src/data/legal/privacyNotice.js';
import { createTermsOfUse } from '../../client/src/data/legal/termsOfUse.js';

test('company details apply to the overview, full notice and terms without leaking across companies', () => {
  const employer = {
    ...company,
    legalName: 'Example Employer',
    address: 'Example Office, Manila',
    privacyOfficer: 'Example Privacy Officer',
    privacyEmail: 'privacy@example.test',
    securityContact: 'security@example.test',
    legalGrounds: 'Example processing grounds',
    incidentResponse: 'Example incident process',
    processingLocations: 'Example region',
    serviceProviders: ['Example hosting provider'],
    retentionPeriods: ['Example audit schedule'],
  };
  const notice = createPrivacyNotice(employer);
  const terms = createTermsOfUse(employer);
  for (const sections of [notice.overview, notice.sections]) {
    assert.ok(sections.some(section => section.link?.href === 'mailto:' + employer.privacyEmail));
    assert.ok(sections.some(section => section.text?.includes(employer.legalName)));
  }
  const fullText = JSON.stringify(notice.sections);
  for (const value of Object.values(employer).flat()) assert.ok(fullText.includes(value), value);
  assert.ok(terms.sections.some(section => section.text.includes(employer.legalName)));
  assert.ok(terms.sections.some(section => section.text.includes(employer.securityContact)));
  assert.ok(!JSON.stringify(createPrivacyNotice({ ...employer, legalName: 'Second Company' })).includes(employer.legalName));
});

test('missing public contact details use HR without a blank email link', () => {
  const notice = createPrivacyNotice({ ...company, privacyEmail: '', privacyOfficer: '', retentionPeriods: [] });
  for (const sections of [notice.overview, notice.sections]) {
    assert.ok(sections.some(section => section.text?.includes('your HR team')));
    assert.ok(!sections.some(section => section.link?.href.startsWith('mailto:')));
  }
});
