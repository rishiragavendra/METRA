import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, Enum as SQLEnum, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.enums import ReportStatusEnum, ComplianceResultEnum

class Report(Base):
    __tablename__ = "reports"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    report_number = Column(String(100), unique=True, index=True, nullable=False) # e.g. TR-R76-2026-00123
    
    instrument_id = Column(String(36), ForeignKey("instruments.id"), nullable=False)
    test_session_id = Column(String(36), ForeignKey("test_sessions.id"), unique=True, nullable=False)
    
    current_revision = Column(String(20), default="R0", nullable=False) # R0, R1, R2, R3
    status = Column(SQLEnum(ReportStatusEnum), default=ReportStatusEnum.DRAFT, index=True, nullable=False)
    overall_evaluation = Column(SQLEnum(ComplianceResultEnum), default=ComplianceResultEnum.PASS, nullable=False)
    
    pdf_filename = Column(String(255), nullable=True)
    docx_filename = Column(String(255), nullable=True)
    machine_readable_payload = Column(JSON, nullable=True) # Full structured OIML test report JSON
    
    qr_verification_hash = Column(String(64), unique=True, index=True, nullable=False)
    verification_token = Column(String(100), unique=True, index=True, nullable=False)
    
    technical_reviewer = Column(String(255), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    
    authorized_signatory = Column(String(255), nullable=True)
    approved_at = Column(DateTime, nullable=True)
    
    released_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    instrument = relationship("Instrument", back_populates="reports")
    test_session = relationship("TestSession", back_populates="reports")
    evidence_files = relationship("EvidenceFile", back_populates="report")
    revisions = relationship("ReportRevision", back_populates="report", cascade="all, delete-orphan")
    signatures = relationship("ReportSignature", back_populates="report", cascade="all, delete-orphan")

class ReportRevision(Base):
    __tablename__ = "report_revisions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    report_id = Column(String(36), ForeignKey("reports.id"), nullable=False)
    
    revision_index = Column(Integer, default=0, nullable=False) # 0, 1, 2, 3
    revision_tag = Column(String(20), nullable=False) # R0, R1, R2, R3
    change_summary = Column(Text, nullable=False)
    reason_for_change = Column(Text, nullable=True)
    author_name = Column(String(255), nullable=False)
    pdf_path = Column(String(255), nullable=True)
    docx_path = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    report = relationship("Report", back_populates="revisions")

class ReportSignature(Base):
    __tablename__ = "report_signatures"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    report_id = Column(String(36), ForeignKey("reports.id"), nullable=False)
    
    signer_name = Column(String(255), nullable=False)
    signer_title = Column(String(255), nullable=False)
    signer_role = Column(String(100), nullable=False)
    signature_digest = Column(String(128), nullable=False) # Cryptographic hash of report metadata
    signature_algorithm = Column(String(50), default="SHA256-RSA-SIM", nullable=False)
    signed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    report = relationship("Report", back_populates="signatures")
