import uuid
from datetime import datetime, date, timezone
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, Date, Enum as SQLEnum, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.enums import AccuracyClassEnum, InstrumentStatusEnum

class Manufacturer(Base):
    __tablename__ = "manufacturers"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), unique=True, index=True, nullable=False)
    address = Column(Text, nullable=False)
    contact_email = Column(String(255), nullable=False)
    contact_phone = Column(String(50), nullable=True)
    country = Column(String(100), default="India", nullable=False)
    registration_number = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    instruments = relationship("Instrument", back_populates="manufacturer")

class Laboratory(Base):
    __tablename__ = "laboratories"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), unique=True, index=True, nullable=False)
    lab_code = Column(String(100), unique=True, index=True, nullable=False)
    address = Column(Text, nullable=False)
    accreditation_number = Column(String(100), nullable=False) # e.g. NABL / ISO/IEC 17025
    accreditation_body = Column(String(100), default="NABL / OIML Issuing Authority", nullable=False)
    contact_person = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    test_sessions = relationship("TestSession", back_populates="laboratory")
    calibrations = relationship("CalibrationRecord", back_populates="laboratory")

class Instrument(Base):
    __tablename__ = "instruments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    instrument_id = Column(String(100), unique=True, index=True, nullable=False) # e.g. NAWI-2026-000123
    model = Column(String(100), index=True, nullable=False)
    serial_number = Column(String(100), unique=True, index=True, nullable=False)
    manufacturer_id = Column(String(36), ForeignKey("manufacturers.id"), nullable=False)
    
    accuracy_class = Column(SQLEnum(AccuracyClassEnum), nullable=False)
    max_capacity = Column(Float, nullable=False) # Max
    min_capacity = Column(Float, nullable=False) # Min
    verification_scale_interval = Column(Float, nullable=False) # e
    display_resolution = Column(Float, nullable=False) # d
    tare_capacity = Column(Float, nullable=True) # Max_T
    unit = Column(String(20), default="kg", nullable=False)
    scale_interval_count = Column(Integer, nullable=False) # n = Max / e
    
    platform_type = Column(String(100), default="Flat Rectangular Platter", nullable=False)
    platform_dimensions = Column(String(100), nullable=True) # e.g. 500x500 mm
    
    load_cell_model = Column(String(100), nullable=True)
    load_cell_serial = Column(String(100), nullable=True)
    load_cell_batch = Column(String(100), index=True, nullable=True)
    
    pcb_version = Column(String(50), nullable=True)
    firmware_version = Column(String(50), nullable=True)
    software_version = Column(String(50), nullable=True)
    
    date_of_manufacture = Column(Date, default=date.today, nullable=False)
    country_of_manufacture = Column(String(100), default="India", nullable=False)
    production_line = Column(String(100), index=True, nullable=True)
    production_station = Column(String(100), index=True, nullable=True)
    
    status = Column(SQLEnum(InstrumentStatusEnum), default=InstrumentStatusEnum.ACTIVE, index=True, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    manufacturer = relationship("Manufacturer", back_populates="instruments")
    components = relationship("InstrumentComponent", back_populates="instrument", cascade="all, delete-orphan")
    calibrations = relationship("CalibrationRecord", back_populates="instrument", cascade="all, delete-orphan")
    test_sessions = relationship("TestSession", back_populates="instrument")
    evidence_files = relationship("EvidenceFile", back_populates="instrument")
    reports = relationship("Report", back_populates="instrument")
    anomalies = relationship("AnomalyRecord", back_populates="instrument")

class InstrumentComponent(Base):
    __tablename__ = "instrument_components"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    instrument_id = Column(String(36), ForeignKey("instruments.id"), nullable=False)
    component_type = Column(String(100), nullable=False) # LOAD_CELL, PCB, SENSOR, DISPLAY, POWER
    part_number = Column(String(100), nullable=False)
    serial_number = Column(String(100), nullable=True)
    batch_number = Column(String(100), index=True, nullable=False)
    supplier = Column(String(255), nullable=True)
    installed_date = Column(Date, default=date.today, nullable=False)
    status = Column(String(50), default="ACTIVE", nullable=False)

    instrument = relationship("Instrument", back_populates="components")

class CalibrationRecord(Base):
    __tablename__ = "calibration_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    instrument_id = Column(String(36), ForeignKey("instruments.id"), nullable=False)
    laboratory_id = Column(String(36), ForeignKey("laboratories.id"), nullable=True)
    
    calibration_date = Column(Date, nullable=False)
    valid_until = Column(Date, nullable=False)
    certificate_number = Column(String(100), unique=True, nullable=False)
    standard_weights_used = Column(Text, nullable=False) # e.g. Class F1 Standard Weights Set
    expanded_uncertainty = Column(String(100), nullable=True) # e.g. U = 0.05 g (k=2)
    coverage_factor_k = Column(Float, default=2.0, nullable=False)
    calibrated_by = Column(String(255), nullable=False)
    remarks = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    instrument = relationship("Instrument", back_populates="calibrations")
    laboratory = relationship("Laboratory", back_populates="calibrations")
