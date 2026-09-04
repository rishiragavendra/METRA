# System Architecture — NAWI SMARTTEST (SIH26035)

## 1. High-Level Architecture Overview

NAWI SMARTTEST is structured as a decoupled full-stack industrial metrology platform comprising:
1. **Core Metrology Rules & Calculation Engine**: Version-locked, pure Python metrological formulas implementing OIML R 76-1:2006 (E).
2. **FastAPI Application Server**: High-performance RESTful API with async endpoints, Pydantic v2 schemas, and JWT/RBAC security.
3. **Database Layer**: Relational PostgreSQL schema (with SQLite zero-config local fallback), enforce foreign keys, check constraints, and append-only audit trail.
4. **Digital Evidence Vault**: Content-addressable SHA-256 storage with strict MIME isolation and integrity verification.
5. **Report Generation Service**: Vector PDF generator (`ReportLab`) and Microsoft Word generator (`python-docx`) matching OIML R 76-2:2006 format.
6. **Factory Quality Intelligence Suite**: Repeatability drift analysis, 5-point platter eccentricity heatmaps, and batch failure Pareto analysis.
7. **Next.js 15 Frontend**: Responsive, modern industrial user interface styled with Tailwind CSS, Lucide icons, and Recharts.

```
+-------------------------------------------------------------------------+
|                        NEXT.JS 15 USER INTERFACE                        |
|  - Digital Instrument Passport        - Guided Test Wizard (R 76)       |
|  - Quality Intelligence Dashboard     - Calculation Sandbox             |
|  - Reports Repository & QR Scanner    - Root-Cause Investigation Space  |
+------------------------------------+------------------------------------+
                                     |  HTTP REST / JSON
                                     v
+------------------------------------+------------------------------------+
|                         FASTAPI BACKEND CORE                            |
|                                                                         |
|  +---------------------+  +---------------------+  +------------------+ |
|  |  Auth & RBAC Guard  |  |  Validation Engine  |  | Audit Service    | |
|  +---------------------+  +---------------------+  +------------------+ |
|                                                                         |
|  +--------------------------------------------------------------------+ |
|  |             VERSIONED OIML R 76 RULES & CALCULATION ENGINE         | |
|  |  - Piecewise MPE Zones (Table 6)   - Delta L Rounding Elimination  | |
|  |  - Repeatability Spread (3.6.1)    - Platter Eccentricity (3.6.2)  | |
|  |  - Zero-Setting Error (4.5.2)      - Creep & Return (3.9.4)        | |
|  +--------------------------------------------------------------------+ |
|                                                                         |
|  +---------------------+  +---------------------+  +------------------+ |
|  | ReportLab PDF / DOCX|  |  Evidence Storage   |  | Factory Handoff  | |
|  +---------------------+  +---------------------+  +------------------+ |
+------------------------------------+------------------------------------+
                                     |  SQLAlchemy 2.0 ORM
                                     v
+------------------------------------+------------------------------------+
|                     POSTGRESQL RELATIONAL DATABASE                      |
|  - instruments       - test_sessions       - test_observations          |
|  - test_calculations - reports             - audit_logs (append-only)   |
|  - anomalies         - investigations      - rules & rule_versions      |
+-------------------------------------------------------------------------+
```

---

## 2. Metrological Data Flow

```
RAW OBSERVATION (Load L, Indication I, Additional Delta L)
                  │
                  ▼
         [ Input Validation ] ──► (Reject if L > Max + 9e or Invalid Bounds)
                  │
                  ▼
      [ Delta L Rounding Correction ]
      P = I + 0.5e - Delta L
      E = P - L
      E0 = I0 + 0.5e - Delta L0
      Ec = E - E0
                  │
                  ▼
     [ Version-Locked Rule Engine ]
     (Fetch OIML R 76-1 Table 6 MPE for Class and Divisions n = m/e)
                  │
                  ▼
         [ Compliance Decision ]
         |Ec| <= MPE  ──► PASS (or WARNING if >= 85% margin)
         |Ec| >  MPE  ──► FAIL
                  │
                  ▼
        [ Cryptographic Report ]
        (Generate PDF/DOCX, QR Verification Digest, and Audit Entry)
```
