# Tenant Provisioning Runbook

This document is part of the Healthcare Cloud Platform production repository. It defines the operating procedures, architectural decisions, validation checks, and implementation expectations for tenant provisioning runbook.

## Controls

- Tenant-scoped authorization and audit evidence are mandatory.
- PHI is excluded from application logs and encrypted where persisted.
- Deployment changes flow through CI, image scanning, GitOps, and environment approval gates.
- Rollback and restore procedures are validated with synthetic data before customer deployment.

## Operational checklist

1. Confirm tenant, region, data residency, and isolation mode.
2. Validate secrets in Azure Key Vault and managed identity binding.
3. Apply database migrations and verify RLS policies.
4. Run smoke tests, tenant isolation tests, and audit log checks.
5. Confirm dashboard SLOs and alert routing.
6. Record evidence for compliance review.
