from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.auth import User
from app.models.audit import AuditLogEntry
from app.models.enums import RoleEnum, AuditActionEnum
from app.schemas.audit import AuditLogRead

router = APIRouter(prefix="/audit", tags=["Immutable Audit Trail"])

@router.get("", response_model=List[AuditLogRead])
def list_audit_logs(
    resource_type: Optional[str] = None,
    action: Optional[AuditActionEnum] = None,
    user_email: Optional[str] = None,
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(AuditLogEntry)
    if resource_type:
        query = query.filter(AuditLogEntry.resource_type == resource_type)
    if action:
        query = query.filter(AuditLogEntry.action == action)
    if user_email:
        query = query.filter(AuditLogEntry.user_email.ilike(f"%{user_email}%"))
    
    return query.order_by(AuditLogEntry.timestamp.desc()).limit(limit).all()
