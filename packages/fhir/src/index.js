"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toFhirPatient = toFhirPatient;
exports.toFhirPractitioner = toFhirPractitioner;
exports.toFhirEncounter = toFhirEncounter;
exports.toFhirObservation = toFhirObservation;
exports.bundle = bundle;
function iso(date) {
    if (!date)
        return undefined;
    return new Date(date).toISOString();
}
function toFhirPatient(patient, identifiers = [], contacts = []) {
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
function toFhirPractitioner(provider) {
    return {
        resourceType: 'Practitioner',
        id: provider.id,
        active: provider.status !== 'INACTIVE',
        identifier: [{ system: 'urn:hcloud:npi', value: provider.npi }].filter((item) => item.value),
        name: [{ family: provider.lastName, given: [provider.firstName] }],
        qualification: [{ code: { text: provider.specialty }, issuer: { display: provider.licenseNumber } }],
    };
}
function toFhirEncounter(encounter) {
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
function toFhirObservation(vital) {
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
function bundle(resources) {
    return {
        resourceType: 'Bundle',
        type: 'searchset',
        total: resources.length,
        entry: resources.map((resource) => ({ fullUrl: `${resource.resourceType}/${resource.id}`, resource })),
    };
}
//# sourceMappingURL=index.js.map