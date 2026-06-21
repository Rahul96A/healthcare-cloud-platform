import { randomUUID } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();
const chunk = async <T>(items: T[], size: number, fn: (slice: T[]) => Promise<unknown>) => {
  for (let i = 0; i < items.length; i += size) await fn(items.slice(i, i + size));
};
const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const money = (min: number, max: number) => faker.number.int({ min, max }) * 100;
const dateBetween = (fromDays: number, toDays: number) => faker.date.between({ from: new Date(Date.now() + fromDays * 86400000), to: new Date(Date.now() + toDays * 86400000) });

async function main() {
  faker.seed(20260621);
  console.log('Seeding commercial healthcare dataset');

  const permissions = ['patient:read','patient:write','ehr:read','ehr:write','prescription:sign','lab:approve','billing:write','claim:submit','admin:manage','audit:read','ai:clinical','security:read','phi:export','restricted:read'];

  const tenants = Array.from({ length: 100 }, (_, i) => ({
    id: randomUUID(), name: `${faker.company.name()} ${faker.helpers.arrayElement(['Hospital','Clinic','Medical Group','Health System'])}`, slug: `tenant-${i + 1}-${faker.string.alphanumeric(6).toLowerCase()}`, type: faker.helpers.arrayElement(['HOSPITAL','CLINIC','MEDICAL_GROUP'] as const), isolationMode: faker.helpers.arrayElement(['SHARED_DATABASE','SCHEMA_PER_TENANT','DATABASE_PER_TENANT'] as const), status: 'ACTIVE' as const, region: faker.helpers.arrayElement(['eastus','centralus','westus3'])
  }));
  await prisma.tenant.createMany({ data: tenants, skipDuplicates: true });

  const facilities = tenants.map((tenant) => ({ id: randomUUID(), tenantId: tenant.id, name: tenant.name, type: tenant.type, npi: faker.string.numeric(10), phone: faker.phone.number(), email: faker.internet.email(), address: { line1: faker.location.streetAddress(), city: faker.location.city(), state: faker.location.state(), postalCode: faker.location.zipCode(), country: 'US' }, timezone: 'America/New_York', status: 'ACTIVE' }));
  await prisma.facility.createMany({ data: facilities, skipDuplicates: true });

  for (const tenant of tenants.slice(0, 10)) {
    const roleData = ['DOCTOR','NURSE','RECEPTIONIST','ADMIN','HOSPITAL_ADMIN','LAB_TECHNICIAN','PHARMACIST','INSURANCE_AGENT','SUPER_ADMIN'].map((name) => ({ id: randomUUID(), tenantId: tenant.id, name, label: name.replaceAll('_',' '), system: true }));
    await prisma.role.createMany({ data: roleData, skipDuplicates: true });
    await prisma.permission.createMany({ data: permissions.map((name) => ({ id: randomUUID(), tenantId: tenant.id, name, description: `${name} permission` })), skipDuplicates: true });
  }

  const doctors = Array.from({ length: 1000 }, (_, i) => { const facility = pick(facilities); return { id: randomUUID(), tenantId: facility.tenantId, facilityId: facility.id, firstName: faker.person.firstName(), lastName: faker.person.lastName(), specialty: faker.helpers.arrayElement(['Family Medicine','Internal Medicine','Cardiology','Pediatrics','Dermatology','Orthopedics','Neurology','Oncology','Endocrinology','Psychiatry']), licenseNumber: faker.string.alphanumeric(12).toUpperCase(), npi: faker.string.numeric(10), status: 'ACTIVE', profile: { boardCertified: faker.datatype.boolean(), yearsExperience: faker.number.int({ min: 2, max: 35 }) } }; });
  await chunk(doctors, 1000, (data) => prisma.provider.createMany({ data, skipDuplicates: true }));
  const doctorsByTenant = new Map<string, typeof doctors>();
  for (const doctor of doctors) doctorsByTenant.set(doctor.tenantId, [...(doctorsByTenant.get(doctor.tenantId) ?? []), doctor]);
  const providerForTenant = (tenantId: string) => pick(doctorsByTenant.get(tenantId) ?? doctors);

  const drugs = tenants.flatMap((tenant) => ['Atorvastatin','Metformin','Lisinopril','Amlodipine','Albuterol','Levothyroxine','Omeprazole','Losartan','Gabapentin','Sertraline'].map((name) => ({ id: randomUUID(), tenantId: tenant.id, name, genericName: name, form: faker.helpers.arrayElement(['Tablet','Capsule','Inhaler','Solution']), strength: faker.helpers.arrayElement(['5 mg','10 mg','20 mg','50 mg','100 mg']), route: faker.helpers.arrayElement(['Oral','Inhaled','Topical']), active: true })));
  await chunk(drugs, 1000, (data) => prisma.drug.createMany({ data, skipDuplicates: true }));

  const labTests = tenants.flatMap((tenant) => ['CBC','CMP','A1C','TSH','Lipid Panel','Troponin','Urinalysis'].map((code) => ({ id: randomUUID(), tenantId: tenant.id, code, name: code, specimenType: faker.helpers.arrayElement(['Blood','Urine','Serum']), referenceRange: { low: 0, high: 100 }, active: true })));
  await chunk(labTests, 1000, (data) => prisma.labTest.createMany({ data, skipDuplicates: true }));

  const patients = Array.from({ length: 10000 }, (_, i) => { const facility = pick(facilities); const sex = faker.person.sexType(); return { id: randomUUID(), tenantId: facility.tenantId, facilityId: facility.id, mrn: `MRN-${facility.tenantId.slice(0,8)}-${String(i + 1).padStart(8,'0')}`, firstName: faker.person.firstName(sex), lastName: faker.person.lastName(sex), dateOfBirth: faker.date.birthdate({ min: 0, max: 95, mode: 'age' }), gender: sex === 'male' ? 'MALE' as const : 'FEMALE' as const, status: 'ACTIVE' as const, phone: faker.phone.number(), email: faker.internet.email(), address: { line1: faker.location.streetAddress(), city: faker.location.city(), state: faker.location.state(), postalCode: faker.location.zipCode(), country: 'US' }, preferredLanguage: 'en' }; });
  await chunk(patients, 1000, (data) => prisma.patient.createMany({ data, skipDuplicates: true }));

  const allergies = patients.slice(0, 3000).map((patient) => ({ id: randomUUID(), tenantId: patient.tenantId, patientId: patient.id, allergen: faker.helpers.arrayElement(['Penicillin','Peanuts','Latex','Sulfa','Shellfish']), reaction: faker.helpers.arrayElement(['Rash','Anaphylaxis','Hives','Shortness of breath']), severity: faker.helpers.arrayElement(['LOW','MODERATE','HIGH']), status: 'ACTIVE' }));
  await chunk(allergies, 1000, (data) => prisma.allergy.createMany({ data, skipDuplicates: true }));

  const vitals = patients.flatMap((patient) => Array.from({ length: 2 }, () => ({ id: randomUUID(), tenantId: patient.tenantId, patientId: patient.id, type: faker.helpers.arrayElement(['blood_pressure','heart_rate','temperature','spo2','weight']), value: faker.number.float({ min: 60, max: 180, fractionDigits: 1 }), unit: faker.helpers.arrayElement(['mmHg','bpm','F','%','lb']), components: {}, recordedAt: dateBetween(-365, 0) })));
  await chunk(vitals, 2000, (data) => prisma.vital.createMany({ data, skipDuplicates: true }));

  const appointments = Array.from({ length: 50000 }, () => { const patient = pick(patients); const provider = providerForTenant(patient.tenantId); const starts = dateBetween(-180, 90); return { id: randomUUID(), tenantId: patient.tenantId, patientId: patient.id, providerId: provider.id, facilityId: provider.facilityId, type: faker.helpers.arrayElement(['IN_PERSON','VIDEO','PHONE'] as const), status: faker.helpers.arrayElement(['BOOKED','CONFIRMED','COMPLETED','CANCELLED','NO_SHOW'] as const), startsAt: starts, endsAt: new Date(starts.getTime() + faker.helpers.arrayElement([15,30,45,60]) * 60000), reason: faker.helpers.arrayElement(['Annual physical','Follow-up','Medication review','Lab review','Acute illness','Consultation']) }; });
  await chunk(appointments, 2000, (data) => prisma.appointment.createMany({ data, skipDuplicates: true }));

  const encounters = appointments.filter((a) => ['COMPLETED'].includes(a.status)).slice(0, 15000).map((a) => ({ id: randomUUID(), tenantId: a.tenantId, patientId: a.patientId, providerId: a.providerId, facilityId: a.facilityId, appointmentId: a.id, type: 'AMBULATORY', status: 'COMPLETED' as const, reason: a.reason, startedAt: a.startsAt, endedAt: a.endsAt, signedAt: a.endsAt, metadata: {} }));
  await chunk(encounters, 1000, (data) => prisma.encounter.createMany({ data, skipDuplicates: true }));

  const prescriptions = Array.from({ length: 25000 }, () => { const patient = pick(patients); const provider = providerForTenant(patient.tenantId); return { id: randomUUID(), tenantId: patient.tenantId, patientId: patient.id, providerId: provider.id, encounterId: pick(encounters.filter((e) => e.patientId === patient.id))?.id, status: faker.helpers.arrayElement(['ACTIVE','SIGNED','DISPENSED'] as const), sig: 'Take as directed', signedAt: dateBetween(-365,0) }; });
  await chunk(prescriptions, 2000, (data) => prisma.prescription.createMany({ data, skipDuplicates: true }));
  const prescriptionItems = prescriptions.map((rx) => { const drug = pick(drugs.filter((d) => d.tenantId === rx.tenantId)); return { id: randomUUID(), tenantId: rx.tenantId, prescriptionId: rx.id, drugId: drug.id, drugName: drug.name, dose: drug.strength, route: drug.route, frequency: faker.helpers.arrayElement(['daily','twice daily','every 8 hours','as needed']), quantity: faker.number.int({ min: 10, max: 90 }), refillsAllowed: faker.number.int({ min: 0, max: 5 }), instructions: 'Take with water' }; });
  await chunk(prescriptionItems, 2000, (data) => prisma.prescriptionItem.createMany({ data, skipDuplicates: true }));

  const invoices = Array.from({ length: 10000 }, (_, i) => { const patient = pick(patients); const total = money(50, 1500); return { id: randomUUID(), tenantId: patient.tenantId, patientId: patient.id, invoiceNumber: `INV-${String(i + 1).padStart(8,'0')}`, status: faker.helpers.arrayElement(['OPEN','PAID','PARTIALLY_PAID','OVERDUE'] as const), currency: 'USD', subtotalMinor: total, taxMinor: 0, totalMinor: total, balanceMinor: faker.helpers.arrayElement([0, total, Math.round(total/2)]), issuedAt: dateBetween(-180,0), dueAt: dateBetween(0,60) }; });
  await chunk(invoices, 1000, (data) => prisma.invoice.createMany({ data, skipDuplicates: true }));
  const invoiceLines = invoices.map((invoice) => ({ id: randomUUID(), tenantId: invoice.tenantId, invoiceId: invoice.id, description: faker.helpers.arrayElement(['Office visit','Lab panel','Telemedicine consult','Imaging review','Procedure']), quantity: 1, unitPriceMinor: invoice.subtotalMinor, taxMinor: 0, totalMinor: invoice.totalMinor }));
  await chunk(invoiceLines, 1000, (data) => prisma.invoiceLine.createMany({ data, skipDuplicates: true }));

  const payers = tenants.flatMap((tenant) => ['Aetna','UnitedHealthcare','BlueCross','Cigna','Medicare'].map((name) => ({ id: randomUUID(), tenantId: tenant.id, name, payerCode: `${name.slice(0,3).toUpperCase()}-${tenant.id.slice(0,4)}`, type: name === 'Medicare' ? 'GOVERNMENT' : 'COMMERCIAL', ediConfig: {} })));
  await chunk(payers, 1000, (data) => prisma.insurancePayer.createMany({ data, skipDuplicates: true }));

  const claims = Array.from({ length: 5000 }, (_, i) => { const invoice = pick(invoices); const payer = pick(payers.filter((p) => p.tenantId === invoice.tenantId)); return { id: randomUUID(), tenantId: invoice.tenantId, patientId: invoice.patientId, invoiceId: invoice.id, payerId: payer.id, claimNumber: `CLM-${String(i + 1).padStart(8,'0')}`, status: faker.helpers.arrayElement(['SUBMITTED','ACCEPTED','DENIED','PAID','PARTIALLY_PAID'] as const), totalChargeMinor: invoice.totalMinor, allowedMinor: Math.round(invoice.totalMinor * 0.8), paidMinor: faker.number.int({ min: 0, max: Math.round(invoice.totalMinor * 0.8) }), currency: 'USD', submittedAt: dateBetween(-90,0) }; });
  await chunk(claims, 1000, (data) => prisma.insuranceClaim.createMany({ data, skipDuplicates: true }));
  const claimLines = claims.map((claim) => ({ id: randomUUID(), tenantId: claim.tenantId, claimId: claim.id, serviceCode: faker.helpers.arrayElement(['99213','99214','80053','85025','93000']), description: 'Healthcare service', chargeMinor: claim.totalChargeMinor, allowedMinor: claim.allowedMinor, paidMinor: claim.paidMinor }));
  await chunk(claimLines, 1000, (data) => prisma.claimLine.createMany({ data, skipDuplicates: true }));

  console.log(JSON.stringify({ tenants: tenants.length, doctors: doctors.length, patients: patients.length, appointments: appointments.length, prescriptions: prescriptions.length, invoices: invoices.length, claims: claims.length }, null, 2));
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(async () => prisma.$disconnect());
