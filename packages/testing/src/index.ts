import { faker } from '@faker-js/faker';

export function tenantFactory(overrides: Record<string, unknown> = {}) {
  return { name: faker.company.name(), slug: faker.helpers.slugify(faker.company.name()).toLowerCase(), type: 'CLINIC', isolationMode: 'SHARED_DATABASE', status: 'ACTIVE', ...overrides };
}

export function patientFactory(tenantId: string, overrides: Record<string, unknown> = {}) {
  const sex = faker.person.sexType();
  return {
    tenantId,
    firstName: faker.person.firstName(sex),
    lastName: faker.person.lastName(sex),
    gender: sex === 'male' ? 'MALE' : 'FEMALE',
    dateOfBirth: faker.date.birthdate({ min: 0, max: 95, mode: 'age' }),
    status: 'ACTIVE',
    address: { line1: faker.location.streetAddress(), city: faker.location.city(), state: faker.location.state(), postalCode: faker.location.zipCode(), country: 'US' },
    ...overrides,
  };
}

export function providerFactory(tenantId: string, facilityId: string, overrides: Record<string, unknown> = {}) {
  return {
    tenantId,
    facilityId,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    specialty: faker.helpers.arrayElement(['Family Medicine', 'Cardiology', 'Pediatrics', 'Internal Medicine', 'Dermatology', 'Orthopedics']),
    licenseNumber: faker.string.alphanumeric(12).toUpperCase(),
    npi: faker.string.numeric(10),
    status: 'ACTIVE',
    ...overrides,
  };
}
