# NAWI SMARTTEST — SIH26035

Weighing-instrument testing without the spreadsheets, built for Smart India Hackathon 2026.

[![METRA operations overview](docs/preview.jpg)](https://metra-nawi.vercel.app)

**Live:** https://metra-nawi.vercel.app

The live demo runs on made-up data and resets now and then. The company, laboratory and people names in it are sample data only, not real test records.

> **Smart India Hackathon 2026 — Problem Statement SIH26035**  
> **Development of a Software Program/Application for Generation of Test Reports for Non-Automatic Weighing Instruments (NAWI) as per OIML Recommendation R-76**

---

## 📌 Executive Summary & Product Positioning

**NAWI SMARTTEST** is a digital factory-to-laboratory quality intelligence and compliance platform for Non-Automatic Weighing Instruments (NAWI). Aligned with **OIML Recommendation R 76-1:2006 (E)** and **R 76-2:2006 (E)**, the platform replaces manual spreadsheets, repetitive data entry, and fragmented document templates with an integrated, version-locked metrological rules engine, digital instrument passport, automated standardized report generator (PDF, DOCX, JSON), and pre-evaluation quality intelligence analytics.

```
FACTORY QUALITY SUITE                       ACCREDITED LABORATORY SUITE
┌───────────────────────────┐               ┌───────────────────────────┐
│ • Station & Batch Trace   │               │ • Formal Test Sessions    │
│ • Pre-Evaluation Testing  │ ────────────► │ • OIML R 76-2 Test Reports│
│ • Repeatability Variance  │ [Digital Pkg] │ • Review & Approvals Flow │
│ • Anomaly & Risk Analysis │               │ • Standardized PDF / DOCX │
└───────────────────────────┘               └───────────────────────────┘
              │                                           ▲
              └─────────────────────┬─────────────────────┘
                                    ▼
                 ┌─────────────────────────────────────┐
                 │   VERSIONED OIML R 76 RULE ENGINE   │
                 │ • Class I - IIII MPE Bounds Table 6 │
                 │ • Delta L Rounding Elimination      │
                 │ • Repeatability, Eccentricity, Creep│
                 │ • Immutable Audit Trail (Append)    │
                 └─────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Windows — One Click

**Prerequisites:** [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop) must be installed.

**Double-click `run.bat`** in the project root.

The launcher will:
1. Verify Docker Desktop is installed
2. Start Docker Desktop automatically if it isn't running (waits up to 90 seconds)
3. Build and start all three services (PostgreSQL · FastAPI Backend · Next.js Frontend)
4. Wait for PostgreSQL to become healthy
5. Wait for the backend API to respond
6. Wait for the Next.js frontend to be ready
7. Open `http://localhost:3000` in your default browser automatically

> **First run:** Docker must download and build images. This takes 3–8 minutes depending on your internet connection. Subsequent starts are much faster.

**To stop all services:**
```
docker compose down
```

---

### Developer / Manual Setup

#### Option A — Docker Compose

```bash
docker-compose up -d --build
```

- **Frontend Application**: `http://localhost:3000`
- **FastAPI Interactive Docs**: `http://localhost:8000/docs`

#### Option B — Local (No Docker)

```bash
# Terminal 1: FastAPI Backend
cd backend
python -m pip install -r requirements.txt email-validator
python -m uvicorn app.main:app --reload --port 8000

# Terminal 2: Next.js Frontend
cd frontend
npm install --legacy-peer-deps
npm run dev
```

---

## 🧪 Running Automated Tests

```bash
# Execute comprehensive backend test suite (Rules, Calculations, Validation, Reports, E2E)
python -m pytest backend/tests/ -v
```

---

## 🔑 Key Features

1. **Versioned OIML R 76-1:2006 Rules & Calculation Engine**:
   - Complete piecewise Maximum Permissible Error (MPE) calculations for **Class I, II, III, and IIII** instruments.
   - $\Delta L$ elimination of rounding error ($P = I + 0.5e - \Delta L$, $E = P - L$, $E_c = E - E_0$).
   - Multi-test support: Weighing Performance (Annex A.4.4), Repeatability (Clause 3.6.1), Platter Eccentricity (Clause 3.6.2), Zero-Setting (Clause 4.5.2), Creep & Zero Return (Clause 3.9.4).
   - Version-locking: Past released reports permanently retain their historical rule version associations.

2. **Digital Instrument Passport**:
   - Complete lifecycle tracking across 11 interactive tabs: Overview, Technical Specs, Factory Test History, Lab History, Calibration Certificates, Hardware Components Traceability, Digital Evidence Vault, Reports Repository, Quality Intel, Risk Assessment, and Audit Trail.

3. **Factory Quality Intelligence & Anomaly Analytics (USP)**:
   - 5-point platter eccentricity deviation heatmaps.
   - Repeatability variance tracking and standard deviation drift across manufacturing stations.
   - Component batch correlation Pareto analysis (e.g. `LC-BATCH-17`).
   - Root-cause investigation workspace with 5-Why analysis and corrective action assignment.
   - Transparent, explainable rule-based risk scoring (Low / Medium / High).

4. **Edge Case Intelligence (18 Cases, 4 Assurance Layers)**:
   - Visual assurance pipeline from Physical Test through Metrological Firewall.
   - Searchable edge case explorer with category and response-state filtering.
   - Detailed panel for each case: detection, METRA response, related module link.
   - OIML Compliance (PASS/FAIL) vs Operational Fitness (FIT/NOT FIT) explainer.

5. **Digital Factory-to-Laboratory Handoff**:
   - Export signed digital test packages containing factory pre-tests, calibration sheets, and component batch IDs.
   - Accredited laboratories can verify cryptographic signatures and intake data with zero duplicate entry.

6. **Standardized Report Generation (OIML R 76-2 Format)**:
   - Pixel-perfect multi-page PDF generation via `ReportLab` with vector tables, error graphs, evidence checklist, signature blocks, and QR code.
   - Editable Microsoft Word (`.docx`) report generation via `python-docx`.
   - Machine-readable JSON export schema.
   - Public online QR code verification portal (`/reports/verify/[token]`).

7. **Role-Based Access Control (RBAC) & Immutable Audit Trail**:
   - 5 segregated roles: `ADMIN`, `FACTORY_ENGINEER`, `LAB_TECHNICIAN`, `LAB_REVIEWER`, `APPROVER`.
   - Content-addressable SHA-256 evidence vault with strict MIME validation.
   - Append-only audit trail logging all observation changes and state transitions with mandatory change reasons.

---

## 🏆 Golden Demo Flow (Hackathon Walkthrough)

1. Open `http://localhost:3000/` → View Executive Dashboard KPIs & Quality Alerts.
2. Click **"Demo Instrument (AWS-500)"** (`AWS500-DEMO-001`) → Explore the 11 Digital Passport tabs.
3. Open **"Quality Intelligence"** → Inspect the 5-point platter eccentricity heatmap & batch `LC-BATCH-17` correlation.
4. Open **"Laboratory Testing"** (`TS-2026-00001`) → Click **"Pre-Fill OIML 5-Step Load Profile"** → Click **"Run Metrology Calculation"**.
5. Submit for Review → Switch role to **Reviewer/Approver** → Click **"Generate Report (PDF)"**.
6. Open **"Reports Repository"** → Download PDF/DOCX → Scan/click QR verification token.
7. Open **"Calculation Sandbox"** → Run interactive step-by-step formula substitutions.
8. Open **"Digital Handoff"** → Export and intake verified test packages.
9. Open **"Edge Cases"** → Explore the Assurance Pipeline and all 18 edge cases.

---

## 📚 Documentation Index
- 📐 [System Architecture](docs/ARCHITECTURE.md)
- 🗄️ [Database Schema & ERD](docs/DATABASE.md)
- 📡 [REST API Specification](docs/API.md)
- ⚖️ [OIML Rules Engine Guide](docs/RULE_ENGINE.md)
- 🔗 [Metrological Mapping Matrix](docs/METROLOGY_MAPPING.md)
- 🔒 [Security & RBAC](docs/SECURITY.md)
- 🧪 [Testing Suite](docs/TESTING.md)
- 🐳 [Deployment Guide](docs/DEPLOYMENT.md)
- 🎯 [Demo Script](docs/DEMO_GUIDE.md)
- ⚠️ [Disclaimers & Limitations](docs/LIMITATIONS.md)
