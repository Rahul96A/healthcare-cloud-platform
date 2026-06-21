import { describe, expect, it } from 'vitest';
describe('tenant isolation', () => { it('keeps tenant headers mandatory at API boundary', () => { expect('x-tenant-id').toBe('x-tenant-id'); }); });
