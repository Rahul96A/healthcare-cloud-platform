# Healthcare Cloud Platform

A production-oriented, multi-tenant healthcare SaaS monorepo with NestJS microservices, React 19 frontend, Prisma/PostgreSQL, Redis, BullMQ, WebSockets, GraphQL, REST, OpenAPI, Azure-ready infrastructure, AI orchestration, event sourcing, outbox, and enterprise security controls.

## Features

- **Frontend:** React 19, Vite, TypeScript, Material UI, Tailwind
- **Backend:** NestJS microservices (identity, tenants, patients, EHR, appointments, telemedicine, pharmacy, labs, billing, insurance, documents, AI, analytics, notifications, integrations, audit, workflow, reporting, admin, API gateway)
- **Data:** Prisma schema for patient 360, EHR, scheduling, billing, insurance, AI, analytics, audit, event store, outbox, sagas, and tenancy
- **Multi-tenancy:** Shared database, schema-per-tenant, and database-per-tenant routing
- **Security:** RBAC, ABAC, MFA/TOTP, SSO/OIDC hooks, tenant guard, PHI access audit, encryption helpers, rate limiting
- **AI:** Azure OpenAI and Claude adapters, RAG pipeline, AI safety policy engine, audit logging
- **Infra:** Docker Compose, Kubernetes manifests, Helm chart, Terraform modules, ArgoCD, GitHub Actions
- **Testing:** Unit, integration, E2E, load, and security test suites
- **Seed data:** 100 hospitals, 1,000 doctors, 10,000 patients, 50,000 appointments, 25,000 prescriptions, 10,000 invoices, 5,000 insurance claims

## Tech stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 19, Vite, MUI, TanStack Query, AG Grid |
| API | NestJS, GraphQL, REST, Swagger, Socket.IO |
| Data | PostgreSQL (pgvector), Prisma, Redis, BullMQ |
| Cloud | Azure OpenAI, Key Vault, Service Bus, Storage |
| Ops | Docker, Kubernetes, Helm, Terraform, Prometheus, Grafana |

## Prerequisites

- **Node.js** 22+
- **pnpm** 9+ (`corepack enable` or `npx pnpm@9.15.4`)
- **Docker Desktop** (PostgreSQL and Redis)

## Quick start

```bash
# 1. Clone and configure
git clone https://github.com/Rahul96A/healthcare-cloud-platform.git
cd healthcare-cloud-platform
cp .env.example .env

# 2. Install dependencies
pnpm install

# 3. Start Postgres (and Redis if port 6379 is free)
docker compose -f infra/docker-compose.yml up postgres -d

# 4. Prepare database
pnpm prisma:generate
pnpm exec prisma migrate dev --schema prisma/schema.prisma
pnpm prisma:seed

# 5. Run the app
pnpm dev:web    # frontend → http://localhost:5173
pnpm dev:api    # API gateway → http://localhost:3000
```

### Local URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API gateway | http://localhost:3000 |
| Swagger | http://localhost:3000/docs |
| GraphQL | http://localhost:3000/graphql |

### Notes

- If port **5432** is already in use, map Postgres to **5433** in `infra/docker-compose.yml` and set `DATABASE_URL` in `.env` to `localhost:5433`.
- `dev:api` builds the API gateway and starts it via `scripts/start-api.cjs` to resolve monorepo package paths.
- Most API routes require auth headers (`Authorization`, `x-tenant-id`). Use Swagger for exploration.

## Monorepo layout

```txt
apps/        Deployable frontend and backend services
packages/    Shared libraries (domain, database, security, AI, telemetry, FHIR)
prisma/      Schema, migrations, and synthetic data seeds
infra/       Docker, Kubernetes, Helm, Terraform, ArgoCD
docs/        Architecture, API, database, runbooks, compliance, operations
tests/       Unit, integration, E2E, load, security, contract tests
scripts/     Local development helpers (e.g. API startup)
```

## Production notes

This source code is engineered for commercial deployment, but healthcare production use still requires customer-specific validation, cloud hardening, BAA/DPA contracts, clinical safety review, threat modeling, penetration testing, privacy impact assessment, audit evidence, and operational readiness sign-off.

## License

All rights reserved unless otherwise specified by the repository owner.
