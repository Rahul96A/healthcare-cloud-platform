import { z } from 'zod';

export const uuid = z.string().uuid();
export const money = z.object({ amountMinor: z.number().int(), currency: z.string().regex(/^[A-Z]{3}$/) });
export const paginationQuery = z.object({ page: z.coerce.number().int().positive().default(1), pageSize: z.coerce.number().int().positive().max(200).default(50), search: z.string().optional(), sort: z.string().optional() });

export const patientRegistrationSchema = z.object({
  firstName: z.string().min(1),
  middleName: z.string().optional(),
  lastName: z.string().min(1),
  dateOfBirth: z.coerce.date(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'UNKNOWN']),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  address: z.record(z.unknown()).optional(),
});

export const appointmentSchema = z.object({
  patientId: uuid,
  providerId: uuid,
  facilityId: uuid.optional(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  type: z.enum(['IN_PERSON', 'VIDEO', 'PHONE', 'HOME_VISIT']).default('IN_PERSON'),
  reason: z.string().optional(),
}).refine((value) => value.startsAt < value.endsAt, { message: 'Appointment start must be before end' });

export const soapSchema = z.object({ subjective: z.string(), objective: z.string(), assessment: z.string(), plan: z.string() });
