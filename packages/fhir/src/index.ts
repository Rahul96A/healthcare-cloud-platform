export type FhirResource = Record<string, unknown> & { resourceType: string; id?: string };

function iso(date: Date | string | null | undefined): string | undefined {
  if (!date) return undefined;
  return new Date(date).toISOString();
}

export function toFhirPatient(patient: any, identifiers: any[] = [], contacts: any[] = []): FhirResource {
  return {
    resourceType: 'Patient',
    id: patient.id,
    identifier: identifiers.map((identifier) => ({ system: identifier.system, value: identifier.value, type: { text: identifier.type } })),
    active: patient.status !== 'INACTIVE',
    name: [{ use: 'official', family: patient.lastName, given: [patient.firstName, patient.middleName].filter(Boolean) }],
    telecom: contacts.map((contact) => ({ system: contact.type?.toLowerCase?.() ?? 'phone', value: contact.value, use: contact.use ?? 'home' })),
    gender: patient.gender?.toLowerCase?.(),
    birthDate: patient.dateOfBirth ? new Date(patient.dateOfBirth).toISOString().slice(0, 10) : undefined,
    address: patient.address ? [patient.address] : [],
    meta: { lastUpdated: iso(patient.updatedAt), tag: [{ system: 'urn:hcloud:tenant', code: patient.tenantId }] },
  };
}

export function toFhirPractitioner(provider: any): FhirResource {
  return {
    resourceType: 'Practitioner',
    id: provider.id,
    active: provider.status !== 'INACTIVE',
    identifier: [{ system: 'urn:hcloud:npi', value: provider.npi }].filter((item) => item.value),
    name: [{ family: provider.lastName, given: [provider.firstName] }],
    qualification: [{ code: { text: provider.specialty }, issuer: { display: provider.licenseNumber } }],
  };
}

export function toFhirEncounter(encounter: any): FhirResource {
  return {
    resourceType: 'Encounter',
    id: encounter.id,
    status: encounter.status?.toLowerCase?.() ?? 'unknown',
    class: { system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode', code: encounter.type ?? 'AMB' },
    subject: { reference: `Patient/${encounter.patientId}` },
    participant: encounter.providerId ? [{ individual: { reference: `Practitioner/${encounter.providerId}` } }] : [],
    period: { start: iso(encounter.startedAt), end: iso(encounter.endedAt) },
    reasonCode: encounter.reason ? [{ text: encounter.reason }] : [],
  };
}

export function toFhirObservation(vital: any): FhirResource {
  return {
    resourceType: 'Observation',
    id: vital.id,
    status: 'final',
    category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs' }] }],
    code: { text: vital.type },
    subject: { reference: `Patient/${vital.patientId}` },
    effectiveDateTime: iso(vital.recordedAt),
    valueQuantity: vital.value !== undefined ? { value: vital.value, unit: vital.unit } : undefined,
    component: vital.components ?? undefined,
  };
}

export function bundle(resources: FhirResource[]): FhirResource {
  return {
    resourceType: 'Bundle',
    type: 'searchset',
    total: resources.length,
    entry: resources.map((resource) => ({ fullUrl: `${resource.resourceType}/${resource.id}`, resource })),
  };
}
