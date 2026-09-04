from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.auth import User
from app.models.instrument import Instrument
from app.models.rules import StandardVersion
from app.models.test_session import TestSession, TestObservation, TestCalculation
from app.models.enums import (
    RoleEnum,
    TestModeEnum,
    SessionStatusEnum,
    ComplianceResultEnum,
    AuditActionEnum
)
from app.schemas.test_session import (
    TestSessionCreate,
    TestSessionRead,
    TestSessionUpdate,
    ObservationCreate,
    ObservationBulkCreate,
    ObservationRead,
    CalculationRead,
    ReviewSubmitRequest,
    ApprovalSubmitRequest
)
from app.services.validation_engine import MetrologicalValidationEngine
from app.services.compliance_engine import MetrologicalComplianceEngine
from app.services.audit_service import AuditService

router = APIRouter(prefix="/test-sessions", tags=["Test Sessions & Execution"])

@router.get("", response_model=List[TestSessionRead])
def list_test_sessions(
    instrument_id: Optional[str] = None,
    test_mode: Optional[TestModeEnum] = None,
    status_filter: Optional[SessionStatusEnum] = Query(None, alias="status"),
    db: Session = Depends(get_db)
):
    query = db.query(TestSession)
    if instrument_id:
        query = query.filter(TestSession.instrument_id == instrument_id)
    if test_mode:
        query = query.filter(TestSession.test_mode == test_mode)
    if status_filter:
        query = query.filter(TestSession.status == status_filter)
    return query.order_by(TestSession.created_at.desc()).all()

@router.post("", response_model=TestSessionRead, status_code=status.HTTP_201_CREATED)
def create_test_session(
    session_in: TestSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    inst = db.query(Instrument).filter(Instrument.id == session_in.instrument_id).first()
    if not inst:
        raise HTTPException(status_code=404, detail="Instrument not found.")

    # Find active standard version if not provided
    std_ver_id = session_in.standard_version_id
    if not std_ver_id:
        std_ver = db.query(StandardVersion).filter(StandardVersion.is_active == True).first()
        if not std_ver:
            raise HTTPException(status_code=400, detail="No active standard version configured.")
        std_ver_id = std_ver.id

    session_count = db.query(TestSession).count() + 1
    session_code = f"TS-{datetime.now(timezone.utc).year}-{session_count:05d}"

    session = TestSession(
        session_code=session_code,
        instrument_id=inst.id,
        laboratory_id=session_in.laboratory_id,
        standard_version_id=std_ver_id,
        operator_id=current_user.id,
        test_mode=session_in.test_mode,
        status=SessionStatusEnum.IN_PROGRESS,
        temperature_celsius=session_in.temperature_celsius,
        humidity_percent=session_in.humidity_percent,
        pressure_hpa=session_in.pressure_hpa,
        test_location=session_in.test_location,
        weights_kit_reference=session_in.weights_kit_reference,
        start_time=datetime.now(timezone.utc)
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.CREATE,
        resource_type="TEST_SESSION",
        resource_id=session.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"session_code": session.session_code, "instrument_id": inst.instrument_id}
    )

    return session

@router.get("/{session_id}", response_model=TestSessionRead)
def get_test_session(session_id: str, db: Session = Depends(get_db)):
    session = db.query(TestSession).filter(
        (TestSession.id == session_id) | (TestSession.session_code == session_id)
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")
    return session

@router.post("/{session_id}/observations", response_model=ObservationRead, status_code=status.HTTP_201_CREATED)
def record_observation(
    session_id: str,
    obs_in: ObservationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(TestSession).filter(TestSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")

    if session.status in [SessionStatusEnum.APPROVED, SessionStatusEnum.RELEASED, SessionStatusEnum.ARCHIVED]:
        raise HTTPException(status_code=400, detail="Cannot add observations to an approved/released session.")

    # Validate against instrument limits
    inst = session.instrument
    errors = MetrologicalValidationEngine.validate_observation(
        obs=obs_in,
        max_capacity=inst.max_capacity,
        verification_scale_interval=inst.verification_scale_interval
    )
    if errors:
        raise HTTPException(status_code=400, detail={"validation_errors": errors})

    obs = TestObservation(
        test_session_id=session.id,
        **obs_in.dict()
    )
    db.add(obs)
    db.commit()
    db.refresh(obs)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.OBSERVATION_RECORDED,
        resource_type="OBSERVATION",
        resource_id=obs.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"applied_load": obs.applied_load, "indication": obs.raw_indication}
    )

    return obs

@router.post("/{session_id}/observations/bulk", response_model=List[ObservationRead], status_code=status.HTTP_201_CREATED)
def record_bulk_observations(
    session_id: str,
    bulk_in: ObservationBulkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(TestSession).filter(TestSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")

    inst = session.instrument
    val_res = MetrologicalValidationEngine.validate_session_observations(
        observations=bulk_in.observations,
        max_capacity=inst.max_capacity,
        verification_scale_interval=inst.verification_scale_interval
    )
    if not val_res["is_valid"]:
        raise HTTPException(status_code=400, detail={"validation_errors": val_res["errors"]})

    created_obs = []
    for obs_data in bulk_in.observations:
        obs = TestObservation(
            test_session_id=session.id,
            **obs_data.dict()
        )
        db.add(obs)
        created_obs.append(obs)

    db.commit()
    for o in created_obs:
        db.refresh(o)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.OBSERVATION_RECORDED,
        resource_type="OBSERVATION_BULK",
        resource_id=session.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"total_recorded": len(created_obs)}
    )

    return created_obs

@router.post("/{session_id}/calculate", response_model=TestSessionRead)
def execute_metrological_calculations(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(TestSession).filter(TestSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")

    inst = session.instrument
    # Clear previous calculations
    db.query(TestCalculation).filter(TestCalculation.test_session_id == session.id).delete()

    # Execute compliance engine
    eval_res = MetrologicalComplianceEngine.evaluate_test_session(
        session=session,
        instrument=inst
    )

    for item in eval_res["calculated_results"]:
        calc = TestCalculation(
            test_session_id=session.id,
            observation_id=item.get("observation_id"),
            test_type=item["test_type"],
            calculated_indication=item["calculated_indication"],
            uncorrected_error=item["uncorrected_error"],
            zero_error=item["zero_error"],
            corrected_error=item["corrected_error"],
            mpe_limit=item["mpe_limit"],
            error_mpe_ratio=item["error_mpe_ratio"],
            compliance_result=item["compliance_result"],
            rule_code=item["rule_code"],
            clause_reference=item["clause_reference"],
            formula_used=item["formula_used"],
            explanation_text=item["explanation_text"]
        )
        db.add(calc)

    session.overall_compliance = eval_res["overall_compliance"]
    session.end_time = datetime.now(timezone.utc)
    db.commit()
    db.refresh(session)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.CALCULATION_EXECUTED,
        resource_type="TEST_SESSION",
        resource_id=session.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"overall_compliance": session.overall_compliance.value, "total_calcs": eval_res["total_evaluated"]}
    )

    return session

@router.post("/{session_id}/submit-review", response_model=TestSessionRead)
def submit_session_for_review(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(TestSession).filter(TestSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")

    if len(session.observations) == 0:
        raise HTTPException(status_code=400, detail="Cannot submit empty test session for review.")

    session.status = SessionStatusEnum.READY_FOR_REVIEW
    db.commit()
    db.refresh(session)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.SESSION_SUBMITTED,
        resource_type="TEST_SESSION",
        resource_id=session.id,
        user_id=current_user.id,
        user_email=current_user.email
    )
    return session

@router.post("/{session_id}/review", response_model=TestSessionRead)
def review_test_session(
    session_id: str,
    review_in: ReviewSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([RoleEnum.ADMIN, RoleEnum.LAB_REVIEWER, RoleEnum.APPROVER]))
):
    session = db.query(TestSession).filter(TestSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")

    session.reviewer_notes = review_in.reviewer_notes
    session.reviewed_by = current_user.full_name
    session.reviewed_at = datetime.now(timezone.utc)

    if review_in.action == "APPROVE":
        session.status = SessionStatusEnum.READY_FOR_REVIEW # Ready for final release approval
    else:
        session.status = SessionStatusEnum.CORRECTION_REQUIRED

    db.commit()
    db.refresh(session)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.SESSION_REVIEWED,
        resource_type="TEST_SESSION",
        resource_id=session.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"reviewer": current_user.full_name, "action": review_in.action}
    )
    return session

@router.post("/{session_id}/approve", response_model=TestSessionRead)
def approve_test_session(
    session_id: str,
    approval_in: ApprovalSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([RoleEnum.ADMIN, RoleEnum.APPROVER]))
):
    session = db.query(TestSession).filter(TestSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")

    session.approver_notes = approval_in.approver_notes
    session.approved_by = current_user.full_name
    session.approved_at = datetime.now(timezone.utc)
    session.status = SessionStatusEnum.APPROVED

    db.commit()
    db.refresh(session)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.SESSION_APPROVED,
        resource_type="TEST_SESSION",
        resource_id=session.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"approver": current_user.full_name}
    )
    return session
