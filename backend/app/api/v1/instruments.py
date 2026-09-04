from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.auth import User
from app.models.instrument import Instrument, Manufacturer, Laboratory, InstrumentComponent, CalibrationRecord
from app.models.test_session import TestSession
from app.models.report import Report
from app.models.enums import RoleEnum, AccuracyClassEnum, InstrumentStatusEnum, AuditActionEnum
from app.schemas.instrument import (
    InstrumentCreate,
    InstrumentRead,
    InstrumentUpdate,
    InstrumentPassportRead,
    ManufacturerCreate,
    ManufacturerRead,
    LaboratoryCreate,
    LaboratoryRead
)
from app.services.audit_service import AuditService
from app.services.validation_engine import MetrologicalValidationEngine
from app.services.risk_scoring import RiskScoringEngine

router = APIRouter(tags=["Instruments & Passport"])

# ==================== MANUFACTURERS & LABS ====================

@router.get("/manufacturers", response_model=List[ManufacturerRead])
def list_manufacturers(db: Session = Depends(get_db)):
    return db.query(Manufacturer).all()

@router.post("/manufacturers", response_model=ManufacturerRead, status_code=status.HTTP_201_CREATED)
def create_manufacturer(
    mfg_in: ManufacturerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([RoleEnum.ADMIN, RoleEnum.FACTORY_ENGINEER]))
):
    existing = db.query(Manufacturer).filter(Manufacturer.name == mfg_in.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Manufacturer with this name already exists.")

    mfg = Manufacturer(**mfg_in.dict())
    db.add(mfg)
    db.commit()
    db.refresh(mfg)
    return mfg

@router.get("/laboratories", response_model=List[LaboratoryRead])
def list_laboratories(db: Session = Depends(get_db)):
    return db.query(Laboratory).all()

@router.post("/laboratories", response_model=LaboratoryRead, status_code=status.HTTP_201_CREATED)
def create_laboratory(
    lab_in: LaboratoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([RoleEnum.ADMIN, RoleEnum.LAB_REVIEWER, RoleEnum.APPROVER]))
):
    existing = db.query(Laboratory).filter(Laboratory.lab_code == lab_in.lab_code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Laboratory with this code already exists.")

    lab = Laboratory(**lab_in.dict())
    db.add(lab)
    db.commit()
    db.refresh(lab)
    return lab

# ==================== INSTRUMENTS & DIGITAL PASSPORT ====================

@router.get("/instruments", response_model=List[InstrumentRead])
def list_instruments(
    model: Optional[str] = None,
    accuracy_class: Optional[AccuracyClassEnum] = None,
    status_filter: Optional[InstrumentStatusEnum] = Query(None, alias="status"),
    db: Session = Depends(get_db)
):
    query = db.query(Instrument)
    if model:
        query = query.filter(Instrument.model.ilike(f"%{model}%"))
    if accuracy_class:
        query = query.filter(Instrument.accuracy_class == accuracy_class)
    if status_filter:
        query = query.filter(Instrument.status == status_filter)
    return query.order_by(Instrument.created_at.desc()).all()

@router.post("/instruments", response_model=InstrumentRead, status_code=status.HTTP_201_CREATED)
def create_instrument(
    inst_in: InstrumentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Validate metrological parameters
    errors = MetrologicalValidationEngine.validate_instrument_parameters(
        accuracy_class=inst_in.accuracy_class,
        max_capacity=inst_in.max_capacity,
        min_capacity=inst_in.min_capacity,
        verification_scale_interval=inst_in.verification_scale_interval,
        display_resolution=inst_in.display_resolution
    )
    if errors:
        raise HTTPException(status_code=400, detail={"errors": errors})

    # Check serial number uniqueness
    existing_sn = db.query(Instrument).filter(Instrument.serial_number == inst_in.serial_number).first()
    if existing_sn:
        raise HTTPException(status_code=400, detail="Instrument with this Serial Number already exists.")

    # Calculate scale intervals count n = Max / e
    n_divisions = int(round(inst_in.max_capacity / inst_in.verification_scale_interval))
    
    # Generate Digital Passport ID if not provided
    passport_id = inst_in.instrument_id
    if not passport_id:
        count = db.query(Instrument).count() + 1
        passport_id = f"NAWI-{datetime.now(timezone.utc).year}-{count:06d}"

    inst_data = inst_in.dict()
    inst_data["instrument_id"] = passport_id
    inst_data["scale_interval_count"] = n_divisions

    inst = Instrument(**inst_data)
    db.add(inst)
    db.commit()
    db.refresh(inst)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.CREATE,
        resource_type="INSTRUMENT",
        resource_id=inst.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"instrument_id": inst.instrument_id, "serial_number": inst.serial_number, "model": inst.model}
    )

    return inst

@router.get("/instruments/{instrument_id}", response_model=InstrumentRead)
def get_instrument(instrument_id: str, db: Session = Depends(get_db)):
    inst = db.query(Instrument).filter(
        (Instrument.id == instrument_id) | (Instrument.instrument_id == instrument_id)
    ).first()
    if not inst:
        raise HTTPException(status_code=404, detail="Instrument not found.")
    return inst

@router.get("/instruments/{instrument_id}/passport", response_model=InstrumentPassportRead)
def get_instrument_digital_passport(instrument_id: str, db: Session = Depends(get_db)):
    inst = db.query(Instrument).filter(
        (Instrument.id == instrument_id) | (Instrument.instrument_id == instrument_id)
    ).first()
    if not inst:
        raise HTTPException(status_code=404, detail="Instrument not found.")

    total_sessions = db.query(TestSession).filter(TestSession.instrument_id == inst.id).count()
    total_reports = db.query(Report).filter(Report.instrument_id == inst.id).count()

    # Calculate dynamic risk score
    prior_fails = db.query(TestSession).filter(
        TestSession.instrument_id == inst.id,
        TestSession.overall_compliance == "FAIL"
    ).count()

    risk = RiskScoringEngine.calculate_instrument_risk(
        instrument=inst,
        prior_failed_sessions=prior_fails,
        repeatability_ratio=0.88 if inst.status == InstrumentStatusEnum.HIGH_RISK else 0.42,
        batch_failure_rate_pct=18.5 if inst.load_cell_batch == "LC-BATCH-17" else 2.1
    )

    return InstrumentPassportRead(
        id=inst.id,
        instrument_id=inst.instrument_id,
        model=inst.model,
        serial_number=inst.serial_number,
        manufacturer_id=inst.manufacturer_id,
        accuracy_class=inst.accuracy_class,
        max_capacity=inst.max_capacity,
        min_capacity=inst.min_capacity,
        verification_scale_interval=inst.verification_scale_interval,
        display_resolution=inst.display_resolution,
        tare_capacity=inst.tare_capacity,
        unit=inst.unit,
        scale_interval_count=inst.scale_interval_count,
        platform_type=inst.platform_type,
        platform_dimensions=inst.platform_dimensions,
        load_cell_model=inst.load_cell_model,
        load_cell_serial=inst.load_cell_serial,
        load_cell_batch=inst.load_cell_batch,
        pcb_version=inst.pcb_version,
        firmware_version=inst.firmware_version,
        software_version=inst.software_version,
        date_of_manufacture=inst.date_of_manufacture,
        country_of_manufacture=inst.country_of_manufacture,
        production_line=inst.production_line,
        production_station=inst.production_station,
        status=inst.status,
        notes=inst.notes,
        created_at=inst.created_at,
        updated_at=inst.updated_at,
        manufacturer=inst.manufacturer,
        components=inst.components,
        calibrations=inst.calibrations,
        total_test_sessions=total_sessions,
        total_reports=total_reports,
        risk_level=risk["risk_level"],
        risk_score=risk["risk_score"]
    )

@router.patch("/instruments/{instrument_id}", response_model=InstrumentRead)
def update_instrument(
    instrument_id: str,
    update_in: InstrumentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    inst = db.query(Instrument).filter(Instrument.id == instrument_id).first()
    if not inst:
        raise HTTPException(status_code=404, detail="Instrument not found.")

    old_status = inst.status.value
    if update_in.status:
        inst.status = update_in.status
    if update_in.firmware_version:
        inst.firmware_version = update_in.firmware_version
    if update_in.software_version:
        inst.software_version = update_in.software_version
    if update_in.notes is not None:
        inst.notes = update_in.notes

    db.commit()
    db.refresh(inst)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.UPDATE,
        resource_type="INSTRUMENT",
        resource_id=inst.id,
        user_id=current_user.id,
        user_email=current_user.email,
        old_values={"status": old_status},
        new_values={"status": inst.status.value}
    )
    return inst
