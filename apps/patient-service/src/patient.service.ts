import crypto from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService, ListQuery } from '@hcloud/database';
import { EventStoreRepository } from '@hcloud/event-store';
import { getTenantContext } from '@hcloud/tenant-context';
import { AddAllergyDto, AddEmergencyContactDto, AddHistoryDto, AddVitalDto, RegisterPatientDto, UpdatePatientDto } from './dto';

@Injectable()
export class PatientService {
  constructor(private readonly prisma: PrismaService, private readonly events: EventStoreRepository) {}

  async register(tenantId: string, dto: RegisterPatientDto) {
    const mrn = await this.prisma.$queryRawUnsafe<{ generate_mrn: string }[]>('select generate_mrn($1::uuid)', tenantId);
    const patient = await this.prisma.patient.create({
      data: {
        tenantId,
        mrn: mrn[0]?.generate_mrn ?? `MRN-${Date.now()}`,
        firstName: dto.firstName,
        middleName: dto.middleName,
        lastName: dto.lastName,
        dateOfBirth: new Date(dto.dateOfBirth),
        gender: dto.gender,
        facilityId: dto.facilityId,
        phone: dto.phone,
        email: dto.email,
        address: dto.address ?? {},
        preferredLanguage: dto.preferredLanguage ?? 'en',
      },
    });
    const ctx = getTenantContext();
    await this.events.append([{ eventId: crypto.randomUUID(), eventType: 'PatientRegistered', tenantId, aggregateType: 'Patient', aggregateId: patient.id, aggregateVersion: 1, occurredAt: new Date(), actorUserId: ctx.userId, correlationId: ctx.correlationId, payload: { patientId: patient.id, mrn: patient.mrn } }]);
    return patient;
  }

  async list(tenantId: string, query: ListQuery) {
    const page = Math.max(Number(query.page ?? 1), 1);
    const pageSize = Math.min(Math.max(Number(query.pageSize ?? 50), 1), 200);
    const where: any = { tenantId, deletedAt: null };
    if (query.search) where.OR = [{ firstName: { contains: query.search, mode: 'insensitive' } }, { lastName: { contains: query.search, mode: 'insensitive' } }, { mrn: { contains: query.search, mode: 'insensitive' } }];
    const [data, total] = await this.prisma.$transaction([
      this.prisma.patient.findMany({ where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { updatedAt: 'desc' } }),
      this.prisma.patient.count({ where }),
    ]);
    return { data, meta: { pagination: { page, pageSize, total } } };
  }

  async get(tenantId: string, id: string) {
    const patient = await this.prisma.patient.findFirst({ where: { id, tenantId, deletedAt: null } });
    if (!patient) throw new NotFoundException('Patient not found');
    await this.auditPhi(tenantId, id, 'Patient', id, 'READ');
    return patient;
  }

  async update(tenantId: string, id: string, dto: UpdatePatientDto) {
    await this.get(tenantId, id);
    return this.prisma.patient.update({ where: { id }, data: { ...dto, dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined } });
  }

  async patient360(tenantId: string, patientId: string) {
    await this.get(tenantId, patientId);
    const [patient, identifiers, contacts, emergencyContacts, allergies, vitals, histories, familyHistories, vaccinations, insurances, careTeam, flags, encounters, appointments, documents, riskScores] = await this.prisma.$transaction([
      this.prisma.patient.findFirst({ where: { tenantId, id: patientId } }),
      this.prisma.patientIdentifier.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.patientContact.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.emergencyContact.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.allergy.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.vital.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { recordedAt: 'desc' }, take: 25 }),
      this.prisma.medicalHistory.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.familyHistory.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.vaccination.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { administeredAt: 'desc' } }),
      this.prisma.patientInsurance.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.careTeamMember.findMany({ where: { tenantId, patientId, deletedAt: null } }),
      this.prisma.patientFlag.findMany({ where: { tenantId, patientId, active: true, deletedAt: null } }),
      this.prisma.encounter.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.appointment.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { startsAt: 'desc' }, take: 10 }),
      this.prisma.document.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.riskScore.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { calculatedAt: 'desc' }, take: 10 }),
    ]);
    return { patient, identifiers, contacts, emergencyContacts, allergies, vitals, histories, familyHistories, vaccinations, insurances, careTeam, flags, encounters, appointments, documents, riskScores };
  }

  async timeline(tenantId: string, patientId: string) {
    await this.get(tenantId, patientId);
    const [encounters, appointments, vitals, prescriptions, labs, invoices, documents] = await this.prisma.$transaction([
      this.prisma.encounter.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 100 }),
      this.prisma.appointment.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { startsAt: 'desc' }, take: 100 }),
      this.prisma.vital.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { recordedAt: 'desc' }, take: 100 }),
      this.prisma.prescription.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 100 }),
      this.prisma.labOrder.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { orderedAt: 'desc' }, take: 100 }),
      this.prisma.invoice.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 100 }),
      this.prisma.document.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    return [...encounters.map((x) => ({ type: 'encounter', at: x.createdAt, data: x })), ...appointments.map((x) => ({ type: 'appointment', at: x.startsAt, data: x })), ...vitals.map((x) => ({ type: 'vital', at: x.recordedAt, data: x })), ...prescriptions.map((x) => ({ type: 'prescription', at: x.createdAt, data: x })), ...labs.map((x) => ({ type: 'lab_order', at: x.orderedAt, data: x })), ...invoices.map((x) => ({ type: 'invoice', at: x.createdAt, data: x })), ...documents.map((x) => ({ type: 'document', at: x.createdAt, data: x }))].sort((a, b) => Number(new Date(b.at)) - Number(new Date(a.at)));
  }

  addVital(tenantId: string, patientId: string, dto: AddVitalDto) { return this.prisma.vital.create({ data: { tenantId, patientId, encounterId: dto.encounterId, type: dto.type, value: dto.value, unit: dto.unit, components: dto.components ?? {} } }); }
  addAllergy(tenantId: string, patientId: string, dto: AddAllergyDto) { return this.prisma.allergy.create({ data: { tenantId, patientId, allergen: dto.allergen, reaction: dto.reaction, severity: dto.severity, status: dto.status ?? 'ACTIVE' } }); }
  addMedicalHistory(tenantId: string, patientId: string, dto: AddHistoryDto) { return this.prisma.medicalHistory.create({ data: { tenantId, patientId, condition: dto.condition, onsetDate: dto.onsetDate ? new Date(dto.onsetDate) : undefined, resolvedDate: dto.resolvedDate ? new Date(dto.resolvedDate) : undefined, notes: dto.notes } }); }
  addEmergencyContact(tenantId: string, patientId: string, dto: AddEmergencyContactDto) { return this.prisma.emergencyContact.create({ data: { tenantId, patientId, name: dto.name, relationship: dto.relationship, phone: dto.phone, email: dto.email } }); }

  async audit(tenantId: string, patientId: string) { return this.prisma.auditLog.findMany({ where: { tenantId, patientId }, orderBy: { occurredAt: 'desc' }, take: 200 }); }

  private async auditPhi(tenantId: string, patientId: string, resourceType: string, resourceId: string, accessType: string) {
    const ctx = getTenantContext();
    await this.prisma.phiAccessLog.create({ data: { tenantId, patientId, actorUserId: ctx.userId, resourceType, resourceId, purposeOfUse: ctx.purposeOfUse ?? 'treatment', accessType } });
  }
}