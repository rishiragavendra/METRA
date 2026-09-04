from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel
from app.models.enums import RuleStatusEnum, TestTypeEnum, AccuracyClassEnum

class StandardBase(BaseModel):
    code: str
    title: str
    organization: str = "OIML"
    description: Optional[str] = None

class StandardRead(StandardBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class StandardVersionBase(BaseModel):
    version_tag: str
    publication_year: int
    is_active: bool = True
    effective_date: datetime
    notes: Optional[str] = None

class StandardVersionRead(StandardVersionBase):
    id: str
    standard_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class RuleVersionBase(BaseModel):
    version_number: str
    status: RuleStatusEnum = RuleStatusEnum.ACTIVE
    clause_reference: str
    description: str
    formula_expression: str
    parameters_schema: Optional[Dict[str, Any]] = None
    criteria_definition: Dict[str, Any]
    applicability_conditions: Optional[Dict[str, Any]] = None
    effective_date: datetime
    source_reference: str = "OIML R 76-1 Edition 2006 (E)"
    created_by: str = "System Metrologist"

class RuleVersionRead(RuleVersionBase):
    id: str
    rule_id: str
    retired_date: Optional[datetime] = None
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True

class RuleBase(BaseModel):
    rule_code: str
    title: str
    test_type: TestTypeEnum
    clause_reference: str
    current_version: str = "1.0.0"

class RuleCreate(RuleBase):
    standard_version_id: str
    initial_version: RuleVersionBase

class RuleRead(RuleBase):
    id: str
    standard_version_id: str
    created_at: datetime
    rule_versions: List[RuleVersionRead] = []

    class Config:
        from_attributes = True

class TestDefinitionRead(BaseModel):
    id: str
    test_type: TestTypeEnum
    name: str
    clause_reference: str
    purpose: str
    procedure_summary: str
    required_setup: str
    applicable_classes: List[str]
    min_observations: int

    class Config:
        from_attributes = True

class ApplicabilityCheckRequest(BaseModel):
    accuracy_class: AccuracyClassEnum
    max_capacity: float
    verification_scale_interval: float
    scale_interval_count: int
    has_tare_device: bool = True

class ApplicableTestItem(BaseModel):
    test_type: TestTypeEnum
    name: str
    clause_reference: str
    is_applicable: bool
    reason: str
    recommended_min_load_steps: int

class ApplicabilityCheckResponse(BaseModel):
    instrument_class: AccuracyClassEnum
    total_applicable_tests: int
    applicable_tests: List[ApplicableTestItem]
