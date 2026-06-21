export type FhirResource = Record<string, unknown> & {
    resourceType: string;
    id?: string;
};
export declare function toFhirPatient(patient: any, identifiers?: any[], contacts?: any[]): FhirResource;
export declare function toFhirPractitioner(provider: any): FhirResource;
export declare function toFhirEncounter(encounter: any): FhirResource;
export declare function toFhirObservation(vital: any): FhirResource;
export declare function bundle(resources: FhirResource[]): FhirResource;
