-- DropIndex
DROP INDEX "clinical_notes_body_trgm_idx";

-- DropIndex
DROP INDEX "documents_name_trgm_idx";

-- DropIndex
DROP INDEX "embedding_chunks_vector_idx";

-- DropIndex
DROP INDEX "patients_mrn_trgm_idx";

-- AlterTable
ALTER TABLE "ai_agents" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_citations" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_outputs" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_prompt_messages" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ai_runs" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "allergies" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "appointment_status_history" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "appointments" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "audit_logs" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "authorizations" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "availability_slots" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "care_plan_goals" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "care_plan_tasks" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "care_plans" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "care_team_members" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "claim_lines" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "claim_status_history" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "clinical_note_versions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "clinical_notes" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "conditions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "departments" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "diagnoses" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "discharge_summaries" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "dispense_events" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "document_versions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "documents" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "drugs" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "eligibility_checks" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "embedding_chunks" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "embedding_documents" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "emergency_contacts" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "encounters" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "event_store" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "facilities" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "family_histories" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "imaging_reports" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "inbox_events" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "insurance_claims" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "insurance_payers" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "insurance_policies" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "invoice_lines" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "invoices" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "lab_order_items" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "lab_orders" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "lab_result_approvals" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "lab_result_values" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "lab_results" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "lab_samples" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "lab_tests" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "medical_histories" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "medication_adherence_events" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "mfa_devices" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "notification_events" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "notification_templates" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "ocr_results" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "outbox_events" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "patient_contacts" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "patient_flags" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "patient_identifiers" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "patient_insurances" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "patients" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "payments" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "permissions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "pharmacy_inventory" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "phi_access_logs" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "prescription_items" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "prescriptions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "price_books" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "progress_notes" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "projection_offsets" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "providers" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "refills" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "refunds" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "risk_scores" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "role_permissions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "roles" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "saga_instances" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "saga_steps" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "security_events" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "service_codes" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "sessions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "soap_notes" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "sso_connections" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "telemedicine_chat_messages" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "telemedicine_files" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "telemedicine_recordings" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "telemedicine_sessions" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "tenant_domains" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "tenant_features" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "tenants" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "user_roles" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "vaccinations" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "vitals" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "waitlist_entries" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- RenameIndex
ALTER INDEX "ai_citations_0_idx" RENAME TO "ai_citations_tenantId_aiRunId_idx";

-- RenameIndex
ALTER INDEX "ai_outputs_0_idx" RENAME TO "ai_outputs_tenantId_aiRunId_idx";

-- RenameIndex
ALTER INDEX "ai_prompt_messages_0_idx" RENAME TO "ai_prompt_messages_tenantId_aiRunId_idx";

-- RenameIndex
ALTER INDEX "ai_runs_0_idx" RENAME TO "ai_runs_tenantId_patientId_createdAt_idx";

-- RenameIndex
ALTER INDEX "ai_runs_1_idx" RENAME TO "ai_runs_tenantId_feature_status_idx";

-- RenameIndex
ALTER INDEX "allergies_0_idx" RENAME TO "allergies_tenantId_patientId_status_idx";

-- RenameIndex
ALTER INDEX "appointment_status_history_0_idx" RENAME TO "appointment_status_history_tenantId_appointmentId_createdAt_idx";

-- RenameIndex
ALTER INDEX "appointments_0_idx" RENAME TO "appointments_tenantId_providerId_startsAt_endsAt_idx";

-- RenameIndex
ALTER INDEX "appointments_1_idx" RENAME TO "appointments_tenantId_patientId_startsAt_idx";

-- RenameIndex
ALTER INDEX "appointments_2_idx" RENAME TO "appointments_tenantId_status_startsAt_idx";

-- RenameIndex
ALTER INDEX "audit_logs_0_idx" RENAME TO "audit_logs_tenantId_actorUserId_occurredAt_idx";

-- RenameIndex
ALTER INDEX "audit_logs_1_idx" RENAME TO "audit_logs_tenantId_patientId_occurredAt_idx";

-- RenameIndex
ALTER INDEX "authorizations_0_idx" RENAME TO "authorizations_tenantId_patientId_status_idx";

-- RenameIndex
ALTER INDEX "availability_slots_0_idx" RENAME TO "availability_slots_tenantId_providerId_startsAt_endsAt_idx";

-- RenameIndex
ALTER INDEX "care_plan_goals_0_idx" RENAME TO "care_plan_goals_tenantId_carePlanId_status_idx";

-- RenameIndex
ALTER INDEX "care_plan_tasks_0_idx" RENAME TO "care_plan_tasks_tenantId_carePlanId_status_idx";

-- RenameIndex
ALTER INDEX "care_plans_0_idx" RENAME TO "care_plans_tenantId_patientId_status_idx";

-- RenameIndex
ALTER INDEX "care_team_members_0_idx" RENAME TO "care_team_members_tenantId_patientId_active_idx";

-- RenameIndex
ALTER INDEX "claim_lines_0_idx" RENAME TO "claim_lines_tenantId_claimId_idx";

-- RenameIndex
ALTER INDEX "claim_status_history_0_idx" RENAME TO "claim_status_history_tenantId_claimId_createdAt_idx";

-- RenameIndex
ALTER INDEX "clinical_notes_0_idx" RENAME TO "clinical_notes_tenantId_patientId_createdAt_idx";

-- RenameIndex
ALTER INDEX "clinical_notes_1_idx" RENAME TO "clinical_notes_tenantId_encounterId_idx";

-- RenameIndex
ALTER INDEX "conditions_0_idx" RENAME TO "conditions_tenantId_patientId_clinicalStatus_idx";

-- RenameIndex
ALTER INDEX "departments_0_idx" RENAME TO "departments_tenantId_facilityId_name_idx";

-- RenameIndex
ALTER INDEX "diagnoses_0_idx" RENAME TO "diagnoses_tenantId_patientId_code_idx";

-- RenameIndex
ALTER INDEX "discharge_summaries_0_idx" RENAME TO "discharge_summaries_tenantId_patientId_encounterId_idx";

-- RenameIndex
ALTER INDEX "dispense_events_0_idx" RENAME TO "dispense_events_tenantId_prescriptionId_dispensedAt_idx";

-- RenameIndex
ALTER INDEX "documents_0_idx" RENAME TO "documents_tenantId_patientId_createdAt_idx";

-- RenameIndex
ALTER INDEX "documents_1_idx" RENAME TO "documents_tenantId_status_createdAt_idx";

-- RenameIndex
ALTER INDEX "drugs_0_idx" RENAME TO "drugs_tenantId_name_idx";

-- RenameIndex
ALTER INDEX "eligibility_checks_0_idx" RENAME TO "eligibility_checks_tenantId_patientId_checkedAt_idx";

-- RenameIndex
ALTER INDEX "embedding_documents_0_idx" RENAME TO "embedding_documents_tenantId_sourceType_sourceId_idx";

-- RenameIndex
ALTER INDEX "emergency_contacts_0_idx" RENAME TO "emergency_contacts_tenantId_patientId_priority_idx";

-- RenameIndex
ALTER INDEX "encounters_0_idx" RENAME TO "encounters_tenantId_patientId_createdAt_idx";

-- RenameIndex
ALTER INDEX "encounters_1_idx" RENAME TO "encounters_tenantId_providerId_status_idx";

-- RenameIndex
ALTER INDEX "event_store_0_idx" RENAME TO "event_store_tenantId_eventType_occurredAt_idx";

-- RenameIndex
ALTER INDEX "facilities_0_idx" RENAME TO "facilities_tenantId_status_name_idx";

-- RenameIndex
ALTER INDEX "family_histories_0_idx" RENAME TO "family_histories_tenantId_patientId_condition_idx";

-- RenameIndex
ALTER INDEX "imaging_reports_0_idx" RENAME TO "imaging_reports_tenantId_patientId_reportDate_idx";

-- RenameIndex
ALTER INDEX "insurance_claims_0_idx" RENAME TO "insurance_claims_tenantId_payerId_status_submittedAt_idx";

-- RenameIndex
ALTER INDEX "insurance_policies_0_idx" RENAME TO "insurance_policies_tenantId_payerId_policyNumber_idx";

-- RenameIndex
ALTER INDEX "invoice_lines_0_idx" RENAME TO "invoice_lines_tenantId_invoiceId_idx";

-- RenameIndex
ALTER INDEX "invoices_0_idx" RENAME TO "invoices_tenantId_patientId_status_idx";

-- RenameIndex
ALTER INDEX "invoices_1_idx" RENAME TO "invoices_tenantId_status_createdAt_idx";

-- RenameIndex
ALTER INDEX "lab_order_items_0_idx" RENAME TO "lab_order_items_tenantId_labOrderId_status_idx";

-- RenameIndex
ALTER INDEX "lab_orders_0_idx" RENAME TO "lab_orders_tenantId_patientId_orderedAt_idx";

-- RenameIndex
ALTER INDEX "lab_orders_1_idx" RENAME TO "lab_orders_tenantId_status_orderedAt_idx";

-- RenameIndex
ALTER INDEX "lab_result_approvals_0_idx" RENAME TO "lab_result_approvals_tenantId_labResultId_createdAt_idx";

-- RenameIndex
ALTER INDEX "lab_result_values_0_idx" RENAME TO "lab_result_values_tenantId_labResultId_idx";

-- RenameIndex
ALTER INDEX "lab_results_0_idx" RENAME TO "lab_results_tenantId_patientId_resultedAt_idx";

-- RenameIndex
ALTER INDEX "lab_results_1_idx" RENAME TO "lab_results_tenantId_labOrderId_idx";

-- RenameIndex
ALTER INDEX "lab_samples_0_idx" RENAME TO "lab_samples_tenantId_labOrderId_status_idx";

-- RenameIndex
ALTER INDEX "medical_histories_0_idx" RENAME TO "medical_histories_tenantId_patientId_condition_idx";

-- RenameIndex
ALTER INDEX "medication_adherence_events_0_idx" RENAME TO "medication_adherence_events_tenantId_patientId_eventAt_idx";

-- RenameIndex
ALTER INDEX "mfa_devices_0_idx" RENAME TO "mfa_devices_tenantId_userId_enabled_idx";

-- RenameIndex
ALTER INDEX "notification_events_0_idx" RENAME TO "notification_events_tenantId_status_createdAt_idx";

-- RenameIndex
ALTER INDEX "ocr_results_0_idx" RENAME TO "ocr_results_tenantId_documentId_idx";

-- RenameIndex
ALTER INDEX "outbox_events_0_idx" RENAME TO "outbox_events_tenantId_status_availableAt_idx";

-- RenameIndex
ALTER INDEX "patient_contacts_0_idx" RENAME TO "patient_contacts_tenantId_patientId_type_idx";

-- RenameIndex
ALTER INDEX "patient_flags_0_idx" RENAME TO "patient_flags_tenantId_patientId_active_idx";

-- RenameIndex
ALTER INDEX "patient_identifiers_0_idx" RENAME TO "patient_identifiers_tenantId_patientId_idx";

-- RenameIndex
ALTER INDEX "patient_insurances_0_idx" RENAME TO "patient_insurances_tenantId_patientId_priority_idx";

-- RenameIndex
ALTER INDEX "patients_0_idx" RENAME TO "patients_tenantId_lastName_firstName_idx";

-- RenameIndex
ALTER INDEX "patients_1_idx" RENAME TO "patients_tenantId_dateOfBirth_idx";

-- RenameIndex
ALTER INDEX "payments_0_idx" RENAME TO "payments_tenantId_invoiceId_status_idx";

-- RenameIndex
ALTER INDEX "pharmacy_inventory_0_idx" RENAME TO "pharmacy_inventory_tenantId_facilityId_drugId_idx";

-- RenameIndex
ALTER INDEX "phi_access_logs_0_idx" RENAME TO "phi_access_logs_tenantId_patientId_occurredAt_idx";

-- RenameIndex
ALTER INDEX "phi_access_logs_1_idx" RENAME TO "phi_access_logs_tenantId_actorUserId_occurredAt_idx";

-- RenameIndex
ALTER INDEX "prescription_items_0_idx" RENAME TO "prescription_items_tenantId_prescriptionId_idx";

-- RenameIndex
ALTER INDEX "prescriptions_0_idx" RENAME TO "prescriptions_tenantId_patientId_status_idx";

-- RenameIndex
ALTER INDEX "prescriptions_1_idx" RENAME TO "prescriptions_tenantId_providerId_createdAt_idx";

-- RenameIndex
ALTER INDEX "price_books_0_idx" RENAME TO "price_books_tenantId_active_idx";

-- RenameIndex
ALTER INDEX "progress_notes_0_idx" RENAME TO "progress_notes_tenantId_encounterId_createdAt_idx";

-- RenameIndex
ALTER INDEX "providers_0_idx" RENAME TO "providers_tenantId_facilityId_specialty_status_idx";

-- RenameIndex
ALTER INDEX "providers_1_idx" RENAME TO "providers_tenantId_lastName_idx";

-- RenameIndex
ALTER INDEX "refills_0_idx" RENAME TO "refills_tenantId_prescriptionId_status_idx";

-- RenameIndex
ALTER INDEX "refunds_0_idx" RENAME TO "refunds_tenantId_paymentId_status_idx";

-- RenameIndex
ALTER INDEX "risk_scores_0_idx" RENAME TO "risk_scores_tenantId_scoreType_calculatedAt_idx";

-- RenameIndex
ALTER INDEX "risk_scores_1_idx" RENAME TO "risk_scores_tenantId_patientId_scoreType_idx";

-- RenameIndex
ALTER INDEX "saga_instances_0_idx" RENAME TO "saga_instances_tenantId_status_updatedAt_idx";

-- RenameIndex
ALTER INDEX "saga_steps_0_idx" RENAME TO "saga_steps_tenantId_sagaInstanceId_createdAt_idx";

-- RenameIndex
ALTER INDEX "security_events_0_idx" RENAME TO "security_events_tenantId_severity_createdAt_idx";

-- RenameIndex
ALTER INDEX "sessions_0_idx" RENAME TO "sessions_tenantId_userId_expiresAt_idx";

-- RenameIndex
ALTER INDEX "soap_notes_0_idx" RENAME TO "soap_notes_tenantId_clinicalNoteId_idx";

-- RenameIndex
ALTER INDEX "telemedicine_chat_messages_0_idx" RENAME TO "telemedicine_chat_messages_tenantId_sessionId_createdAt_idx";

-- RenameIndex
ALTER INDEX "telemedicine_files_0_idx" RENAME TO "telemedicine_files_tenantId_sessionId_idx";

-- RenameIndex
ALTER INDEX "telemedicine_recordings_0_idx" RENAME TO "telemedicine_recordings_tenantId_sessionId_status_idx";

-- RenameIndex
ALTER INDEX "telemedicine_sessions_0_idx" RENAME TO "telemedicine_sessions_tenantId_appointmentId_idx";

-- RenameIndex
ALTER INDEX "telemedicine_sessions_1_idx" RENAME TO "telemedicine_sessions_tenantId_patientId_createdAt_idx";

-- RenameIndex
ALTER INDEX "tenant_domains_0_idx" RENAME TO "tenant_domains_tenantId_verified_idx";

-- RenameIndex
ALTER INDEX "user_roles_0_idx" RENAME TO "user_roles_tenantId_userId_idx";

-- RenameIndex
ALTER INDEX "users_0_idx" RENAME TO "users_tenantId_status_lastName_idx";

-- RenameIndex
ALTER INDEX "vaccinations_0_idx" RENAME TO "vaccinations_tenantId_patientId_administeredAt_idx";

-- RenameIndex
ALTER INDEX "vitals_0_idx" RENAME TO "vitals_tenantId_patientId_recordedAt_idx";

-- RenameIndex
ALTER INDEX "waitlist_entries_0_idx" RENAME TO "waitlist_entries_tenantId_status_createdAt_idx";
