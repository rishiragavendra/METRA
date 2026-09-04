import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, DateTime, Enum as SQLEnum, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.enums import AnomalySeverityEnum, InvestigationStatusEnum

class AnomalyRecord(Base):
    __tablename__ = "anomaly_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    anomaly_code = Column(String(100), unique=True, index=True, nullable=False) # e.g. ANOM-2026-0042
    
    instrument_id = Column(String(36), ForeignKey("instruments.id"), nullable=True)
    model_name = Column(String(100), index=True, nullable=False)
    batch_number = Column(String(100), index=True, nullable=True)
    station_name = Column(String(100), index=True, nullable=True)
    
    anomaly_type = Column(String(100), index=True, nullable=False) # e.g. REPEATABILITY_DEGRADATION, ECCENTRICITY_ASYMMETRY
    severity = Column(SQLEnum(AnomalySeverityEnum), default=AnomalySeverityEnum.WARNING, nullable=False)
    
    metric_name = Column(String(100), nullable=False) # e.g. Repeatability Spread (g)
    observed_value = Column(Float, nullable=False)
    baseline_value = Column(Float, nullable=False)
    threshold_value = Column(Float, nullable=False)
    unit = Column(String(20), default="g", nullable=False)
    
    description = Column(Text, nullable=False)
    potential_correlations = Column(JSON, nullable=True) # e.g. ["Load-cell batch LC-17", "Assembly Station 3"]
    status = Column(String(50), default="OPEN", nullable=False) # OPEN, INVESTIGATING, RESOLVED
    detected_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    instrument = relationship("Instrument", back_populates="anomalies")
    investigations = relationship("InvestigationRecord", back_populates="anomaly", cascade="all, delete-orphan")

class InvestigationRecord(Base):
    __tablename__ = "investigation_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    investigation_code = Column(String(100), unique=True, index=True, nullable=False) # e.g. INV-2026-0012
    anomaly_id = Column(String(36), ForeignKey("anomaly_records.id"), nullable=True)
    
    title = Column(String(255), nullable=False)
    status = Column(SQLEnum(InvestigationStatusEnum), default=InvestigationStatusEnum.OPEN, nullable=False)
    lead_investigator = Column(String(255), nullable=False)
    
    problem_statement = Column(Text, nullable=False)
    five_whys_analysis = Column(JSON, nullable=True) # List of 5 why questions/answers
    contributing_factors = Column(JSON, nullable=True) # Component, Process, Environment, Operator
    final_conclusion = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    closed_at = Column(DateTime, nullable=True)

    anomaly = relationship("AnomalyRecord", back_populates="investigations")
    actions = relationship("CorrectiveActionRecord", back_populates="investigation", cascade="all, delete-orphan")

class CorrectiveActionRecord(Base):
    __tablename__ = "corrective_action_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    investigation_id = Column(String(36), ForeignKey("investigation_records.id"), nullable=False)
    
    action_description = Column(Text, nullable=False)
    assigned_to = Column(String(255), nullable=False)
    due_date = Column(DateTime, nullable=False)
    status = Column(String(50), default="PENDING", nullable=False) # PENDING, IN_PROGRESS, COMPLETED
    verification_notes = Column(Text, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    investigation = relationship("InvestigationRecord", back_populates="actions")

class RiskAssessmentRecord(Base):
    __tablename__ = "risk_assessment_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    instrument_id = Column(String(36), ForeignKey("instruments.id"), nullable=False)
    
    risk_score = Column(Float, nullable=False) # 0.0 to 100.0
    risk_level = Column(String(20), nullable=False) # LOW, MEDIUM, HIGH
    factors_json = Column(JSON, nullable=False) # Detailed weights and factor explanations
    summary_reason = Column(Text, nullable=False)
    assessed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
