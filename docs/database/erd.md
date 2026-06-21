# Database ERD

```mermaid
erDiagram
  TENANTS ||--o{ USERS : owns
  TENANTS ||--o{ FACILITIES : owns
  TENANTS ||--o{ PATIENTS : owns
  PATIENTS ||--o{ ENCOUNTERS : attends
  PATIENTS ||--o{ APPOINTMENTS : books
  PATIENTS ||--o{ ALLERGIES : has
  PATIENTS ||--o{ VITALS : records
  ENCOUNTERS ||--o{ CLINICAL_NOTES : contains
  ENCOUNTERS ||--o{ DIAGNOSES : contains
  ENCOUNTERS ||--o{ PRESCRIPTIONS : creates
  ENCOUNTERS ||--o{ LAB_ORDERS : orders
  PRESCRIPTIONS ||--o{ PRESCRIPTION_ITEMS : contains
  LAB_ORDERS ||--o{ LAB_SAMPLES : collects
  LAB_ORDERS ||--o{ LAB_RESULTS : returns
  INVOICES ||--o{ PAYMENTS : paid_by
  INVOICES ||--o{ INSURANCE_CLAIMS : submitted_as
  DOCUMENTS ||--o{ OCR_RESULTS : extracted_by
  AI_RUNS ||--o{ AI_OUTPUTS : produces
  EVENT_STORE ||--o{ OUTBOX_EVENTS : publishes
```
