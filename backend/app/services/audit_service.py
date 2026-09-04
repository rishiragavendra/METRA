from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.models.audit import AuditLogEntry
from app.models.enums import AuditActionEnum

class AuditService:
    """
    Append-only audit trail logging service.
    """

    @staticmethod
    def log_event(
        db: Session,
        action: AuditActionEnum,
        resource_type: str,
        resource_id: str,
        user_id: Optional[str] = None,
        user_email: Optional[str] = None,
        user_role: Optional[str] = None,
        old_values: Optional[Dict[str, Any]] = None,
        new_values: Optional[Dict[str, Any]] = None,
        change_reason: Optional[str] = None,
        ip_address: str = "127.0.0.1"
    ) -> AuditLogEntry:
        entry = AuditLogEntry(
            user_id=user_id,
            user_email=user_email,
            user_role=user_role,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            old_values=old_values,
            new_values=new_values,
            change_reason=change_reason,
            ip_address=ip_address
        )
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return entry
