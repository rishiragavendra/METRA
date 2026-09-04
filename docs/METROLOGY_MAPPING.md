# Metrological Mapping Matrix — OIML Recommendation R 76 to NAWI SmartTest

This document provides a strict, unambiguous traceability mapping between official OIML Recommendation R 76 clauses, SIH26035 requirements, backend database entities, metrological calculation services, and UI components.

---

## 1. Traceability Matrix

| SIH / Metrological Requirement | OIML R 76-1:2006 Clause | Software Module & Service | Database Entity | UI Component | Verification Method |
|---|---|---|---|---|---|
| **Accuracy Class Classification** | Clause 3.2, 3.3, 3.4 (Table 3) | `app/services/rules_engine.py` (`calculate_scale_divisions`) | `instruments.accuracy_class`, `scale_interval_count` | `InstrumentPassport`, `Sandbox` | Unit test `test_rules_engine.py` |
| **Maximum Permissible Errors (MPE)** | Clause 3.5.1 (Table 6) | `app/services/rules_engine.py` (`get_mpe_limit`) | `rules`, `rule_versions`, `test_calculations.mpe_limit` | `GuidedTestWizard`, `MPEVisualizer` | Unit test `test_class_iii_mpe_zones` |
| **Elimination of Rounding Error ($\Delta L$)** | Annex A.4.4.3 | `app/services/calculation_engine.py` (`calculate_delta_l_correction`) | `test_observations.delta_l`, `test_calculations.calculated_indication` | `GuidedTestWizard`, `Sandbox` | Formula test `test_delta_l_elimination` |
| **Weighing Performance Test** | Annex A.4.4 | `app/services/compliance_engine.py` (`evaluate_test_session`) | `test_sessions`, `test_observations`, `test_calculations` | `GuidedTestWizard` (Tab 1) | E2E test `test_complete_golden_workflow` |
| **Repeatability Verification** | Clause 3.6.1 & Annex A.4.10 | `app/services/calculation_engine.py` (`evaluate_repeatability_series`) | `test_calculations`, `anomalies` | `GuidedTestWizard` (Tab 2), `QualityIntelligence` | Unit test `test_repeatability_spread` |
| **Eccentricity (Off-Center Loading)** | Clause 3.6.2 & Annex A.4.7 | `app/services/rules_engine.py`, `app/services/analytics_engine.py` | `test_observations.corner_position` | `GuidedTestWizard` (Tab 3), `PlatterHeatmap` | Platter heatmap aggregation test |
| **Zero-Setting & Tracking Accuracy** | Clause 4.5.2 & Annex A.4.1 | `app/services/calculation_engine.py` | `test_observations.zero_indication`, `zero_delta_l` | `GuidedTestWizard` (Tab 4) | Calculation verification |
| **Creep and Zero Return** | Clause 3.9.4 & Annex A.4.11 | `app/services/calculation_engine.py` (`evaluate_creep_series`) | `test_observations.duration_minutes` | `GuidedTestWizard` (Tab 5) | Clause 3.9.4 limits evaluation |
| **Overload Protection Blanking** | Clause 4.3.4 ($Max + 9e$) | `app/services/validation_engine.py` (`validate_observation`) | N/A (Pre-calculation guard) | `GuidedTestWizard` Input Form | Validation test `test_observation_overload` |
| **Standardized Pattern Test Report** | OIML R 76-2:2006 | `app/services/pdf_report_generator.py`, `docx_report_generator.py` | `reports`, `report_revisions`, `signatures` | `ReportsRepository`, PDF download | PDF/DOCX binary generation test |
| **Tamper-Evident QR Code Verification** | OIML Digital Certificate Guidance | `app/services/qr_service.py`, `app/api/v1/reports.py` | `reports.qr_verification_hash`, `verification_token` | `/reports/verify/[id]` | Public verification test |

---

## 2. Metrological Safety & Certification Boundary
- **Factory Quality Testing**: Categorized as pre-evaluation quality assurance. Records are marked as manufacturing quality data.
- **Laboratory Evaluation**: Executed under accredited ISO/IEC 17025 laboratory conditions with traceable Class F1/E2 reference weights.
- **Legal Metrology Authority**: Reports are marked as *"OIML R 76-aligned compliance evaluation"* until final governmental type approval stamp is granted.
