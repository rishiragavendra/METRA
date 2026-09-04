import os
import uuid
import hashlib
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.auth import User
from app.models.instrument import Instrument
from app.models.evidence import EvidenceFile
from app.models.enums import EvidenceCategoryEnum, AuditActionEnum
from app.schemas.evidence import (
    EvidenceFileRead,
    EvidenceUploadResponse,
    EvidenceChecklistResponse,
    ChecklistItem
)
from app.services.audit_service import AuditService

router = APIRouter(prefix="/evidence", tags=["Digital Evidence Vault"])

@router.post("/upload", response_model=EvidenceUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_evidence_file(
    instrument_id: str = Form(...),
    test_session_id: Optional[str] = Form(None),
    report_id: Optional[str] = Form(None),
    category: EvidenceCategoryEnum = Form(EvidenceCategoryEnum.TEST_SETUP),
    title: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    inst = db.query(Instrument).filter(Instrument.id == instrument_id).first()
    if not inst:
        raise HTTPException(status_code=404, detail="Instrument not found.")

    # Validate file size & MIME
    file_content = await file.read()
    file_size = len(file_content)
    if file_size > (settings.MAX_FILE_SIZE_MB * 1024 * 1024):
        raise HTTPException(status_code=400, detail=f"File exceeds maximum allowed size of {settings.MAX_FILE_SIZE_MB}MB.")

    if file.content_type not in settings.ALLOWED_MIME_TYPES:
        raise HTTPException(status_code=400, detail=f"File MIME type '{file.content_type}' is not allowed.")

    # Compute SHA-256 integrity hash
    sha256_hash = hashlib.sha256(file_content).hexdigest()

    # Save with server-generated UUID
    ext = os.path.splitext(file.filename)[1]
    stored_filename = f"EV_{uuid.uuid4().hex}{ext}"
    target_path = os.path.join(settings.EVIDENCE_FOLDER, stored_filename)

    with open(target_path, "wb") as f:
        f.write(file_content)

    evidence_count = db.query(EvidenceFile).count() + 1
    file_code = f"EV-{datetime.now(timezone.utc).year}-{evidence_count:05d}"

    ev = EvidenceFile(
        file_code=file_code,
        instrument_id=inst.id,
        test_session_id=test_session_id,
        report_id=report_id,
        uploader_id=current_user.id,
        original_filename=file.filename,
        stored_filename=stored_filename,
        mime_type=file.content_type,
        file_size_bytes=file_size,
        sha256_hash=sha256_hash,
        category=category,
        title=title,
        description=description
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.EVIDENCE_UPLOADED,
        resource_type="EVIDENCE",
        resource_id=ev.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"filename": file.filename, "sha256": sha256_hash, "category": category.value}
    )

    return EvidenceUploadResponse(
        id=ev.id,
        file_code=ev.file_code,
        original_filename=ev.original_filename,
        category=ev.category,
        sha256_hash=ev.sha256_hash,
        message="Evidence file uploaded securely with verified SHA-256 integrity hash."
    )

@router.get("/instrument/{instrument_id}", response_model=List[EvidenceFileRead])
def list_instrument_evidence(instrument_id: str, db: Session = Depends(get_db)):
    return db.query(EvidenceFile).filter(EvidenceFile.instrument_id == instrument_id).order_by(EvidenceFile.created_at.desc()).all()

@router.get("/checklist/{instrument_id}", response_model=EvidenceChecklistResponse)
def get_evidence_checklist(instrument_id: str, db: Session = Depends(get_db)):
    required_cats = [
        (EvidenceCategoryEnum.NAMEPLATE, "Instrument Nameplate & Marking"),
        (EvidenceCategoryEnum.TEST_SETUP, "Standard Test Setup & Platter View"),
        (EvidenceCategoryEnum.CALIBRATION_CERT, "Calibration Certificate of Reference Mass"),
        (EvidenceCategoryEnum.SUPPORTING_DOC, "Laboratory / Technical Data Sheet")
    ]

    files = db.query(EvidenceFile).filter(EvidenceFile.instrument_id == instrument_id).all()
    uploaded_cats = {f.category: f for f in files}

    items = []
    total_uploaded = 0
    for cat, title in required_cats:
        is_up = cat in uploaded_cats
        if is_up:
            total_uploaded += 1
        items.append(ChecklistItem(
            category=cat,
            title=title,
            is_uploaded=is_up,
            file_count=sum(1 for f in files if f.category == cat),
            latest_file_id=uploaded_cats[cat].id if is_up else None
        ))

    pct = round((total_uploaded / len(required_cats)) * 100, 1)

    return EvidenceChecklistResponse(
        instrument_id=instrument_id,
        total_required=len(required_cats),
        total_uploaded=total_uploaded,
        completion_percentage=pct,
        items=items
    )

@router.get("/download/{file_id}")
def download_evidence(file_id: str, db: Session = Depends(get_db)):
    ev = db.query(EvidenceFile).filter(EvidenceFile.id == file_id).first()
    if not ev:
        raise HTTPException(status_code=404, detail="Evidence file not found.")

    file_path = os.path.join(settings.EVIDENCE_FOLDER, ev.stored_filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File content missing on storage.")

    return FileResponse(
        path=file_path,
        filename=ev.original_filename,
        media_type=ev.mime_type
    )
