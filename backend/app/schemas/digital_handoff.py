from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel
from app.schemas.instrument import InstrumentRead, InstrumentComponentRead, CalibrationRecordRead
from app.schemas.test_session import ObservationRead, CalculationRead

class DigitalHandoffPackage(BaseModel):
    package_id: str
    exported_at: datetime
    export_version: str = "1.0.0"
    source_organization: str
    export_notes: Optional[str] = None
    instrument: InstrumentRead
    components: List[InstrumentComponentRead] = []
    calibrations: List[CalibrationRecordRead] = []
    factory_test_sessions: List[Dict[str, Any]] = []
    risk_assessment: Optional[Dict[str, Any]] = None
    digital_signature: str

class HandoffExportRequest(BaseModel):
    instrument_id: str
    export_notes: Optional[str] = "Factory pre-evaluation test records digital handoff package"

class HandoffImportRequest(BaseModel):
    package_data: DigitalHandoffPackage
    target_laboratory_id: Optional[str] = None
    create_lab_session: bool = True
