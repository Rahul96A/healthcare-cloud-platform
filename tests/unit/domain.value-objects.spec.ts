import { describe, expect, it } from 'vitest';
import { DateRange, EmailAddress, Money } from '@hcloud/domain';
describe('domain value objects', () => {
  it('normalizes email', () => expect(new EmailAddress('USER@EXAMPLE.COM').toString()).toBe('user@example.com'));
  it('adds money in same currency', () => expect(new Money(100, 'USD').add(new Money(250, 'USD')).props.amountMinor).toBe(350));
  it('detects overlapping date ranges', () => expect(new DateRange(new Date('2026-01-01'), new Date('2026-01-02')).overlaps(new DateRange(new Date('2026-01-01T12:00:00Z'), new Date('2026-01-03')))).toBe(true));
});
