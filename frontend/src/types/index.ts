export type Role = "ADMIN" | "FACTORY_ENGINEER" | "LAB_TECHNICIAN" | "LAB_REVIEWER" | "APPROVER";

export type AccuracyClass = "CLASS_I" | "CLASS_II" | "CLASS_III" | "CLASS_IIII";

export type InstrumentStatus = "ACTIVE" | "UNDER_TEST" | "HIGH_RISK" | "APPROVED" | "ARCHIVED";

export type TestMode = "FACTORY_PRETEST" | "LABORATORY_EVALUATION";

export type SessionStatus = "DRAFT" | "IN_PROGRESS" | "READY_FOR_REVIEW" | "CORRECTION_REQUIRED" | "APPROVED" | "RELEASED" | "ARCHIVED";

export type TestType = 
  | "WEIGHING_PERFORMANCE"
  | "REPEATABILITY"
  | "ECCENTRICITY"
  | "TARE"
  | "ZERO_SETTING"
  | "CREEP"
  | "WARM_UP"
  | "TEMPERATURE_INFLUENCE"
  | "TILTING";

export type ComplianceResult = "PASS" | "FAIL" | "WARNING" | "NOT_APPLICABLE" | "INCOMPLETE" | "NOT_EVALUATED";

export type EvidenceCategory = "NAMEPLATE" | "TEST_SETUP" | "CALIBRATION_CERT" | "SUPPORTING_DOC" | "PLATTER_VIEW" | "ENVIRONMENT_MONITOR";

export type ReportStatus = "DRAFT" | "REVIEWED" | "APPROVED" | "RELEASED" | "ARCHIVED";

export type AnomalySeverity = "NORMAL" | "WARNING" | "CRITICAL";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  organization_name?: string;
  department?: string;
  is_active: boolean;
  created_at: string;
}

export interface Manufacturer {
  id: string;
  name: string;
  address: string;
  contact_email: string;
  contact_phone?: string;
  country: string;
  registration_number?: string;
}

export interface Laboratory {
  id: string;
  name: string;
  lab_code: string;
  address: string;
  accreditation_number: string;
  accreditation_body: string;
  contact_person: string;
  email: string;
  phone?: string;
}

export interface InstrumentComponent {
  id: string;
  instrument_id: string;
  component_type: string;
  part_number: string;
  serial_number?: string;
  batch_number: string;
  supplier?: string;
  installed_date: string;
  status: string;
}

export interface CalibrationRecord {
  id: string;
  instrument_id: string;
  calibration_date: string;
  valid_until: string;
  certificate_number: string;
  standard_weights_used: string;
  expanded_uncertainty?: string;
  coverage_factor_k: number;
  calibrated_by: string;
  remarks?: string;
}

export interface Instrument {
  id: string;
  instrument_id: string;
  model: string;
  serial_number: string;
  manufacturer_id: string;
  accuracy_class: AccuracyClass;
  max_capacity: number;
  min_capacity: number;
  verification_scale_interval: number;
  display_resolution: number;
  tare_capacity?: number;
  unit: string;
  scale_interval_count: number;
  platform_type: string;
  platform_dimensions?: string;
  load_cell_model?: string;
  load_cell_serial?: string;
  load_cell_batch?: string;
  pcb_version?: string;
  firmware_version?: string;
  software_version?: string;
  date_of_manufacture: string;
  country_of_manufacture: string;
  production_line?: string;
  production_station?: string;
  status: InstrumentStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
  manufacturer?: Manufacturer;
  components?: InstrumentComponent[];
  calibrations?: CalibrationRecord[];
  total_test_sessions?: number;
  total_reports?: number;
  risk_level?: string;
  risk_score?: number;
}

export interface TestObservation {
  id: string;
  test_session_id: string;
  test_type: TestType;
  sequence_order: number;
  load_step_index: number;
  nominal_load: number;
  applied_load: number;
  load_unit: string;
  raw_indication: number;
  delta_l: number;
  zero_indication: number;
  zero_delta_l: number;
  direction: string;
  corner_position?: string;
  cycle_number: number;
  duration_minutes?: number;
  is_valid: boolean;
  notes?: string;
  recorded_at: string;
}

export interface TestCalculation {
  id: string;
  test_session_id: string;
  observation_id?: string;
  test_type: TestType;
  calculated_indication: number;
  uncorrected_error: number;
  zero_error: number;
  corrected_error: number;
  mpe_limit: number;
  error_mpe_ratio: number;
  compliance_result: ComplianceResult;
  rule_code: string;
  clause_reference: string;
  formula_used: string;
  explanation_text: string;
  calculated_at: string;
}

export interface TestSession {
  id: string;
  session_code: string;
  instrument_id: string;
  laboratory_id?: string;
  standard_version_id: string;
  operator_id: string;
  test_mode: TestMode;
  status: SessionStatus;
  overall_compliance: ComplianceResult;
  temperature_celsius: number;
  humidity_percent: number;
  pressure_hpa?: number;
  test_location: string;
  weights_kit_reference: string;
  start_time: string;
  end_time?: string;
  reviewer_notes?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  approver_notes?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
  instrument?: Instrument;
  observations: TestObservation[];
  calculations: TestCalculation[];
}

export interface ReportRevision {
  id: string;
  revision_index: number;
  revision_tag: string;
  change_summary: string;
  reason_for_change?: string;
  author_name: string;
  pdf_path?: string;
  docx_path?: string;
  created_at: string;
}

export interface ReportSignature {
  id: string;
  signer_name: string;
  signer_title: string;
  signer_role: string;
  signature_digest: string;
  signed_at: string;
}

export interface Report {
  id: string;
  report_number: string;
  instrument_id: string;
  test_session_id: string;
  current_revision: string;
  status: ReportStatus;
  overall_evaluation: ComplianceResult;
  pdf_filename?: string;
  docx_filename?: string;
  machine_readable_payload?: any;
  qr_verification_hash: string;
  verification_token: string;
  technical_reviewer?: string;
  reviewed_at?: string;
  authorized_signatory?: string;
  approved_at?: string;
  released_at?: string;
  created_at: string;
  updated_at: string;
  revisions: ReportRevision[];
  signatures: ReportSignature[];
}

export interface Anomaly {
  id: string;
  anomaly_code: string;
  instrument_id?: string;
  model_name: string;
  batch_number?: string;
  station_name?: string;
  anomaly_type: string;
  severity: AnomalySeverity;
  metric_name: string;
  observed_value: number;
  baseline_value: number;
  threshold_value: number;
  unit: string;
  description: string;
  potential_correlations?: string[];
  status: string;
  detected_at: string;
}

export interface QualitySummary {
  total_instruments: number;
  tests_today: number;
  in_progress_sessions: number;
  under_review_sessions: number;
  completed_reports: number;
  pass_count: number;
  warning_count: number;
  fail_count: number;
  high_risk_count: number;
  first_pass_yield_percentage: number;
}
