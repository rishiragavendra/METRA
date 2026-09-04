# Testing & QA Verification Suite — NAWI SMARTTEST

NAWI SMARTTEST includes automated test suites covering metrological accuracy, calculation reproducibility, report generation, input validation, and end-to-end user journeys.

---

## 1. Running Automated Tests

```bash
# Run full backend pytest suite
python -m pytest backend/tests/ -v
```

---

## 2. Test Suite Breakdown

### 2.1 Rules Engine Tests (`backend/tests/test_rules_engine.py`)
- `test_class_iii_mpe_zones`: Verifies Class III piecewise linear zones ($0 \le m \le 500e$, $500e < m \le 2000e$, $m > 2000e$).
- `test_class_ii_mpe_zones`: Verifies Class II high precision bounds.
- `test_in_service_mpe_doubling`: Verifies in-service verification doubles permissible limits.
- `test_applicable_tests_selection`: Verifies intelligent test selection logic as per Annex A.

### 2.2 Metrological Calculation Tests (`backend/tests/test_calculations.py`)
- `test_delta_l_elimination_of_rounding_error`: Validates $P = I + 0.5e - \Delta L$, $E = P - L$, $E_0 = I_0 + 0.5e - \Delta L_0$, $E_c = E - E_0$.
- `test_weighing_performance_evaluation_pass`: Verifies PASS outcome when $|E_c| \le \text{MPE}$.
- `test_weighing_performance_evaluation_fail`: Verifies FAIL outcome when $|E_c| > \text{MPE}$.
- `test_repeatability_spread_evaluation`: Verifies spread $(I_{\max} - I_{\min}) \le |\text{MPE}|$.

### 2.3 Input Validation Tests (`backend/tests/test_validation.py`)
- `test_instrument_parameter_validation_success`: Verifies valid scale interval constraints.
- `test_instrument_parameter_validation_divisions_error`: Validates $n \ge 50,000$ for Class I.
- `test_observation_overload_validation`: Ensures loads $> Max + 9e$ are rejected.

### 2.4 Report Generation Tests (`backend/tests/test_reports.py`)
- `test_pdf_generation`: Verifies ReportLab creates valid binary PDF with OIML R 76-2 styling.
- `test_docx_generation`: Verifies python-docx creates valid binary Microsoft Word file.

### 2.5 End-to-End Workflow Tests (`backend/tests/test_e2e_workflow.py`)
- Executes complete lifecycle: Authentication $\to$ Instrument Passport $\to$ Test Session $\to$ Observation Entry $\to$ Calculation Engine $\to$ Technical Review $\to$ Report Generation $\to$ Public QR Verification $\to$ Quality Analytics.
