CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE EXTENSION IF NOT EXISTS citext;

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE EXTENSION IF NOT EXISTS vector;

DO $$ BEGIN CREATE TYPE "TenantType" AS ENUM ('HOSPITAL', 'CLINIC', 'MEDICAL_GROUP', 'LABORATORY', 'PHARMACY', 'INSURANCE_COMPANY'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "TenantIsolationMode" AS ENUM ('SHARED_DATABASE', 'SCHEMA_PER_TENANT', 'DATABASE_PER_TENANT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "TenantStatus" AS ENUM ('PROVISIONING', 'ACTIVE', 'SUSPENDED', 'ARCHIVED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "UserStatus" AS ENUM ('INVITED', 'ACTIVE', 'LOCKED', 'DISABLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER', 'UNKNOWN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "PatientStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DECEASED', 'MERGED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "EncounterStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED', 'ENTERED_IN_ERROR'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "AppointmentStatus" AS ENUM ('REQUESTED', 'BOOKED', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED', 'WAITLISTED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "AppointmentType" AS ENUM ('IN_PERSON', 'VIDEO', 'PHONE', 'HOME_VISIT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "PrescriptionStatus" AS ENUM ('DRAFT', 'ACTIVE', 'SIGNED', 'DISPENSED', 'CANCELLED', 'COMPLETED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "LabOrderStatus" AS ENUM ('DRAFT', 'ORDERED', 'SAMPLE_COLLECTED', 'IN_PROGRESS', 'RESULTED', 'APPROVED', 'CANCELLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'OPEN', 'PARTIALLY_PAID', 'PAID', 'VOID', 'OVERDUE', 'REFUNDED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "PaymentStatus" AS ENUM ('INITIATED', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "ClaimStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'ACCEPTED', 'REJECTED', 'DENIED', 'PAID', 'PARTIALLY_PAID', 'APPEALED', 'CLOSED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "DocumentStatus" AS ENUM ('UPLOADED', 'PROCESSING', 'CLASSIFIED', 'OCR_COMPLETE', 'VERIFIED', 'ARCHIVED', 'DELETED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "AiRunStatus" AS ENUM ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED', 'REQUIRES_REVIEW'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "OutboxStatus" AS ENUM ('PENDING', 'PUBLISHED', 'FAILED', 'DEAD_LETTER'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE "AuditAction" AS ENUM ('CREATE', 'READ', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'EXPORT', 'PRINT', 'BREAK_GLASS', 'AI_USE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "tenants" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "type" "TenantType" NOT NULL,
  "isolationMode" "TenantIsolationMode" DEFAULT 'SHARED_DATABASE' NOT NULL,
  "status" "TenantStatus" DEFAULT 'PROVISIONING' NOT NULL,
  "region" text DEFAULT 'eastus' NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("slug")
);

CREATE TABLE IF NOT EXISTS "tenant_domains" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "domain" text NOT NULL,
  "verified" boolean DEFAULT false NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("domain")
);

CREATE INDEX IF NOT EXISTS "tenant_domains_0_idx" ON "tenant_domains" ("tenantId", "verified");

CREATE TABLE IF NOT EXISTS "tenant_features" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "feature" text NOT NULL,
  "enabled" boolean DEFAULT true NOT NULL,
  "config" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "feature")
);

CREATE TABLE IF NOT EXISTS "facilities" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "name" text NOT NULL,
  "type" text NOT NULL,
  "npi" text,
  "taxId" text,
  "phone" text,
  "email" text,
  "address" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "timezone" text DEFAULT 'UTC' NOT NULL,
  "status" text DEFAULT 'ACTIVE' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "facilities_0_idx" ON "facilities" ("tenantId", "status", "name");

CREATE TABLE IF NOT EXISTS "departments" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "facilityId" uuid NOT NULL,
  "name" text NOT NULL,
  "specialty" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "departments_0_idx" ON "departments" ("tenantId", "facilityId", "name");

CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "email" text NOT NULL,
  "passwordHash" text,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "status" "UserStatus" DEFAULT 'INVITED' NOT NULL,
  "phone" text,
  "locale" text DEFAULT 'en-US' NOT NULL,
  "timezone" text DEFAULT 'UTC' NOT NULL,
  "lastLoginAt" timestamptz,
  "profile" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "email")
);

CREATE INDEX IF NOT EXISTS "users_0_idx" ON "users" ("tenantId", "status", "lastName");

CREATE TABLE IF NOT EXISTS "roles" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "name" text NOT NULL,
  "label" text NOT NULL,
  "system" boolean DEFAULT false NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "name")
);

CREATE TABLE IF NOT EXISTS "permissions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "name")
);

CREATE TABLE IF NOT EXISTS "user_roles" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "userId" uuid NOT NULL,
  "roleId" uuid NOT NULL,
  "facilityId" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "userId", "roleId", "facilityId")
);

CREATE INDEX IF NOT EXISTS "user_roles_0_idx" ON "user_roles" ("tenantId", "userId");

CREATE TABLE IF NOT EXISTS "role_permissions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "roleId" uuid NOT NULL,
  "permissionId" uuid NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "roleId", "permissionId")
);

CREATE TABLE IF NOT EXISTS "mfa_devices" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "userId" uuid NOT NULL,
  "type" text NOT NULL,
  "secretHash" text NOT NULL,
  "enabled" boolean DEFAULT false NOT NULL,
  "verifiedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "mfa_devices_0_idx" ON "mfa_devices" ("tenantId", "userId", "enabled");

CREATE TABLE IF NOT EXISTS "sso_connections" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "provider" text NOT NULL,
  "protocol" text NOT NULL,
  "issuer" text NOT NULL,
  "clientId" text NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "enabled" boolean DEFAULT true NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "provider")
);

CREATE TABLE IF NOT EXISTS "sessions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "userId" uuid NOT NULL,
  "tokenHash" text NOT NULL,
  "ipAddress" text,
  "userAgent" text,
  "expiresAt" timestamptz NOT NULL,
  "revokedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "sessions_0_idx" ON "sessions" ("tenantId", "userId", "expiresAt");

CREATE TABLE IF NOT EXISTS "providers" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "userId" uuid,
  "facilityId" uuid,
  "departmentId" uuid,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "specialty" text NOT NULL,
  "licenseNumber" text NOT NULL,
  "npi" text,
  "status" text DEFAULT 'ACTIVE' NOT NULL,
  "profile" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "providers_0_idx" ON "providers" ("tenantId", "facilityId", "specialty", "status");

CREATE INDEX IF NOT EXISTS "providers_1_idx" ON "providers" ("tenantId", "lastName");

CREATE TABLE IF NOT EXISTS "patients" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "facilityId" uuid,
  "mrn" text NOT NULL,
  "firstName" text NOT NULL,
  "middleName" text,
  "lastName" text NOT NULL,
  "dateOfBirth" date NOT NULL,
  "gender" "Gender" DEFAULT 'UNKNOWN' NOT NULL,
  "status" "PatientStatus" DEFAULT 'ACTIVE' NOT NULL,
  "phone" text,
  "email" text,
  "address" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "preferredLanguage" text DEFAULT 'en',
  "deceasedAt" timestamptz,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "mrn")
);

CREATE INDEX IF NOT EXISTS "patients_0_idx" ON "patients" ("tenantId", "lastName", "firstName");

CREATE INDEX IF NOT EXISTS "patients_1_idx" ON "patients" ("tenantId", "dateOfBirth");

CREATE TABLE IF NOT EXISTS "patient_identifiers" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "system" text NOT NULL,
  "type" text NOT NULL,
  "value" text NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "system", "value")
);

CREATE INDEX IF NOT EXISTS "patient_identifiers_0_idx" ON "patient_identifiers" ("tenantId", "patientId");

CREATE TABLE IF NOT EXISTS "patient_contacts" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "type" text NOT NULL,
  "value" text NOT NULL,
  "use" text,
  "verified" boolean DEFAULT false NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "patient_contacts_0_idx" ON "patient_contacts" ("tenantId", "patientId", "type");

CREATE TABLE IF NOT EXISTS "emergency_contacts" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "name" text NOT NULL,
  "relationship" text NOT NULL,
  "phone" text NOT NULL,
  "email" text,
  "priority" integer DEFAULT 1 NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "emergency_contacts_0_idx" ON "emergency_contacts" ("tenantId", "patientId", "priority");

CREATE TABLE IF NOT EXISTS "medical_histories" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "condition" text NOT NULL,
  "onsetDate" date,
  "resolvedDate" date,
  "notes" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "medical_histories_0_idx" ON "medical_histories" ("tenantId", "patientId", "condition");

CREATE TABLE IF NOT EXISTS "family_histories" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "relationship" text NOT NULL,
  "condition" text NOT NULL,
  "ageAtOnset" integer,
  "notes" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "family_histories_0_idx" ON "family_histories" ("tenantId", "patientId", "condition");

CREATE TABLE IF NOT EXISTS "allergies" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "allergen" text NOT NULL,
  "reaction" text NOT NULL,
  "severity" text NOT NULL,
  "status" text DEFAULT 'ACTIVE' NOT NULL,
  "recordedAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "allergies_0_idx" ON "allergies" ("tenantId", "patientId", "status");

CREATE TABLE IF NOT EXISTS "vaccinations" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "vaccine" text NOT NULL,
  "lotNumber" text,
  "administeredAt" date NOT NULL,
  "administeredBy" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "vaccinations_0_idx" ON "vaccinations" ("tenantId", "patientId", "administeredAt");

CREATE TABLE IF NOT EXISTS "vitals" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "type" text NOT NULL,
  "value" numeric(10,2),
  "unit" text,
  "components" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "recordedAt" timestamptz DEFAULT now() NOT NULL,
  "recordedById" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "vitals_0_idx" ON "vitals" ("tenantId", "patientId", "recordedAt");

CREATE TABLE IF NOT EXISTS "patient_flags" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "type" text NOT NULL,
  "label" text NOT NULL,
  "severity" text DEFAULT 'INFO' NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "patient_flags_0_idx" ON "patient_flags" ("tenantId", "patientId", "active");

CREATE TABLE IF NOT EXISTS "care_team_members" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "providerId" uuid,
  "userId" uuid,
  "role" text NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "care_team_members_0_idx" ON "care_team_members" ("tenantId", "patientId", "active");

CREATE TABLE IF NOT EXISTS "insurance_payers" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "name" text NOT NULL,
  "payerCode" text NOT NULL,
  "type" text NOT NULL,
  "ediConfig" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "payerCode")
);

CREATE TABLE IF NOT EXISTS "insurance_policies" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "payerId" uuid NOT NULL,
  "policyNumber" text NOT NULL,
  "groupNumber" text,
  "planName" text NOT NULL,
  "coverage" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "effectiveFrom" date NOT NULL,
  "effectiveTo" date,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "insurance_policies_0_idx" ON "insurance_policies" ("tenantId", "payerId", "policyNumber");

CREATE TABLE IF NOT EXISTS "patient_insurances" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "policyId" uuid NOT NULL,
  "memberId" text NOT NULL,
  "priority" integer DEFAULT 1 NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "patient_insurances_0_idx" ON "patient_insurances" ("tenantId", "patientId", "priority");

CREATE TABLE IF NOT EXISTS "encounters" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "providerId" uuid,
  "facilityId" uuid,
  "appointmentId" uuid,
  "type" text DEFAULT 'AMBULATORY' NOT NULL,
  "status" "EncounterStatus" DEFAULT 'PLANNED' NOT NULL,
  "reason" text,
  "startedAt" timestamptz,
  "endedAt" timestamptz,
  "signedAt" timestamptz,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "encounters_0_idx" ON "encounters" ("tenantId", "patientId", "createdAt");

CREATE INDEX IF NOT EXISTS "encounters_1_idx" ON "encounters" ("tenantId", "providerId", "status");

CREATE TABLE IF NOT EXISTS "diagnoses" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "codeSystem" text DEFAULT 'ICD-10' NOT NULL,
  "code" text NOT NULL,
  "description" text NOT NULL,
  "type" text DEFAULT 'PRIMARY' NOT NULL,
  "onsetDate" date,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "diagnoses_0_idx" ON "diagnoses" ("tenantId", "patientId", "code");

CREATE TABLE IF NOT EXISTS "conditions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "code" text NOT NULL,
  "display" text NOT NULL,
  "clinicalStatus" text DEFAULT 'ACTIVE' NOT NULL,
  "verificationStatus" text DEFAULT 'CONFIRMED' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "conditions_0_idx" ON "conditions" ("tenantId", "patientId", "clinicalStatus");

CREATE TABLE IF NOT EXISTS "clinical_notes" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "authorId" uuid,
  "type" text NOT NULL,
  "status" text DEFAULT 'DRAFT' NOT NULL,
  "title" text NOT NULL,
  "body" text NOT NULL,
  "version" integer DEFAULT 1 NOT NULL,
  "signedAt" timestamptz,
  "signedById" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "clinical_notes_0_idx" ON "clinical_notes" ("tenantId", "patientId", "createdAt");

CREATE INDEX IF NOT EXISTS "clinical_notes_1_idx" ON "clinical_notes" ("tenantId", "encounterId");

CREATE TABLE IF NOT EXISTS "clinical_note_versions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "noteId" uuid NOT NULL,
  "version" integer NOT NULL,
  "body" text NOT NULL,
  "status" text NOT NULL,
  "changedById" uuid,
  "changeReason" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "noteId", "version")
);

CREATE TABLE IF NOT EXISTS "soap_notes" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "clinicalNoteId" uuid NOT NULL,
  "subjective" text NOT NULL,
  "objective" text NOT NULL,
  "assessment" text NOT NULL,
  "plan" text NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "soap_notes_0_idx" ON "soap_notes" ("tenantId", "clinicalNoteId");

CREATE TABLE IF NOT EXISTS "progress_notes" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "encounterId" uuid NOT NULL,
  "note" text NOT NULL,
  "authorId" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "progress_notes_0_idx" ON "progress_notes" ("tenantId", "encounterId", "createdAt");

CREATE TABLE IF NOT EXISTS "drugs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "rxNormCode" text,
  "ndc" text,
  "name" text NOT NULL,
  "genericName" text,
  "form" text NOT NULL,
  "strength" text NOT NULL,
  "route" text NOT NULL,
  "controlledSubstanceSchedule" text,
  "active" boolean DEFAULT true NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "drugs_0_idx" ON "drugs" ("tenantId", "name");

CREATE TABLE IF NOT EXISTS "prescriptions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "providerId" uuid NOT NULL,
  "status" "PrescriptionStatus" DEFAULT 'DRAFT' NOT NULL,
  "sig" text,
  "signedAt" timestamptz,
  "validUntil" date,
  "pharmacyId" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "prescriptions_0_idx" ON "prescriptions" ("tenantId", "patientId", "status");

CREATE INDEX IF NOT EXISTS "prescriptions_1_idx" ON "prescriptions" ("tenantId", "providerId", "createdAt");

CREATE TABLE IF NOT EXISTS "prescription_items" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "prescriptionId" uuid NOT NULL,
  "drugId" uuid,
  "drugName" text NOT NULL,
  "dose" text NOT NULL,
  "route" text NOT NULL,
  "frequency" text NOT NULL,
  "quantity" numeric(10,2) NOT NULL,
  "refillsAllowed" integer DEFAULT 0 NOT NULL,
  "instructions" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "prescription_items_0_idx" ON "prescription_items" ("tenantId", "prescriptionId");

CREATE TABLE IF NOT EXISTS "refills" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "prescriptionId" uuid NOT NULL,
  "status" text DEFAULT 'REQUESTED' NOT NULL,
  "requestedAt" timestamptz DEFAULT now() NOT NULL,
  "approvedAt" timestamptz,
  "dispensedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "refills_0_idx" ON "refills" ("tenantId", "prescriptionId", "status");

CREATE TABLE IF NOT EXISTS "care_plans" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "title" text NOT NULL,
  "status" text DEFAULT 'ACTIVE' NOT NULL,
  "summary" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "care_plans_0_idx" ON "care_plans" ("tenantId", "patientId", "status");

CREATE TABLE IF NOT EXISTS "care_plan_goals" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "carePlanId" uuid NOT NULL,
  "description" text NOT NULL,
  "targetDate" date,
  "status" text DEFAULT 'ACTIVE' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "care_plan_goals_0_idx" ON "care_plan_goals" ("tenantId", "carePlanId", "status");

CREATE TABLE IF NOT EXISTS "care_plan_tasks" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "carePlanId" uuid NOT NULL,
  "title" text NOT NULL,
  "assignedToId" uuid,
  "dueAt" timestamptz,
  "status" text DEFAULT 'OPEN' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "care_plan_tasks_0_idx" ON "care_plan_tasks" ("tenantId", "carePlanId", "status");

CREATE TABLE IF NOT EXISTS "discharge_summaries" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid NOT NULL,
  "summary" text NOT NULL,
  "medications" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "followUp" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "signedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "discharge_summaries_0_idx" ON "discharge_summaries" ("tenantId", "patientId", "encounterId");

CREATE TABLE IF NOT EXISTS "imaging_reports" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "modality" text NOT NULL,
  "bodySite" text,
  "impression" text NOT NULL,
  "findings" text NOT NULL,
  "reportDate" timestamptz NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "imaging_reports_0_idx" ON "imaging_reports" ("tenantId", "patientId", "reportDate");

CREATE TABLE IF NOT EXISTS "availability_slots" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "providerId" uuid NOT NULL,
  "facilityId" uuid,
  "startsAt" timestamptz NOT NULL,
  "endsAt" timestamptz NOT NULL,
  "capacity" integer DEFAULT 1 NOT NULL,
  "booked" integer DEFAULT 0 NOT NULL,
  "type" "AppointmentType" DEFAULT 'IN_PERSON' NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "availability_slots_0_idx" ON "availability_slots" ("tenantId", "providerId", "startsAt", "endsAt");

CREATE TABLE IF NOT EXISTS "appointments" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "providerId" uuid NOT NULL,
  "facilityId" uuid,
  "type" "AppointmentType" DEFAULT 'IN_PERSON' NOT NULL,
  "status" "AppointmentStatus" DEFAULT 'BOOKED' NOT NULL,
  "startsAt" timestamptz NOT NULL,
  "endsAt" timestamptz NOT NULL,
  "reason" text,
  "recurrenceRule" text,
  "cancellationReason" text,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "appointments_0_idx" ON "appointments" ("tenantId", "providerId", "startsAt", "endsAt");

CREATE INDEX IF NOT EXISTS "appointments_1_idx" ON "appointments" ("tenantId", "patientId", "startsAt");

CREATE INDEX IF NOT EXISTS "appointments_2_idx" ON "appointments" ("tenantId", "status", "startsAt");

CREATE TABLE IF NOT EXISTS "appointment_status_history" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "appointmentId" uuid NOT NULL,
  "fromStatus" "AppointmentStatus",
  "toStatus" "AppointmentStatus" NOT NULL,
  "reason" text,
  "changedById" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "appointment_status_history_0_idx" ON "appointment_status_history" ("tenantId", "appointmentId", "createdAt");

CREATE TABLE IF NOT EXISTS "waitlist_entries" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "providerId" uuid,
  "preferredAfter" timestamptz,
  "preferredBefore" timestamptz,
  "reason" text,
  "status" text DEFAULT 'WAITING' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "waitlist_entries_0_idx" ON "waitlist_entries" ("tenantId", "status", "createdAt");

CREATE TABLE IF NOT EXISTS "telemedicine_sessions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "appointmentId" uuid,
  "patientId" uuid NOT NULL,
  "providerId" uuid NOT NULL,
  "status" text DEFAULT 'SCHEDULED' NOT NULL,
  "roomName" text NOT NULL,
  "startedAt" timestamptz,
  "endedAt" timestamptz,
  "summary" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "telemedicine_sessions_0_idx" ON "telemedicine_sessions" ("tenantId", "appointmentId");

CREATE INDEX IF NOT EXISTS "telemedicine_sessions_1_idx" ON "telemedicine_sessions" ("tenantId", "patientId", "createdAt");

CREATE TABLE IF NOT EXISTS "telemedicine_chat_messages" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "sessionId" uuid NOT NULL,
  "senderUserId" uuid,
  "message" text NOT NULL,
  "attachments" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "telemedicine_chat_messages_0_idx" ON "telemedicine_chat_messages" ("tenantId", "sessionId", "createdAt");

CREATE TABLE IF NOT EXISTS "telemedicine_files" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "sessionId" uuid NOT NULL,
  "documentId" uuid NOT NULL,
  "sharedById" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "telemedicine_files_0_idx" ON "telemedicine_files" ("tenantId", "sessionId");

CREATE TABLE IF NOT EXISTS "telemedicine_recordings" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "sessionId" uuid NOT NULL,
  "storageUri" text NOT NULL,
  "durationSeconds" integer,
  "status" text DEFAULT 'PROCESSING' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "telemedicine_recordings_0_idx" ON "telemedicine_recordings" ("tenantId", "sessionId", "status");

CREATE TABLE IF NOT EXISTS "pharmacy_inventory" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "facilityId" uuid,
  "drugId" uuid NOT NULL,
  "lotNumber" text,
  "quantityOnHand" numeric(12,2) NOT NULL,
  "reorderLevel" numeric(12,2) DEFAULT 0 NOT NULL,
  "expiresAt" date,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "pharmacy_inventory_0_idx" ON "pharmacy_inventory" ("tenantId", "facilityId", "drugId");

CREATE TABLE IF NOT EXISTS "dispense_events" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "prescriptionId" uuid NOT NULL,
  "inventoryId" uuid,
  "quantity" numeric(12,2) NOT NULL,
  "dispensedById" uuid,
  "dispensedAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "dispense_events_0_idx" ON "dispense_events" ("tenantId", "prescriptionId", "dispensedAt");

CREATE TABLE IF NOT EXISTS "medication_adherence_events" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "prescriptionId" uuid,
  "eventType" text NOT NULL,
  "eventAt" timestamptz NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "medication_adherence_events_0_idx" ON "medication_adherence_events" ("tenantId", "patientId", "eventAt");

CREATE TABLE IF NOT EXISTS "lab_tests" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "code" text NOT NULL,
  "name" text NOT NULL,
  "specimenType" text NOT NULL,
  "referenceRange" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "code")
);

CREATE TABLE IF NOT EXISTS "lab_orders" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "providerId" uuid,
  "status" "LabOrderStatus" DEFAULT 'ORDERED' NOT NULL,
  "priority" text DEFAULT 'ROUTINE' NOT NULL,
  "orderedAt" timestamptz DEFAULT now() NOT NULL,
  "diagnosisCodes" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "lab_orders_0_idx" ON "lab_orders" ("tenantId", "patientId", "orderedAt");

CREATE INDEX IF NOT EXISTS "lab_orders_1_idx" ON "lab_orders" ("tenantId", "status", "orderedAt");

CREATE TABLE IF NOT EXISTS "lab_order_items" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "labOrderId" uuid NOT NULL,
  "labTestId" uuid,
  "testCode" text NOT NULL,
  "testName" text NOT NULL,
  "status" text DEFAULT 'ORDERED' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "lab_order_items_0_idx" ON "lab_order_items" ("tenantId", "labOrderId", "status");

CREATE TABLE IF NOT EXISTS "lab_samples" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "labOrderId" uuid NOT NULL,
  "accessionNumber" text NOT NULL,
  "specimenType" text NOT NULL,
  "collectedAt" timestamptz,
  "collectedById" uuid,
  "status" text DEFAULT 'PENDING_COLLECTION' NOT NULL,
  "chainOfCustody" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "accessionNumber")
);

CREATE INDEX IF NOT EXISTS "lab_samples_0_idx" ON "lab_samples" ("tenantId", "labOrderId", "status");

CREATE TABLE IF NOT EXISTS "lab_results" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "labOrderId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "status" text DEFAULT 'PRELIMINARY' NOT NULL,
  "resultSummary" text,
  "resultedAt" timestamptz,
  "approvedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "lab_results_0_idx" ON "lab_results" ("tenantId", "patientId", "resultedAt");

CREATE INDEX IF NOT EXISTS "lab_results_1_idx" ON "lab_results" ("tenantId", "labOrderId");

CREATE TABLE IF NOT EXISTS "lab_result_values" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "labResultId" uuid NOT NULL,
  "testCode" text NOT NULL,
  "name" text NOT NULL,
  "value" text NOT NULL,
  "unit" text,
  "flag" text,
  "referenceRange" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "lab_result_values_0_idx" ON "lab_result_values" ("tenantId", "labResultId");

CREATE TABLE IF NOT EXISTS "lab_result_approvals" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "labResultId" uuid NOT NULL,
  "approvedById" uuid NOT NULL,
  "decision" text NOT NULL,
  "comments" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "lab_result_approvals_0_idx" ON "lab_result_approvals" ("tenantId", "labResultId", "createdAt");

CREATE TABLE IF NOT EXISTS "price_books" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "name" text NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "price_books_0_idx" ON "price_books" ("tenantId", "active");

CREATE TABLE IF NOT EXISTS "service_codes" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "code" text NOT NULL,
  "system" text NOT NULL,
  "description" text NOT NULL,
  "unitPriceMinor" integer NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "system", "code")
);

CREATE TABLE IF NOT EXISTS "invoices" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "encounterId" uuid,
  "invoiceNumber" text NOT NULL,
  "status" "InvoiceStatus" DEFAULT 'DRAFT' NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "subtotalMinor" integer DEFAULT 0 NOT NULL,
  "taxMinor" integer DEFAULT 0 NOT NULL,
  "totalMinor" integer DEFAULT 0 NOT NULL,
  "balanceMinor" integer DEFAULT 0 NOT NULL,
  "issuedAt" timestamptz,
  "dueAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "invoiceNumber")
);

CREATE INDEX IF NOT EXISTS "invoices_0_idx" ON "invoices" ("tenantId", "patientId", "status");

CREATE INDEX IF NOT EXISTS "invoices_1_idx" ON "invoices" ("tenantId", "status", "createdAt");

CREATE TABLE IF NOT EXISTS "invoice_lines" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "invoiceId" uuid NOT NULL,
  "serviceCodeId" uuid,
  "description" text NOT NULL,
  "quantity" numeric(10,2) NOT NULL,
  "unitPriceMinor" integer NOT NULL,
  "taxMinor" integer DEFAULT 0 NOT NULL,
  "totalMinor" integer NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "invoice_lines_0_idx" ON "invoice_lines" ("tenantId", "invoiceId");

CREATE TABLE IF NOT EXISTS "payments" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "invoiceId" uuid,
  "patientId" uuid,
  "status" "PaymentStatus" DEFAULT 'INITIATED' NOT NULL,
  "amountMinor" integer NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "method" text NOT NULL,
  "gatewayReference" text,
  "capturedAt" timestamptz,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "payments_0_idx" ON "payments" ("tenantId", "invoiceId", "status");

CREATE TABLE IF NOT EXISTS "refunds" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "paymentId" uuid NOT NULL,
  "amountMinor" integer NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "reason" text NOT NULL,
  "status" text DEFAULT 'REQUESTED' NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "refunds_0_idx" ON "refunds" ("tenantId", "paymentId", "status");

CREATE TABLE IF NOT EXISTS "eligibility_checks" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "payerId" uuid NOT NULL,
  "status" text NOT NULL,
  "request" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "response" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "checkedAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "eligibility_checks_0_idx" ON "eligibility_checks" ("tenantId", "patientId", "checkedAt");

CREATE TABLE IF NOT EXISTS "authorizations" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "payerId" uuid NOT NULL,
  "authorizationNumber" text,
  "status" text DEFAULT 'REQUESTED' NOT NULL,
  "serviceCodes" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "validFrom" date,
  "validTo" date,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "authorizations_0_idx" ON "authorizations" ("tenantId", "patientId", "status");

CREATE TABLE IF NOT EXISTS "insurance_claims" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "invoiceId" uuid,
  "payerId" uuid NOT NULL,
  "claimNumber" text NOT NULL,
  "status" "ClaimStatus" DEFAULT 'DRAFT' NOT NULL,
  "totalChargeMinor" integer DEFAULT 0 NOT NULL,
  "allowedMinor" integer DEFAULT 0 NOT NULL,
  "paidMinor" integer DEFAULT 0 NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "submittedAt" timestamptz,
  "adjudicatedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "claimNumber")
);

CREATE INDEX IF NOT EXISTS "insurance_claims_0_idx" ON "insurance_claims" ("tenantId", "payerId", "status", "submittedAt");

CREATE TABLE IF NOT EXISTS "claim_lines" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "claimId" uuid NOT NULL,
  "serviceCode" text NOT NULL,
  "description" text NOT NULL,
  "chargeMinor" integer NOT NULL,
  "allowedMinor" integer DEFAULT 0 NOT NULL,
  "paidMinor" integer DEFAULT 0 NOT NULL,
  "denialReason" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "claim_lines_0_idx" ON "claim_lines" ("tenantId", "claimId");

CREATE TABLE IF NOT EXISTS "claim_status_history" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "claimId" uuid NOT NULL,
  "fromStatus" "ClaimStatus",
  "toStatus" "ClaimStatus" NOT NULL,
  "reason" text,
  "payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "claim_status_history_0_idx" ON "claim_status_history" ("tenantId", "claimId", "createdAt");

CREATE TABLE IF NOT EXISTS "documents" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid,
  "encounterId" uuid,
  "name" text NOT NULL,
  "mimeType" text NOT NULL,
  "sizeBytes" integer NOT NULL,
  "blobUri" text NOT NULL,
  "status" "DocumentStatus" DEFAULT 'UPLOADED' NOT NULL,
  "classification" text,
  "checksumSha256" text NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "documents_0_idx" ON "documents" ("tenantId", "patientId", "createdAt");

CREATE INDEX IF NOT EXISTS "documents_1_idx" ON "documents" ("tenantId", "status", "createdAt");

CREATE TABLE IF NOT EXISTS "document_versions" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "documentId" uuid NOT NULL,
  "version" integer NOT NULL,
  "blobUri" text NOT NULL,
  "checksumSha256" text NOT NULL,
  "createdById" uuid,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "documentId", "version")
);

CREATE TABLE IF NOT EXISTS "ocr_results" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "documentId" uuid NOT NULL,
  "engine" text NOT NULL,
  "text" text NOT NULL,
  "structured" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "confidence" numeric(5,4),
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ocr_results_0_idx" ON "ocr_results" ("tenantId", "documentId");

CREATE TABLE IF NOT EXISTS "ai_agents" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "graph" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "enabled" boolean DEFAULT true NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "name")
);

CREATE TABLE IF NOT EXISTS "ai_runs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid,
  "agentId" uuid,
  "feature" text NOT NULL,
  "provider" text NOT NULL,
  "model" text NOT NULL,
  "status" "AiRunStatus" DEFAULT 'QUEUED' NOT NULL,
  "inputHash" text NOT NULL,
  "outputHash" text,
  "humanReviewRequired" boolean DEFAULT true NOT NULL,
  "reviewedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_runs_0_idx" ON "ai_runs" ("tenantId", "patientId", "createdAt");

CREATE INDEX IF NOT EXISTS "ai_runs_1_idx" ON "ai_runs" ("tenantId", "feature", "status");

CREATE TABLE IF NOT EXISTS "ai_prompt_messages" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "aiRunId" uuid NOT NULL,
  "role" text NOT NULL,
  "contentEncrypted" text NOT NULL,
  "tokenCount" integer,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_prompt_messages_0_idx" ON "ai_prompt_messages" ("tenantId", "aiRunId");

CREATE TABLE IF NOT EXISTS "ai_outputs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "aiRunId" uuid NOT NULL,
  "contentEncrypted" text NOT NULL,
  "structured" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_outputs_0_idx" ON "ai_outputs" ("tenantId", "aiRunId");

CREATE TABLE IF NOT EXISTS "ai_citations" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "aiRunId" uuid NOT NULL,
  "sourceType" text NOT NULL,
  "sourceId" text NOT NULL,
  "title" text NOT NULL,
  "snippet" text NOT NULL,
  "score" numeric(8,6),
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ai_citations_0_idx" ON "ai_citations" ("tenantId", "aiRunId");

CREATE TABLE IF NOT EXISTS "embedding_documents" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "title" text NOT NULL,
  "sourceType" text NOT NULL,
  "sourceId" text NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "embedding_documents_0_idx" ON "embedding_documents" ("tenantId", "sourceType", "sourceId");

CREATE TABLE IF NOT EXISTS "embedding_chunks" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "documentId" uuid NOT NULL,
  "chunkIndex" integer NOT NULL,
  "content" text NOT NULL,
  "embedding" vector(1536),
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "documentId", "chunkIndex")
);

CREATE TABLE IF NOT EXISTS "risk_scores" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "patientId" uuid NOT NULL,
  "scoreType" text NOT NULL,
  "score" numeric(8,6) NOT NULL,
  "riskLevel" text NOT NULL,
  "features" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "modelVersion" text NOT NULL,
  "calculatedAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "risk_scores_0_idx" ON "risk_scores" ("tenantId", "scoreType", "calculatedAt");

CREATE INDEX IF NOT EXISTS "risk_scores_1_idx" ON "risk_scores" ("tenantId", "patientId", "scoreType");

CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "actorUserId" uuid,
  "patientId" uuid,
  "action" "AuditAction" NOT NULL,
  "resourceType" text NOT NULL,
  "resourceId" text,
  "ipAddress" text,
  "userAgent" text,
  "purposeOfUse" text,
  "breakGlass" boolean DEFAULT false NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "occurredAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "audit_logs_0_idx" ON "audit_logs" ("tenantId", "actorUserId", "occurredAt");

CREATE INDEX IF NOT EXISTS "audit_logs_1_idx" ON "audit_logs" ("tenantId", "patientId", "occurredAt");

CREATE TABLE IF NOT EXISTS "phi_access_logs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "actorUserId" uuid,
  "patientId" uuid NOT NULL,
  "resourceType" text NOT NULL,
  "resourceId" text NOT NULL,
  "purposeOfUse" text NOT NULL,
  "accessType" text NOT NULL,
  "lawfulBasis" text,
  "occurredAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "phi_access_logs_0_idx" ON "phi_access_logs" ("tenantId", "patientId", "occurredAt");

CREATE INDEX IF NOT EXISTS "phi_access_logs_1_idx" ON "phi_access_logs" ("tenantId", "actorUserId", "occurredAt");

CREATE TABLE IF NOT EXISTS "security_events" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "severity" text NOT NULL,
  "category" text NOT NULL,
  "actorUserId" uuid,
  "sourceIp" text,
  "message" text NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "resolvedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "security_events_0_idx" ON "security_events" ("tenantId", "severity", "createdAt");

CREATE TABLE IF NOT EXISTS "event_store" (
  "id" uuid NOT NULL,
  "tenantId" uuid NOT NULL,
  "aggregateType" text NOT NULL,
  "aggregateId" text NOT NULL,
  "aggregateVersion" integer NOT NULL,
  "eventType" text NOT NULL,
  "payload" jsonb NOT NULL,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "occurredAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "aggregateType", "aggregateId", "aggregateVersion")
);

CREATE INDEX IF NOT EXISTS "event_store_0_idx" ON "event_store" ("tenantId", "eventType", "occurredAt");

CREATE TABLE IF NOT EXISTS "outbox_events" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "eventType" text NOT NULL,
  "aggregateType" text,
  "aggregateId" text,
  "payload" jsonb NOT NULL,
  "headers" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "status" "OutboxStatus" DEFAULT 'PENDING' NOT NULL,
  "attempts" integer DEFAULT 0 NOT NULL,
  "availableAt" timestamptz DEFAULT now() NOT NULL,
  "publishedAt" timestamptz,
  "lastError" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "outbox_events_0_idx" ON "outbox_events" ("tenantId", "status", "availableAt");

CREATE TABLE IF NOT EXISTS "inbox_events" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "source" text NOT NULL,
  "messageId" text NOT NULL,
  "processedAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "source", "messageId")
);

CREATE TABLE IF NOT EXISTS "saga_instances" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "sagaType" text NOT NULL,
  "correlationId" text NOT NULL,
  "status" text DEFAULT 'RUNNING' NOT NULL,
  "state" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "startedAt" timestamptz DEFAULT now() NOT NULL,
  "completedAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "sagaType", "correlationId")
);

CREATE INDEX IF NOT EXISTS "saga_instances_0_idx" ON "saga_instances" ("tenantId", "status", "updatedAt");

CREATE TABLE IF NOT EXISTS "saga_steps" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "sagaInstanceId" uuid NOT NULL,
  "stepName" text NOT NULL,
  "status" text NOT NULL,
  "payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "error" text,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "saga_steps_0_idx" ON "saga_steps" ("tenantId", "sagaInstanceId", "createdAt");

CREATE TABLE IF NOT EXISTS "projection_offsets" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "projectionName" text NOT NULL,
  "lastEventId" text,
  "lastOccurredAt" timestamptz,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "projectionName")
);

CREATE TABLE IF NOT EXISTS "notification_templates" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "name" text NOT NULL,
  "channel" text NOT NULL,
  "subject" text,
  "body" text NOT NULL,
  "variables" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "active" boolean DEFAULT true NOT NULL,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id"),
  UNIQUE ("tenantId", "name", "channel")
);

CREATE TABLE IF NOT EXISTS "notification_events" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "tenantId" uuid NOT NULL,
  "recipientUserId" uuid,
  "patientId" uuid,
  "channel" text NOT NULL,
  "destination" text NOT NULL,
  "subject" text,
  "body" text NOT NULL,
  "status" text DEFAULT 'QUEUED' NOT NULL,
  "providerReference" text,
  "metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "sentAt" timestamptz,
  "createdAt" timestamptz DEFAULT now() NOT NULL,
  "updatedAt" timestamptz DEFAULT now() NOT NULL,
  "deletedAt" timestamptz,
  PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "notification_events_0_idx" ON "notification_events" ("tenantId", "status", "createdAt");


CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW."updatedAt" = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION enforce_tenant_id()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."tenantId" IS NULL THEN
    RAISE EXCEPTION 'tenantId is required';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION generate_mrn(p_tenant_id uuid)
RETURNS text LANGUAGE plpgsql AS $$
DECLARE next_value bigint;
BEGIN
  SELECT count(*) + 1 INTO next_value FROM patients WHERE "tenantId" = p_tenant_id;
  RETURN 'MRN-' || substr(p_tenant_id::text, 1, 8) || '-' || lpad(next_value::text, 8, '0');
END;
$$;

CREATE OR REPLACE FUNCTION audit_row_change()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO audit_logs("tenantId", action, "resourceType", "resourceId", metadata, "occurredAt")
    VALUES(NEW."tenantId", 'CREATE', TG_TABLE_NAME, NEW.id::text, jsonb_build_object('row', to_jsonb(NEW)), now());
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO audit_logs("tenantId", action, "resourceType", "resourceId", metadata, "occurredAt")
    VALUES(NEW."tenantId", 'UPDATE', TG_TABLE_NAME, NEW.id::text, jsonb_build_object('before', to_jsonb(OLD), 'after', to_jsonb(NEW)), now());
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO audit_logs("tenantId", action, "resourceType", "resourceId", metadata, "occurredAt")
    VALUES(OLD."tenantId", 'DELETE', TG_TABLE_NAME, OLD.id::text, jsonb_build_object('row', to_jsonb(OLD)), now());
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION notify_outbox_event()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM pg_notify('outbox_events', NEW.id::text);
  RETURN NEW;
END;
$$;

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename NOT IN ('_prisma_migrations', 'tenants') LOOP
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = r.tablename AND column_name = 'tenantId') THEN
      EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', r.tablename);
      EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', r.tablename);
      EXECUTE format('CREATE POLICY tenant_isolation ON %I USING ("tenantId"::text = current_setting(''app.tenant_id'', true)) WITH CHECK ("tenantId"::text = current_setting(''app.tenant_id'', true))', r.tablename);
      EXECUTE format('DROP TRIGGER IF EXISTS %I_tenant_guard ON %I', r.tablename, r.tablename);
      EXECUTE format('CREATE TRIGGER %I_tenant_guard BEFORE INSERT OR UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION enforce_tenant_id()', r.tablename, r.tablename);
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = r.tablename AND column_name = 'updatedAt') THEN
      EXECUTE format('DROP TRIGGER IF EXISTS %I_set_updated_at ON %I', r.tablename, r.tablename);
      EXECUTE format('CREATE TRIGGER %I_set_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', r.tablename, r.tablename);
    END IF;
  END LOOP;
END $$;

DROP TRIGGER IF EXISTS outbox_notify_trigger ON outbox_events;
CREATE TRIGGER outbox_notify_trigger AFTER INSERT ON outbox_events FOR EACH ROW EXECUTE FUNCTION notify_outbox_event();

CREATE INDEX IF NOT EXISTS patients_name_trgm_idx ON patients USING gin ((("firstName" || ' ' || "lastName")) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS patients_mrn_trgm_idx ON patients USING gin (mrn gin_trgm_ops);
CREATE INDEX IF NOT EXISTS clinical_notes_body_trgm_idx ON clinical_notes USING gin (body gin_trgm_ops);
CREATE INDEX IF NOT EXISTS documents_name_trgm_idx ON documents USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS embedding_chunks_vector_idx ON embedding_chunks USING hnsw (embedding vector_cosine_ops);

DROP MATERIALIZED VIEW IF EXISTS mv_patient_360;
CREATE MATERIALIZED VIEW mv_patient_360 AS
SELECT
  p."tenantId" AS tenant_id,
  p.id AS patient_id,
  p.mrn,
  p."firstName" AS first_name,
  p."lastName" AS last_name,
  p."dateOfBirth" AS date_of_birth,
  p.gender,
  p.status,
  count(DISTINCT e.id) AS encounter_count,
  count(DISTINCT a.id) AS allergy_count,
  count(DISTINCT pr.id) AS active_prescription_count,
  max(v."recordedAt") AS last_vital_at,
  max(en."createdAt") AS last_encounter_at
FROM patients p
LEFT JOIN encounters en ON en."tenantId" = p."tenantId" AND en."patientId" = p.id AND en."deletedAt" IS NULL
LEFT JOIN allergies a ON a."tenantId" = p."tenantId" AND a."patientId" = p.id AND a.status = 'ACTIVE' AND a."deletedAt" IS NULL
LEFT JOIN prescriptions pr ON pr."tenantId" = p."tenantId" AND pr."patientId" = p.id AND pr.status IN ('ACTIVE', 'SIGNED') AND pr."deletedAt" IS NULL
LEFT JOIN vitals v ON v."tenantId" = p."tenantId" AND v."patientId" = p.id AND v."deletedAt" IS NULL
LEFT JOIN encounters e ON e."tenantId" = p."tenantId" AND e."patientId" = p.id AND e."deletedAt" IS NULL
WHERE p."deletedAt" IS NULL
GROUP BY p."tenantId", p.id;
CREATE UNIQUE INDEX IF NOT EXISTS mv_patient_360_idx ON mv_patient_360(tenant_id, patient_id);

DROP MATERIALIZED VIEW IF EXISTS mv_revenue_daily;
CREATE MATERIALIZED VIEW mv_revenue_daily AS
SELECT "tenantId" AS tenant_id, date_trunc('day', "createdAt") AS day, currency, sum("totalMinor") AS invoice_total_minor, sum("balanceMinor") AS balance_minor, count(*) AS invoice_count
FROM invoices WHERE "deletedAt" IS NULL GROUP BY "tenantId", date_trunc('day', "createdAt"), currency;

DROP MATERIALIZED VIEW IF EXISTS mv_claims_aging;
CREATE MATERIALIZED VIEW mv_claims_aging AS
SELECT "tenantId" AS tenant_id, "payerId" AS payer_id, status, count(*) AS claim_count, sum("totalChargeMinor") AS total_charge_minor, avg(extract(epoch from (now() - "createdAt")) / 86400) AS avg_age_days
FROM insurance_claims WHERE "deletedAt" IS NULL GROUP BY "tenantId", "payerId", status;

DROP MATERIALIZED VIEW IF EXISTS mv_appointment_utilization;
CREATE MATERIALIZED VIEW mv_appointment_utilization AS
SELECT "tenantId" AS tenant_id, "providerId" AS provider_id, date_trunc('day', "startsAt") AS day, count(*) AS appointments, count(*) FILTER (WHERE status = 'NO_SHOW') AS no_shows, count(*) FILTER (WHERE status = 'COMPLETED') AS completed
FROM appointments WHERE "deletedAt" IS NULL GROUP BY "tenantId", "providerId", date_trunc('day', "startsAt");

CREATE OR REPLACE PROCEDURE refresh_patient_360(p_tenant_id uuid)
LANGUAGE plpgsql AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_patient_360;
END;
$$;

CREATE OR REPLACE PROCEDURE refresh_operational_views()
LANGUAGE plpgsql AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY mv_patient_360;
  REFRESH MATERIALIZED VIEW mv_revenue_daily;
  REFRESH MATERIALIZED VIEW mv_claims_aging;
  REFRESH MATERIALIZED VIEW mv_appointment_utilization;
END;
$$;

