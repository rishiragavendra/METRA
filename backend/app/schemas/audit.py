from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel
from app.models.enums import AuditActionEnum

class AuditLogRead(BaseModel):
    id: str
    user_id: Optional[str] = None
    user_email: Optional[str] = None
    user_role: Optional[str] = None
    action: AuditActionEnum
    resource_type: str
    resource_id: str
    old_values: Optional[Dict[str, Any]] = None
    new_values: Optional[Dict[str, Any]] = None
    change_reason: Optional[str] = None
    ip_address: str
    timestamp: datetime

    class Config:
        from_attributes = True

class AuditLogFilter(BaseModel):
    resource_type: Optional[str] = None
    resource_id: Optional[str] = None
    action: Optional[AuditActionEnum] = None
    user_email: Optional[str] = None
