from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from app.models.enums import AccuracyClassEnum, TestTypeEnum, ComplianceResultEnum

class SandboxCalculationRequest(BaseModel):
    accuracy_class: AccuracyClassEnum
    max_capacity: float
    verification_scale_interval: float # e
    applied_load: float # L
    raw_indication: float # I
    delta_l: float = 0.0 # Delta L
    zero_indication: float = 0.0 # I_0
    zero_delta_l: float = 0.0 # Delta L_0
    test_type: TestTypeEnum = TestTypeEnum.WEIGHING_PERFORMANCE
    unit: str = "kg"
    corner_position: Optional[str] = None
    is_in_service: bool = False # If True, MPE is doubled

class SandboxStepResult(BaseModel):
    step_name: str
    formula: str
    substituted_values: str
    result_value: float
    unit: str
    explanation: str

class SandboxCalculationResponse(BaseModel):
    accuracy_class: AccuracyClassEnum
    applied_load: float
    raw_indication: float
    verification_scale_interval: float
    scale_divisions_n: float # m / e
    
    calculated_indication_p: float
    uncorrected_error_e: float
    zero_error_e0: float
    corrected_error_ec: float
    
    mpe_limit: float
    mpe_zone_description: str
    error_mpe_ratio: float
    compliance_result: ComplianceResultEnum
    
    applicable_rule: str
    clause_reference: str
    steps: List[SandboxStepResult]
    summary_explanation: str
