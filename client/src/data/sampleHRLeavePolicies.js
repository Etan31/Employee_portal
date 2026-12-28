import { sampleLeaveBalance } from './sampleLeave.js';

const effectiveDate = { value: '2026-01-01', label: '1 January 2026' };

const rules = {
  annual: {
    paid: true,
    proof: 'Not required',
    effectiveDate,
    accrualHours: 8,
    capHours: 120,
    negativeBalance: 'Not permitted',
    proposal: {
      effectiveDate: { value: '2026-12-28', label: '28 December 2026' },
      capHours: 136,
    },
  },
  sick: {
    paid: true,
    proof: 'Required',
    effectiveDate,
    accrualHours: 4,
    capHours: null,
    negativeBalance: 'Not permitted',
  },
  personal: {
    paid: true,
    proof: null,
    effectiveDate,
    accrualHours: null,
    capHours: 16,
    negativeBalance: 'Not permitted',
  },
};

export const sampleHRLeavePolicies = sampleLeaveBalance.types.map(({ id, label }) => ({
  ...rules[id], id, label,
}));
