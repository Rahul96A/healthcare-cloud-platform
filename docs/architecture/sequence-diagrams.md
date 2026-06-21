# Sequence Diagrams

## Appointment booking

```mermaid
sequenceDiagram
  participant UI
  participant API
  participant Scheduling
  participant DB
  participant Outbox
  UI->>API: POST /appointments
  API->>Scheduling: Validate tenant, RBAC, availability
  Scheduling->>DB: Transaction: create appointment + status history
  Scheduling->>Outbox: AppointmentBooked
  Scheduling-->>API: Appointment
  API-->>UI: Confirmation
```

## Clinical AI note generation

```mermaid
sequenceDiagram
  participant Clinician
  participant API
  participant AI
  participant RAG
  participant LLM
  participant Audit
  Clinician->>API: POST /ai/notes/soap
  API->>AI: Tenant, purpose, transcript
  AI->>RAG: Retrieve patient and knowledge context
  AI->>LLM: Safety-controlled prompt
  LLM-->>AI: SOAP draft
  AI->>Audit: Store AI run, hashes, citations
  AI-->>Clinician: Draft requiring review
```
