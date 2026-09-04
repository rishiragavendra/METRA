from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.dependencies import get_current_user, require_roles
from app.models.auth import User
from app.models.enums import RoleEnum, AuditActionEnum
from app.schemas.auth import Token, UserLogin, UserCreate, UserRead, UserRoleUpdate
from app.services.audit_service import AuditService

router = APIRouter(prefix="/auth", tags=["Authentication & Users"])

@router.post("/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        # Audit failed login
        AuditService.log_event(
            db=db,
            action=AuditActionEnum.LOGIN_FAILURE,
            resource_type="AUTH",
            resource_id=login_data.email,
            user_email=login_data.email,
            change_reason="Invalid credentials attempt"
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    access_token = create_access_token(subject=user.id, role=user.role.value)
    
    # Audit successful login
    AuditService.log_event(
        db=db,
        action=AuditActionEnum.LOGIN_SUCCESS,
        resource_type="AUTH",
        resource_id=user.id,
        user_id=user.id,
        user_email=user.email,
        user_role=user.role.value
    )

    return Token(
        access_token=access_token,
        token_type="bearer",
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role
    )

@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists."
        )

    user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=user_in.role,
        organization_name=user_in.organization_name,
        department=user_in.department,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.CREATE,
        resource_type="USER",
        resource_id=user.id,
        new_values={"email": user.email, "role": user.role.value}
    )
    return user

@router.get("/me", response_model=UserRead)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.get("/users", response_model=List[UserRead])
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(User).all()

@router.patch("/users/{user_id}/role", response_model=UserRead)
def update_user_role(
    user_id: str,
    role_update: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([RoleEnum.ADMIN]))
):
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found.")

    old_role = target_user.role.value
    target_user.role = role_update.role
    db.commit()
    db.refresh(target_user)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.UPDATE,
        resource_type="USER_ROLE",
        resource_id=target_user.id,
        user_id=current_user.id,
        user_email=current_user.email,
        old_values={"role": old_role},
        new_values={"role": target_user.role.value},
        change_reason=f"Admin {current_user.full_name} updated role"
    )
    return target_user
