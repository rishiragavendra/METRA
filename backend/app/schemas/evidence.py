from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from app.models.enums import EvidenceCategoryEnum

class EvidenceFileRead(BaseModel):
    id: str
    file_code: str
    instrument_id: str
    test_session_id: Optional[str] = None
    report_id: Optional[str] = None
    uploader_id: str
    original_filename: str
    stored_filename: str
    mime_type: str
    file_size_bytes: int
    sha256_hash: str
    category: EvidenceCategoryEnum
    title: str
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class EvidenceUploadResponse(BaseModel):
    id: str
    file_code: str
    original_filename: str
    category: EvidenceCategoryEnum
    sha256_hash: str
    message: str

class ChecklistItem(BaseModel):
    category: EvidenceCategoryEnum
    title: str
    is_uploaded: bool
    file_count: int
    latest_file_id: Optional[str] = None

class EvidenceChecklistResponse(BaseModel):
    instrument_id: str
    total_required: int
    total_uploaded: int
    completion_percentage: float
    items: List[ChecklistItem]
