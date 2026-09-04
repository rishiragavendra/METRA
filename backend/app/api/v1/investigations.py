import uuid
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.auth import User
from app.models.analytics import InvestigationRecord, CorrectiveActionRecord, AnomalyRecord
from app.models.enums import InvestigationStatusEnum, AuditActionEnum
from app.schemas.analytics import (
    InvestigationCreate,
    InvestigationRead,
    CorrectiveActionCreate,
    CorrectiveActionRead
)
from app.services.audit_service import AuditService

router = APIRouter(prefix="/investigations", tags=["Root-Cause Investigations & Corrective Actions"])

@router.get("", response_model=List[InvestigationRead])
def list_investigations(db: Session = Depends(get_db)):
    return db.query(InvestigationRecord).order_by(InvestigationRecord.created_at.desc()).all()

@router.post("", response_model=InvestigationRead, status_code=status.HTTP_201_CREATED)
def create_investigation(
    inv_in: InvestigationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    inv_count = db.query(InvestigationRecord).count() + 1
    inv_code = f"INV-{datetime.now(timezone.utc).year}-{inv_count:04d}"

    inv = InvestigationRecord(
        investigation_code=inv_code,
        anomaly_id=inv_in.anomaly_id,
        title=inv_in.title,
        status=InvestigationStatusEnum.IN_PROGRESS,
        lead_investigator=inv_in.lead_investigator,
        problem_statement=inv_in.problem_statement,
        five_whys_analysis=inv_in.five_whys_analysis,
        contributing_factors=inv_in.contributing_factors
    )
    db.add(inv)
    db.commit()
    db.refresh(inv)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.CREATE,
        resource_type="INVESTIGATION",
        resource_id=inv.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"code": inv.investigation_code, "title": inv.title}
    )
    return inv

@router.get("/{investigation_id}", response_model=InvestigationRead)
def get_investigation(investigation_id: str, db: Session = Depends(get_db)):
    inv = db.query(InvestigationRecord).filter(
        (InvestigationRecord.id == investigation_id) | (InvestigationRecord.investigation_code == investigation_id)
    ).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation not found.")
    return inv

@router.post("/{investigation_id}/actions", response_model=CorrectiveActionRead, status_code=status.HTTP_201_CREATED)
def add_corrective_action(
    investigation_id: str,
    action_in: CorrectiveActionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    inv = db.query(InvestigationRecord).filter(InvestigationRecord.id == investigation_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation not found.")

    action = CorrectiveActionRecord(
        investigation_id=inv.id,
        action_description=action_in.action_description,
        assigned_to=action_in.assigned_to,
        due_date=action_in.due_date,
        status="PENDING"
    )
    db.add(action)
    db.commit()
    db.refresh(action)

    return action
