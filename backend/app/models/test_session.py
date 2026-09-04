import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, Enum as SQLEnum, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.enums import TestModeEnum, SessionStatusEnum, TestTypeEnum, ComplianceResultEnum

class TestSession(Base):
    __tablename__ = "test_sessions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_code = Column(String(100), unique=True, index=True, nullable=False) # e.g. TS-2026-00042
    instrument_id = Column(String(36), ForeignKey("instruments.id"), nullable=False)
    laboratory_id = Column(String(36), ForeignKey("laboratories.id"), nullable=True)
    standard_version_id = Column(String(36), ForeignKey("standard_versions.id"), nullable=False)
    operator_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    
    test_mode = Column(SQLEnum(TestModeEnum), default=TestModeEnum.LABORATORY_EVALUATION, nullable=False)
    status = Column(SQLEnum(SessionStatusEnum), default=SessionStatusEnum.DRAFT, index=True, nullable=False)
    overall_compliance = Column(SQLEnum(ComplianceResultEnum), default=ComplianceResultEnum.NOT_EVALUATED, nullable=False)
    
    # Environmental context
    temperature_celsius = Column(Float, default=21.5, nullable=False)
    humidity_percent = Column(Float, default=52.0, nullable=False)
    pressure_hpa = Column(Float, default=1013.25, nullable=True)
    test_location = Column(String(255), default="Metrology Laboratory Bench A-1", nullable=False)
    weights_kit_reference = Column(String(255), default="Class F1 Standard Mass Set (Cert: STD-2026-0891)", nullable=False)
    
    start_time = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    end_time = Column(DateTime, nullable=True)
    
    # Review & Approval tracking
    reviewer_notes = Column(Text, nullable=True)
    reviewed_by = Column(String(255), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    
    approver_notes = Column(Text, nullable=True)
    approved_by = Column(String(255), nullable=True)
    approved_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    instrument = relationship("Instrument", back_populates="test_sessions")
    laboratory = relationship("Laboratory", back_populates="test_sessions")
    standard_version = relationship("StandardVersion", back_populates="test_sessions")
    operator = relationship("User", back_populates="test_sessions_created", foreign_keys=[operator_id])
    
    observations = relationship("TestObservation", back_populates="test_session", cascade="all, delete-orphan")
    calculations = relationship("TestCalculation", back_populates="test_session", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="test_session")
    evidence_files = relationship("EvidenceFile", back_populates="test_session")

class TestObservation(Base):
    __tablename__ = "test_observations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    test_session_id = Column(String(36), ForeignKey("test_sessions.id"), nullable=False)
    test_type = Column(SQLEnum(TestTypeEnum), nullable=False)
    
    sequence_order = Column(Integer, default=1, nullable=False)
    load_step_index = Column(Integer, default=1, nullable=False)
    
    nominal_load = Column(Float, nullable=False)
    applied_load = Column(Float, nullable=False) # L
    load_unit = Column(String(20), default="kg", nullable=False)
    
    raw_indication = Column(Float, nullable=False) # I
    delta_l = Column(Float, default=0.0, nullable=False) # delta L for rounding elimination
    
    zero_indication = Column(Float, default=0.0, nullable=False) # I_0
    zero_delta_l = Column(Float, default=0.0, nullable=False) # delta L_0
    
    direction = Column(String(10), default="INCREASING", nullable=False) # INCREASING, DECREASING
    corner_position = Column(String(50), nullable=True) # CENTER, FRONT_LEFT, BACK_LEFT, BACK_RIGHT, FRONT_RIGHT
    cycle_number = Column(Integer, default=1, nullable=False) # For repeatability runs 1..10
    duration_minutes = Column(Float, nullable=True) # For creep/warmup
    
    is_valid = Column(Boolean, default=True, nullable=False)
    notes = Column(Text, nullable=True)
    recorded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    test_session = relationship("TestSession", back_populates="observations")
    calculations = relationship("TestCalculation", back_populates="observation", cascade="all, delete-orphan")

class TestCalculation(Base):
    __tablename__ = "test_calculations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    test_session_id = Column(String(36), ForeignKey("test_sessions.id"), nullable=False)
    observation_id = Column(String(36), ForeignKey("test_observations.id"), nullable=True)
    test_type = Column(SQLEnum(TestTypeEnum), nullable=False)
    
    calculated_indication = Column(Float, nullable=False) # P = I + 0.5e - delta_l
    uncorrected_error = Column(Float, nullable=False) # E = P - L
    zero_error = Column(Float, default=0.0, nullable=False) # E_0
    corrected_error = Column(Float, nullable=False) # E_c = E - E_0
    
    mpe_limit = Column(Float, nullable=False) # |MPE| in instrument units
    error_mpe_ratio = Column(Float, nullable=False) # |E_c| / MPE
    
    compliance_result = Column(SQLEnum(ComplianceResultEnum), nullable=False) # PASS, FAIL, WARNING
    rule_code = Column(String(100), nullable=False) # e.g. R76-2006-MPE-01
    clause_reference = Column(String(100), nullable=False) # Clause 3.5.1
    formula_used = Column(String(255), nullable=False)
    explanation_text = Column(Text, nullable=False)
    calculated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    test_session = relationship("TestSession", back_populates="calculations")
    observation = relationship("TestObservation", back_populates="calculations")
