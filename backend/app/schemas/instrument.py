from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.enums import AccuracyClassEnum, InstrumentStatusEnum

class ManufacturerBase(BaseModel):
    name: str
    address: str
    contact_email: str
    contact_phone: Optional[str] = None
    country: str = "India"
    registration_number: Optional[str] = None

class ManufacturerCreate(ManufacturerBase):
    pass

class ManufacturerRead(ManufacturerBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class LaboratoryBase(BaseModel):
    name: str
    lab_code: str
    address: str
    accreditation_number: str
    accreditation_body: str = "NABL / OIML Issuing Authority"
    contact_person: str
    email: str
    phone: Optional[str] = None

class LaboratoryCreate(LaboratoryBase):
    pass

class LaboratoryRead(LaboratoryBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class InstrumentComponentBase(BaseModel):
    component_type: str
    part_number: str
    serial_number: Optional[str] = None
    batch_number: str
    supplier: Optional[str] = None
    installed_date: date = Field(default_factory=date.today)
    status: str = "ACTIVE"

class InstrumentComponentRead(InstrumentComponentBase):
    id: str
    instrument_id: str

    class Config:
        from_attributes = True

class CalibrationRecordBase(BaseModel):
    calibration_date: date
    valid_until: date
    certificate_number: str
    standard_weights_used: str
    expanded_uncertainty: Optional[str] = "U = 0.05 g (k=2)"
    coverage_factor_k: float = 2.0
    calibrated_by: str
    remarks: Optional[str] = None
    laboratory_id: Optional[str] = None

class CalibrationRecordCreate(CalibrationRecordBase):
    pass

class CalibrationRecordRead(CalibrationRecordBase):
    id: str
    instrument_id: str
    created_at: datetime

    class Config:
        from_attributes = True

class InstrumentBase(BaseModel):
    model: str
    serial_number: str
    manufacturer_id: str
    accuracy_class: AccuracyClassEnum
    max_capacity: float
    min_capacity: float
    verification_scale_interval: float # e
    display_resolution: float # d
    tare_capacity: Optional[float] = None
    unit: str = "kg"
    platform_type: str = "Flat Rectangular Platter"
    platform_dimensions: Optional[str] = "500x500 mm"
    load_cell_model: Optional[str] = None
    load_cell_serial: Optional[str] = None
    load_cell_batch: Optional[str] = None
    pcb_version: Optional[str] = None
    firmware_version: Optional[str] = None
    software_version: Optional[str] = None
    date_of_manufacture: date = Field(default_factory=date.today)
    country_of_manufacture: str = "India"
    production_line: Optional[str] = "Line-1"
    production_station: Optional[str] = "Station-A"
    notes: Optional[str] = None

class InstrumentCreate(InstrumentBase):
    instrument_id: Optional[str] = None

class InstrumentUpdate(BaseModel):
    status: Optional[InstrumentStatusEnum] = None
    firmware_version: Optional[str] = None
    software_version: Optional[str] = None
    notes: Optional[str] = None

class InstrumentRead(InstrumentBase):
    id: str
    instrument_id: str
    scale_interval_count: int
    status: InstrumentStatusEnum
    created_at: datetime
    updated_at: datetime
    manufacturer: Optional[ManufacturerRead] = None

    class Config:
        from_attributes = True

class InstrumentPassportRead(InstrumentRead):
    components: List[InstrumentComponentRead] = []
    calibrations: List[CalibrationRecordRead] = []
    total_test_sessions: int = 0
    total_reports: int = 0
    risk_level: str = "LOW"
    risk_score: float = 12.0
