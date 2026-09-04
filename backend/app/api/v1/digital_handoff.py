from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.auth import User
from app.models.enums import AuditActionEnum
from app.schemas.digital_handoff import (
    DigitalHandoffPackage,
    HandoffExportRequest,
    HandoffImportRequest
)
from app.services.digital_handoff_service import DigitalHandoffService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/digital-handoff", tags=["Digital Factory-to-Lab Handoff"])

@router.post("/export")
def export_digital_package(
    req: HandoffExportRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        package = DigitalHandoffService.export_factory_package(
            db=db,
            instrument_id=req.instrument_id,
            notes=req.export_notes
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.HANDOFF_EXPORTED,
        resource_type="HANDOFF_PACKAGE",
        resource_id=package.get("package_id"),
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"package_id": package.get("package_id"), "signature": package.get("digital_signature")}
    )

    return package

@router.post("/import")
def import_digital_package(
    req: HandoffImportRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = DigitalHandoffService.verify_and_import_package(
        db=db,
        package_data=req.package_data.dict(),
        target_laboratory_id=req.target_laboratory_id
    )

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.HANDOFF_IMPORTED,
        resource_type="HANDOFF_PACKAGE",
        resource_id=req.package_data.package_id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"is_verified": res["is_verified"], "package_id": req.package_data.package_id}
    )

    return res
