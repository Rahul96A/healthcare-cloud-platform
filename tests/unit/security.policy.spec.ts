import { describe, expect, it } from 'vitest';
import { runWithTenantContext } from '@hcloud/tenant-context';
import { AbacPolicyEngine } from '@hcloud/security';
describe('ABAC policy engine', () => {
  it('denies cross tenant PHI access', () => runWithTenantContext({ tenantId: 't1', roles: ['DOCTOR'], permissions: [], correlationId: 'c1' }, () => {
    const decision = new AbacPolicyEngine().decide('read', { tenantId: 't2', patientId: 'p1', sensitivity: 'normal' });
    expect(decision.allowed).toBe(false);
  }));
  it('requires break glass for restricted records', () => runWithTenantContext({ tenantId: 't1', roles: ['DOCTOR'], permissions: [], correlationId: 'c1' }, () => {
    expect(new AbacPolicyEngine().decide('read', { tenantId: 't1', sensitivity: 'behavioral_health' }).allowed).toBe(false);
  }));
});
