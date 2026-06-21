export interface DomainEvent<TPayload extends Record<string, unknown> = Record<string, unknown>> {
  eventId: string;
  eventType: string;
  tenantId: string;
  aggregateType: string;
  aggregateId: string;
  aggregateVersion: number;
  occurredAt: Date;
  actorUserId?: string;
  correlationId?: string;
  payload: TPayload;
}

export abstract class AggregateRoot {
  private readonly events: DomainEvent[] = [];
  protected version = 0;

  protected record(event: DomainEvent): void {
    this.events.push(event);
    this.version = event.aggregateVersion;
  }

  pullEvents(): DomainEvent[] {
    const copy = [...this.events];
    this.events.length = 0;
    return copy;
  }
}

export abstract class ValueObject<T extends Record<string, unknown>> {
  protected constructor(public readonly props: T) {}
  equals(other?: ValueObject<T>): boolean {
    return Boolean(other) && JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}

export class EmailAddress extends ValueObject<{ value: string }> {
  constructor(value: string) {
    const normalized = value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized)) throw new Error('Invalid email address');
    super({ value: normalized });
  }
  toString(): string { return this.props.value; }
}

export class Money extends ValueObject<{ amountMinor: number; currency: string }> {
  constructor(amountMinor: number, currency: string) {
    if (!Number.isInteger(amountMinor)) throw new Error('Money amount must be integer minor units');
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error('Currency must be ISO 4217 format');
    super({ amountMinor, currency });
  }
  add(other: Money): Money {
    if (this.props.currency !== other.props.currency) throw new Error('Currency mismatch');
    return new Money(this.props.amountMinor + other.props.amountMinor, this.props.currency);
  }
}

export class DateRange extends ValueObject<{ startsAt: Date; endsAt: Date }> {
  constructor(startsAt: Date, endsAt: Date) {
    if (startsAt >= endsAt) throw new Error('Date range start must be before end');
    super({ startsAt, endsAt });
  }
  overlaps(other: DateRange): boolean {
    return this.props.startsAt < other.props.endsAt && other.props.startsAt < this.props.endsAt;
  }
}

export const RoleNames = [
  'PATIENT',
  'DOCTOR',
  'NURSE',
  'RECEPTIONIST',
  'ADMIN',
  'HOSPITAL_ADMIN',
  'INSURANCE_AGENT',
  'LAB_TECHNICIAN',
  'PHARMACIST',
  'SYSTEM_ADMIN',
  'SUPER_ADMIN',
] as const;

export type RoleName = (typeof RoleNames)[number];

export const HealthcarePermissions = {
  PatientRead: 'patient:read',
  PatientWrite: 'patient:write',
  EhrRead: 'ehr:read',
  EhrWrite: 'ehr:write',
  PrescriptionSign: 'prescription:sign',
  LabApprove: 'lab:approve',
  BillingWrite: 'billing:write',
  ClaimSubmit: 'claim:submit',
  AdminManage: 'admin:manage',
  AuditRead: 'audit:read',
  AiUseClinical: 'ai:clinical',
  SecurityRead: 'security:read',
} as const;

export type HealthcarePermission = (typeof HealthcarePermissions)[keyof typeof HealthcarePermissions];

export function assertUuid(value: string, label = 'id'): void {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error(`${label} must be a UUID`);
  }
}
