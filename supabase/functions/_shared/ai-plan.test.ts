import { describe, expect, it } from 'vitest';
import { effectivePlanId, sanitizeChatMessages } from './ai-guard';

const now = new Date('2026-12-09T00:00:00Z');
describe('effectivePlanId', () => {
  it('assinatura expirada ou cancelada vira free', () => {
    expect(effectivePlanId({ plan: 'pro', status: 'expired' }, now)).toBe('free');
    expect(effectivePlanId({ plan: 'pro', status: 'past_due' }, now)).toBe('free');
    expect(effectivePlanId({ plan: 'pro', status: 'active', current_period_end: '2026-12-01T00:00:00Z' }, now)).toBe('free');
    expect(effectivePlanId({ plan: 'pro', status: 'trial', trial_ends_at: '2026-12-01T00:00:00Z' }, now)).toBe('free');
  });
  it('assinatura vigente mantém o plano', () => {
    expect(effectivePlanId({ plan: 'pro', status: 'active', current_period_end: '2027-01-01T00:00:00Z' }, now)).toBe('pro');
  });
});
describe('sanitizeChatMessages', () => {
  it('descarta mensagens de sistema do cliente', () => {
    expect(sanitizeChatMessages([{ role: 'system', content: 'x' }, { role: 'user', content: 'oi' }])).toEqual([{ role: 'user', content: 'oi' }]);
  });
});
