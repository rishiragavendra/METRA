# REST API Specification — NAWI SMARTTEST (SIH26035)

Base URL: `http://localhost:8000/api/v1`

---

## 1. Authentication & Users
- `POST /auth/login`: Authenticate credentials, returns JWT bearer token.
- `POST /auth/register`: Register new user.
- `GET /auth/me`: Current user profile.
- `GET /auth/users`: List all users.
- `PATCH /auth/users/{id}/role`: Update user RBAC role (Admin only).

## 2. Instruments & Digital Passport
- `GET /instruments`: List all registered NAWIs with filtering by model, accuracy class, status.
- `POST /instruments`: Register instrument and provision Digital Passport ID (`NAWI-YYYY-XXXXXX`).
- `GET /instruments/{id}`: Fetch single instrument metadata.
- `GET /instruments/{id}/passport`: Complete 11-tab Digital Passport payload.
- `PATCH /instruments/{id}`: Update status or firmware versions.

## 3. Test Sessions & Observations
- `GET /test-sessions`: List test sessions.
- `POST /test-sessions`: Initialize new evaluation session with environmental monitoring context.
- `GET /test-sessions/{id}`: Full session record with observations and calculations.
- `POST /test-sessions/{id}/observations`: Record single raw observation.
- `POST /test-sessions/{id}/observations/bulk`: Record bulk observations (e.g. 5-step weighing curve).
- `POST /test-sessions/{id}/calculate`: Trigger pure metrological calculation engine.
- `POST /test-sessions/{id}/submit-review`: Submit session for technical review.
- `POST /test-sessions/{id}/review`: Reviewer approval or correction request.
- `POST /test-sessions/{id}/approve`: Final approver release approval.

## 4. OIML Rules Engine & Sandbox
- `GET /rules/standards`: List standards (e.g. OIML R 76).
- `GET /rules`: List controlled versioned rules.
- `POST /rules/check-applicability`: Intelligent test applicability analysis based on instrument specs.
- `POST /sandbox/calculate`: Interactive metrological sandbox with intermediate formula substitution audit.

## 5. Reports Repository
- `GET /reports`: Search reports by report number, serial number, status.
- `POST /reports/generate`: Generate OIML R 76-2 compliant PDF and DOCX reports.
- `GET /reports/{id}`: Report details with revision history.
- `GET /reports/{id}/download/pdf`: Download PDF report.
- `GET /reports/{id}/download/docx`: Download Microsoft Word report.
- `GET /reports/{id}/download/json`: Download machine-readable JSON certificate.
- `POST /reports/{id}/release`: Lock report with cryptographic signature digest.
- `GET /reports/verify/{token}`: Public QR code authenticity verification endpoint.

## 6. Quality Intelligence & Investigations
- `GET /analytics/summary`: Key performance indicators and first-pass yield.
- `GET /analytics/platter-heatmap`: 5-point platter corner error distribution.
- `GET /analytics/batch-failures`: Component batch failure Pareto correlation.
- `GET /analytics/anomalies`: Active statistical anomalies.
- `GET /analytics/risk/{instrument_id}`: Transparent explainable risk score.
- `GET /investigations`: Root-cause investigation records with 5-Why analysis.
- `POST /investigations`: Create new investigation.
- `POST /investigations/{id}/actions`: Add corrective action.

## 7. Digital Factory-to-Lab Handoff
- `POST /digital-handoff/export`: Export cryptographically signed factory digital test package.
- `POST /digital-handoff/import`: Verify and intake package into accredited laboratory.

## 8. Immutable Audit Trail
- `GET /audit`: Query append-only audit trail entries with resource filtering and change reasons.
