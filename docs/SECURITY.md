# Security & Audit Architecture — NAWI SMARTTEST

## 1. Authentication & RBAC Matrix

NAWI SMARTTEST enforces strict Role-Based Access Control (RBAC) with 5 segregated roles:

| Role | Factory Tests | Instrument Passport | Lab Tests & Observations | Review & Verify | Approve & Release Report | Rule Admin | Audit Logs |
|---|---|---|---|---|---|---|---|
| **ADMIN** | Full | Full | Full | Full | Full | Full | Full |
| **FACTORY_ENGINEER** | Read/Write | Read/Write | Read Only | - | - | Read | Read |
| **LAB_TECHNICIAN** | Read Only | Read/Write | Read/Write | - | - | Read | Read |
| **LAB_REVIEWER** | Read Only | Read Only | Read Only | Approve/Reject | - | Read | Read |
| **APPROVER** | Read Only | Read Only | Read Only | Read Only | Full Release | Read | Read |

---

## 2. Cryptographic Integrity & Evidence Storage
- **Evidence Files**: Every uploaded file (regulatory nameplate photo, test setup photo, reference mass certificate) is processed with a SHA-256 hash. Files are stored using random UUID filenames in an isolated folder, preventing path traversal and file execution.
- **Report Verification Token**: Released reports receive a cryptographic signature digest combining report number, serial number, overall result, and release timestamp, encoded into a 2D QR code verified on `/reports/verify/[token]`.

---

## 3. Append-Only Audit Trail
- Every critical metrological modification (observation entry, value modification, calculation trigger, review submission, approval, report release, rule creation) is recorded in the `audit_logs` table.
- Each entry captures:
  - `user_id`, `user_email`, `user_role`
  - `action` (e.g. `OBSERVATION_RECORDED`, `REPORT_RELEASED`)
  - `resource_type` and `resource_id`
  - `old_values` and `new_values`
  - `change_reason`
  - `timestamp` (UTC)
