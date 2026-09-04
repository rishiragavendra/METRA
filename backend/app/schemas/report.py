from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel
from app.models.enums import ReportStatusEnum, ComplianceResultEnum

class ReportRevisionRead(BaseModel):
    id: str
    revision_index: int
    revision_tag: str
    change_summary: str
    reason_for_change: Optional[str] = None
    author_name: str
    pdf_path: Optional[str] = None
    docx_path: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ReportSignatureRead(BaseModel):
    id: str
    signer_name: str
    signer_title: str
    signer_role: str
    signature_digest: str
    signature_algorithm: str
    signed_at: datetime

    class Config:
        from_attributes = True

class ReportRead(BaseModel):
    id: str
    report_number: str
    instrument_id: str
    test_session_id: str
    current_revision: str
    status: ReportStatusEnum
    overall_evaluation: ComplianceResultEnum
    pdf_filename: Optional[str] = None
    docx_filename: Optional[str] = None
    qr_verification_hash: str
    verification_token: str
    technical_reviewer: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    authorized_signatory: Optional[str] = None
    approved_at: Optional[datetime] = None
    released_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    revisions: List[ReportRevisionRead] = []
    signatures: List[ReportSignatureRead] = []

    class Config:
        from_attributes = True

class ReportGenerateRequest(BaseModel):
    test_session_id: str
    revision_notes: Optional[str] = "Initial test report generation"

class ReportVerifyResponse(BaseModel):
    is_valid: bool
    report_number: str
    instrument_model: str
    serial_number: str
    manufacturer_name: str
    laboratory_name: str
    status: ReportStatusEnum
    overall_evaluation: ComplianceResultEnum
    released_at: Optional[datetime] = None
    authorized_signatory: Optional[str] = None
    verification_digest: str
    message: str
