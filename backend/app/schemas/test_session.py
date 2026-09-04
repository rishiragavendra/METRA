from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, Field
from app.models.enums import (
    TestModeEnum,
    SessionStatusEnum,
    TestTypeEnum,
    ComplianceResultEnum
)
from app.schemas.instrument import InstrumentRead

class ObservationCreate(BaseModel):
    test_type: TestTypeEnum
    sequence_order: int = 1
    load_step_index: int = 1
    nominal_load: float
    applied_load: float # L
    load_unit: str = "kg"
    raw_indication: float # I
    delta_l: float = 0.0 # Delta L for rounding error elimination
    zero_indication: float = 0.0 # I_0
    zero_delta_l: float = 0.0 # Delta L_0
    direction: str = "INCREASING" # INCREASING, DECREASING
    corner_position: Optional[str] = None # CENTER, FRONT_LEFT, BACK_LEFT, BACK_RIGHT, FRONT_RIGHT
    cycle_number: int = 1
    duration_minutes: Optional[float] = None
    notes: Optional[str] = None

class ObservationBulkCreate(BaseModel):
    observations: List[ObservationCreate]

class ObservationRead(BaseModel):
    id: str
    test_session_id: str
    test_type: TestTypeEnum
    sequence_order: int
    load_step_index: int
    nominal_load: float
    applied_load: float
    load_unit: str
    raw_indication: float
    delta_l: float
    zero_indication: float
    zero_delta_l: float
    direction: str
    corner_position: Optional[str] = None
    cycle_number: int
    duration_minutes: Optional[float] = None
    is_valid: bool
    notes: Optional[str] = None
    recorded_at: datetime

    class Config:
        from_attributes = True

class CalculationRead(BaseModel):
    id: str
    test_session_id: str
    observation_id: Optional[str] = None
    test_type: TestTypeEnum
    calculated_indication: float # P
    uncorrected_error: float # E
    zero_error: float # E_0
    corrected_error: float # E_c
    mpe_limit: float # |MPE|
    error_mpe_ratio: float
    compliance_result: ComplianceResultEnum
    rule_code: str
    clause_reference: str
    formula_used: str
    explanation_text: str
    calculated_at: datetime

    class Config:
        from_attributes = True

class TestSessionCreate(BaseModel):
    instrument_id: str
    laboratory_id: Optional[str] = None
    standard_version_id: Optional[str] = None
    test_mode: TestModeEnum = TestModeEnum.LABORATORY_EVALUATION
    temperature_celsius: float = 21.5
    humidity_percent: float = 52.0
    pressure_hpa: Optional[float] = 1013.25
    test_location: str = "Metrology Laboratory Bench A-1"
    weights_kit_reference: str = "Class F1 Standard Mass Set (Cert: STD-2026-0891)"

class TestSessionUpdate(BaseModel):
    status: Optional[SessionStatusEnum] = None
    temperature_celsius: Optional[float] = None
    humidity_percent: Optional[float] = None
    pressure_hpa: Optional[float] = None
    reviewer_notes: Optional[str] = None
    approver_notes: Optional[str] = None

class TestSessionRead(BaseModel):
    id: str
    session_code: str
    instrument_id: str
    laboratory_id: Optional[str] = None
    standard_version_id: str
    operator_id: str
    test_mode: TestModeEnum
    status: SessionStatusEnum
    overall_compliance: ComplianceResultEnum
    temperature_celsius: float
    humidity_percent: float
    pressure_hpa: Optional[float] = None
    test_location: str
    weights_kit_reference: str
    start_time: datetime
    end_time: Optional[datetime] = None
    reviewer_notes: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    approver_notes: Optional[str] = None
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    instrument: Optional[InstrumentRead] = None
    observations: List[ObservationRead] = []
    calculations: List[CalculationRead] = []

    class Config:
        from_attributes = True

class ReviewSubmitRequest(BaseModel):
    reviewer_notes: str
    action: str = "APPROVE" # APPROVE, REJECT_CORRECTION_REQUIRED

class ApprovalSubmitRequest(BaseModel):
    approver_notes: str
    action: str = "RELEASE" # RELEASE, REJECT
