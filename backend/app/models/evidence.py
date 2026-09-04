import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, Enum as SQLEnum, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.enums import EvidenceCategoryEnum

class EvidenceFile(Base):
    __tablename__ = "evidence_files"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    file_code = Column(String(100), unique=True, index=True, nullable=False) # e.g. EV-2026-00891
    
    instrument_id = Column(String(36), ForeignKey("instruments.id"), nullable=False)
    test_session_id = Column(String(36), ForeignKey("test_sessions.id"), nullable=True)
    report_id = Column(String(36), ForeignKey("reports.id"), nullable=True)
    uploader_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    
    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(255), nullable=False)
    mime_type = Column(String(100), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    sha256_hash = Column(String(64), nullable=False)
    
    category = Column(SQLEnum(EvidenceCategoryEnum), default=EvidenceCategoryEnum.TEST_SETUP, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    instrument = relationship("Instrument", back_populates="evidence_files")
    test_session = relationship("TestSession", back_populates="evidence_files")
    report = relationship("Report", back_populates="evidence_files")
    uploader = relationship("User", back_populates="evidence_files")
