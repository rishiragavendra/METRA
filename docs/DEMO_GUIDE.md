# Hackathon Golden Demo Guide (2-Minute Walkthrough) — NAWI SMARTTEST

This script guides evaluators and judges through the **Golden Demo Flow** showcasing all mandatory SIH requirements and our factory-to-laboratory quality intelligence platform.

---

## 1. Credentials for Role Switching
Use the role selector dropdown in the top navigation header:
- **Director / Admin**: `admin@nawismarttest.gov.in` (Full control)
- **Factory QA Engineer**: `factory@aetherweighing.com` (Pre-evaluation & batch tracking)
- **Lab Technician**: `technician@nplindia.org` (Observation entry & wizard)
- **Lab Reviewer**: `reviewer@nplindia.org` (Technical verification)
- **Authorized Approver**: `approver@nplindia.org` (Report release signoff)

*(Password for all demo accounts: `password123`)*

---

## 2. Step-by-Step Golden Demo Script

### Step 1: Overview Dashboard
- Navigate to `http://localhost:3000/`.
- Show Key Metrics: **54 Total Instruments**, **First-Pass Yield 94.2%**, **Quality Alert on Batch LC-BATCH-17**.
- Point out the clean industrial UI and compliance banner.

### Step 2: Open Golden Demo Instrument (`AWS500-DEMO-001`)
- Click **"Open Demo Instrument (AWS-500)"** or navigate to `/instruments/NAWI-2026-000001`.
- Explore the **11 Digital Passport Tabs**:
  - **Overview**: Core metrological parameters ($Max = 500\text{ kg}$, $e = 0.1\text{ kg}$, $n = 5000$).
  - **Technical Specs**: Platter dimensions ($500 \times 500\text{ mm}$), overload blanking ($Max + 9e = 500.9\text{ kg}$).
  - **Components**: Load cell, ADC board, PCB with batch tracking.
  - **Calibration**: ISO/IEC 17025 certificate (#CAL-2026-NPL-0482) with expanded uncertainty $U = 0.025\text{ kg}$.
  - **Risk Assessment**: Explains **High Risk (72.0/100)** due to repeatability variance on batch `LC-BATCH-17`.

### Step 3: Factory Quality Intelligence & Anomaly Analytics (USP)
- Navigate to **"Quality Intelligence"** (`/quality-intelligence`).
- Show the interactive **Weighing Platter Eccentricity Heatmap** (5 corner positions).
- Show the **Batch Pareto Correlation Table** highlighting the 18.3% failure rate on `LC-BATCH-17`.
- Navigate to **"Risk & Investigations"** (`/risk-investigations`) to show the **5-Why Root-Cause Breakdown** on torque wrench calibration.

### Step 4: Guided Test Wizard & Metrological Calculations
- Navigate to **"Laboratory Testing"** (`/lab-tests`) and open Session `TS-2026-00001` (or click `+ Start Lab Test`).
- Show the **Guided Test Wizard** for **Weighing Performance (Annex A.4.4)**.
- Click **"Pre-Fill OIML 5-Step Load Profile"** to load standard test points ($2\text{ kg}, 50\text{ kg}, 200\text{ kg}, 400\text{ kg}, 500\text{ kg}$).
- Click **"Run Metrology Calculation"**:
  - Watch the engine eliminate rounding error ($\Delta L$ method): $P = I + 0.5e - \Delta L$, $E = P - L$, $E_c = E - E_0$.
  - View the exact MPE limit lookup ($\pm 0.05\text{ kg}, \pm 0.10\text{ kg}, \pm 0.15\text{ kg}$) and PASS status.

### Step 5: Review, Signoff & Standardized Report Generation
- Click **"Submit for Review"** $\to$ Switch role to **Lab Reviewer** $\to$ Verify calculations.
- Switch role to **Approver** $\to$ Click **"Generate Report (PDF)"**.
- Open **"Reports Repository"** (`/reports`).
- Click **"PDF"** to view/download the standardized OIML R 76-2 multi-page test report.
- Click the **QR Verification Token** (e.g. `VERIFY-AWS500-DEMO-001`) to open the **Public Tamper-Evident Verification Portal** showing the SHA-256 cryptographic digest.

### Step 6: Calculation Sandbox & Digital Handoff
- Navigate to **"Calculation Sandbox"** (`/rules/sandbox`) to demonstrate custom load testing with step-by-step formula substitutions.
- Navigate to **"Digital Handoff"** (`/digital-handoff`) to export and intake a signed digital test package between factory and laboratory.
- Navigate to **"Audit Trail"** (`/audit-trail`) to show the immutable regulatory audit log.
