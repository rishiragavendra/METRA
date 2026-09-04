from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel
from app.models.enums import AnomalySeverityEnum, InvestigationStatusEnum

class QualityMetricsSummary(BaseModel):
    total_instruments: int
    tests_today: int
    in_progress_sessions: int
    under_review_sessions: int
    completed_reports: int
    pass_count: int
    warning_count: int
    fail_count: int
    high_risk_count: int
    first_pass_yield_percentage: float

class AnomalyRead(BaseModel):
    id: str
    anomaly_code: str
    instrument_id: Optional[str] = None
    model_name: str
    batch_number: Optional[str] = None
    station_name: Optional[str] = None
    anomaly_type: str
    severity: AnomalySeverityEnum
    metric_name: str
    observed_value: float
    baseline_value: float
    threshold_value: float
    unit: str
    description: str
    potential_correlations: Optional[List[str]] = None
    status: str
    detected_at: datetime

    class Config:
        from_attributes = True

class CorrectiveActionCreate(BaseModel):
    action_description: str
    assigned_to: str
    due_date: datetime

class CorrectiveActionRead(BaseModel):
    id: str
    investigation_id: str
    action_description: str
    assigned_to: str
    due_date: datetime
    status: str
    verification_notes: Optional[str] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class InvestigationCreate(BaseModel):
    anomaly_id: Optional[str] = None
    title: str
    lead_investigator: str
    problem_statement: str
    five_whys_analysis: Optional[List[Dict[str, str]]] = None
    contributing_factors: Optional[Dict[str, List[str]]] = None

class InvestigationRead(BaseModel):
    id: str
    investigation_code: str
    anomaly_id: Optional[str] = None
    title: str
    status: InvestigationStatusEnum
    lead_investigator: str
    problem_statement: str
    five_whys_analysis: Optional[List[Dict[str, str]]] = None
    contributing_factors: Optional[Dict[str, List[str]]] = None
    final_conclusion: Optional[str] = None
    created_at: datetime
    closed_at: Optional[datetime] = None
    actions: List[CorrectiveActionRead] = []

    class Config:
        from_attributes = True

class RiskAssessmentRead(BaseModel):
    id: str
    instrument_id: str
    risk_score: float
    risk_level: str
    factors_json: Dict[str, Any]
    summary_reason: str
    assessed_at: datetime

    class Config:
        from_attributes = True

class PlatterHeatmapData(BaseModel):
    corner_position: str
    avg_error_grams: float
    max_error_grams: float
    sample_count: int
    status: str

class RepeatabilityTrendPoint(BaseModel):
    date: str
    batch: str
    model: str
    std_dev_grams: float
    max_spread_grams: float
    mpe_limit_grams: float
    is_anomaly: bool
