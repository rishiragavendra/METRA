import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, Enum as SQLEnum, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.enums import RuleStatusEnum, TestTypeEnum

class Standard(Base):
    __tablename__ = "standards"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    code = Column(String(50), unique=True, index=True, nullable=False) # e.g. OIML R 76
    title = Column(String(255), nullable=False) # Non-automatic weighing instruments
    organization = Column(String(100), default="OIML", nullable=False) # OIML / Legal Metrology India
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    versions = relationship("StandardVersion", back_populates="standard", cascade="all, delete-orphan")

class StandardVersion(Base):
    __tablename__ = "standard_versions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    standard_id = Column(String(36), ForeignKey("standards.id"), nullable=False)
    version_tag = Column(String(50), nullable=False) # e.g. 2006 (E)
    publication_year = Column(Integer, nullable=False) # e.g. 2006
    is_active = Column(Boolean, default=True, nullable=False)
    effective_date = Column(DateTime, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    standard = relationship("Standard", back_populates="versions")
    rules = relationship("Rule", back_populates="standard_version", cascade="all, delete-orphan")
    test_sessions = relationship("TestSession", back_populates="standard_version")

class Rule(Base):
    __tablename__ = "rules"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    standard_version_id = Column(String(36), ForeignKey("standard_versions.id"), nullable=False)
    rule_code = Column(String(100), index=True, nullable=False) # e.g. R76-2006-MPE-01, R76-2006-REPEATABILITY-01
    title = Column(String(255), nullable=False)
    test_type = Column(SQLEnum(TestTypeEnum), nullable=False)
    clause_reference = Column(String(100), nullable=False) # e.g. Clause 3.5.1 / A.4.4.1
    current_version = Column(String(20), default="1.0.0", nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    standard_version = relationship("StandardVersion", back_populates="rules")
    rule_versions = relationship("RuleVersion", back_populates="rule", cascade="all, delete-orphan")

class RuleVersion(Base):
    __tablename__ = "rule_versions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    rule_id = Column(String(36), ForeignKey("rules.id"), nullable=False)
    version_number = Column(String(20), nullable=False) # e.g. 1.0.0
    status = Column(SQLEnum(RuleStatusEnum), default=RuleStatusEnum.ACTIVE, index=True, nullable=False)
    
    clause_reference = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    formula_expression = Column(Text, nullable=False)
    parameters_schema = Column(JSON, nullable=True) # Input variable declarations
    criteria_definition = Column(JSON, nullable=False) # MPE limits, threshold logic
    applicability_conditions = Column(JSON, nullable=True) # Classes applicable (I, II, III, IIII), load constraints
    
    effective_date = Column(DateTime, nullable=False)
    retired_date = Column(DateTime, nullable=True)
    source_reference = Column(String(255), default="OIML R 76-1 Edition 2006 (E)", nullable=False)
    
    created_by = Column(String(255), default="System Metrologist", nullable=False)
    approved_by = Column(String(255), nullable=True)
    approved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    rule = relationship("Rule", back_populates="rule_versions")

class TestDefinition(Base):
    __tablename__ = "test_definitions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    test_type = Column(SQLEnum(TestTypeEnum), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    clause_reference = Column(String(100), nullable=False)
    purpose = Column(Text, nullable=False)
    procedure_summary = Column(Text, nullable=False)
    required_setup = Column(Text, nullable=False)
    applicable_classes = Column(JSON, nullable=False) # e.g. ["CLASS_I", "CLASS_II", "CLASS_III", "CLASS_IIII"]
    min_observations = Column(Integer, default=5, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
