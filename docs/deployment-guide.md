# Deployment Guide

1. Provision Azure infrastructure with Terraform from `infra/terraform/envs/prod`.
2. Store database URL, JWT secret, field encryption key, model provider keys, and storage connection details in Azure Key Vault.
3. Build and push images with `.github/workflows/docker.yml`.
4. Deploy Helm chart through ArgoCD using `infra/argocd/application.yaml`.
5. Run `pnpm prisma:migrate` as a controlled release job.
6. Run smoke tests against `/api/v1/health`, patient search, patient 360, appointment booking, audit log creation, and AI safety workflows.
7. Enable Front Door WAF, managed certificates, private endpoints, monitoring alerts, and backup policies.
