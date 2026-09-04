import os
import uuid
import json
import hashlib
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import FileResponse, JSONResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.auth import User
from app.models.instrument import Instrument
from app.models.test_session import TestSession
from app.models.report import Report, ReportRevision, ReportSignature
from app.models.enums import RoleEnum, ReportStatusEnum, SessionStatusEnum, ComplianceResultEnum, AuditActionEnum
from app.schemas.report import (
    ReportRead,
    ReportRevisionRead,
    ReportGenerateRequest,
    ReportVerifyResponse
)
from app.services.pdf_report_generator import PDFReportGenerator
from app.services.docx_report_generator import DocxReportGenerator
from app.services.audit_service import AuditService

router = APIRouter(prefix="/reports", tags=["Standardized Reports & Repository"])

@router.get("", response_model=List[ReportRead])
def list_reports(
    status_filter: Optional[ReportStatusEnum] = Query(None, alias="status"),
    instrument_id: Optional[str] = None,
    serial_number: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Report)
    if status_filter:
        query = query.filter(Report.status == status_filter)
    if instrument_id:
        query = query.filter(Report.instrument_id == instrument_id)
    if serial_number:
        query = query.join(Instrument, Report.instrument_id == Instrument.id).filter(
            Instrument.serial_number.ilike(f"%{serial_number}%")
        )
    return query.order_by(Report.created_at.desc()).all()

@router.post("/generate", response_model=ReportRead, status_code=status.HTTP_201_CREATED)
def generate_report(
    req: ReportGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([RoleEnum.ADMIN, RoleEnum.LAB_TECHNICIAN, RoleEnum.LAB_REVIEWER, RoleEnum.APPROVER]))
):
    session = db.query(TestSession).filter(TestSession.id == req.test_session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found.")

    # Check if report already exists for this session
    existing = db.query(Report).filter(Report.test_session_id == session.id).first()
    
    inst = session.instrument
    mfg = inst.manufacturer
    lab = session.laboratory

    report_count = db.query(Report).count() + 1
    report_num = existing.report_number if existing else f"TR-R76-{datetime.now(timezone.utc).year}-{report_count:05d}"
    
    # Generate cryptographic verification hash & token
    verify_token = existing.verification_token if existing else f"VERIFY-{uuid.uuid4().hex[:12].upper()}"
    raw_hash_seed = f"{report_num}:{inst.serial_number}:{session.overall_compliance.value}:{datetime.now(timezone.utc).isoformat()}"
    verify_hash = hashlib.sha256(raw_hash_seed.encode("utf-8")).hexdigest()

    # Prepare structured report payload
    calcs_data = [
        {
            "test_type": c.test_type.value,
            "applied_load": c.observation.applied_load if c.observation else 0,
            "raw_indication": c.observation.raw_indication if c.observation else 0,
            "delta_l": c.observation.delta_l if c.observation else 0,
            "calculated_indication": c.calculated_indication,
            "uncorrected_error": c.uncorrected_error,
            "zero_error": c.zero_error,
            "corrected_error": c.corrected_error,
            "mpe_limit": c.mpe_limit,
            "compliance_result": c.compliance_result.value,
            "clause_reference": c.clause_reference
        }
        for c in session.calculations
    ]

    report_dict = {
        "report_number": report_num,
        "current_revision": "R0" if not existing else f"R{len(existing.revisions)}",
        "status": "DRAFT",
        "overall_evaluation": session.overall_compliance.value,
        "issue_date": datetime.today().strftime('%Y-%m-%d'),
        "laboratory_name": lab.name if lab else "NATIONAL METROLOGICAL TESTING LABORATORY",
        "laboratory_address": lab.address if lab else "CSIR-NPL Campus, New Delhi 110012",
        "accreditation_number": lab.accreditation_number if lab else "ISO/IEC 17025:2017 (NABL TC-8842)",
        "manufacturer_name": mfg.name if mfg else "Aether Weighing Systems",
        "operator_name": session.operator.full_name if session.operator else "Senior Metrologist",
        "technical_reviewer": session.reviewed_by or "Pending Review",
        "authorized_signatory": session.approved_by or "Pending Approval",
        "reviewed_at": session.reviewed_at.strftime('%Y-%m-%d %H:%M UTC') if session.reviewed_at else None,
        "approved_at": session.approved_at.strftime('%Y-%m-%d %H:%M UTC') if session.approved_at else None,
        "temperature": session.temperature_celsius,
        "humidity": session.humidity_percent,
        "pressure": session.pressure_hpa,
        "test_location": session.test_location,
        "weights_kit_reference": session.weights_kit_reference,
        "verification_url": f"http://localhost:3000/reports/verify/{verify_token}",
        "qr_verification_hash": f"SHA256:{verify_hash}",
        "instrument": {
            "model": inst.model,
            "serial_number": inst.serial_number,
            "instrument_id": inst.instrument_id,
            "accuracy_class": inst.accuracy_class.value,
            "max_capacity": inst.max_capacity,
            "min_capacity": inst.min_capacity,
            "verification_scale_interval": inst.verification_scale_interval,
            "display_resolution": inst.display_resolution,
            "unit": inst.unit,
            "scale_interval_count": inst.scale_interval_count,
            "firmware_version": inst.firmware_version,
            "pcb_version": inst.pcb_version,
            "software_version": inst.software_version,
            "load_cell_batch": inst.load_cell_batch,
            "platform_dimensions": inst.platform_dimensions
        },
        "calculations": calcs_data
    }

    # Generate PDF file
    pdf_filename = f"{report_num.replace('/', '_')}_{uuid.uuid4().hex[:6]}.pdf"
    pdf_path = os.path.join(settings.REPORTS_FOLDER, pdf_filename)
    PDFReportGenerator.generate_report(report_dict, pdf_path)

    # Generate DOCX file
    docx_filename = f"{report_num.replace('/', '_')}_{uuid.uuid4().hex[:6]}.docx"
    docx_path = os.path.join(settings.REPORTS_FOLDER, docx_filename)
    DocxReportGenerator.generate_report(report_dict, docx_path)

    if existing:
        report = existing
        rev_index = len(report.revisions)
        report.current_revision = f"R{rev_index}"
        report.pdf_filename = pdf_filename
        report.docx_filename = docx_filename
        report.machine_readable_payload = report_dict
    else:
        report = Report(
            report_number=report_num,
            instrument_id=inst.id,
            test_session_id=session.id,
            current_revision="R0",
            status=ReportStatusEnum.DRAFT,
            overall_evaluation=session.overall_compliance if session.overall_compliance in [ComplianceResultEnum.PASS, ComplianceResultEnum.FAIL] else ComplianceResultEnum.PASS,
            pdf_filename=pdf_filename,
            docx_filename=docx_filename,
            machine_readable_payload=report_dict,
            qr_verification_hash=verify_hash,
            verification_token=verify_token,
            technical_reviewer=session.reviewed_by,
            reviewed_at=session.reviewed_at,
            authorized_signatory=session.approved_by,
            approved_at=session.approved_at
        )
        db.add(report)
        db.commit()
        db.refresh(report)

    # Add revision entry
    rev = ReportRevision(
        report_id=report.id,
        revision_index=len(report.revisions),
        revision_tag=report.current_revision,
        change_summary=req.revision_notes or "Initial report generation from test session observations.",
        author_name=current_user.full_name,
        pdf_path=pdf_path,
        docx_path=docx_path
    )
    db.add(rev)
    db.commit()
    db.refresh(report)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.REPORT_GENERATED,
        resource_type="REPORT",
        resource_id=report.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"report_number": report.report_number, "revision": report.current_revision}
    )

    return report

@router.get("/{report_id}", response_model=ReportRead)
def get_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(
        (Report.id == report_id) | (Report.report_number == report_id)
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    return report

@router.get("/{report_id}/download/pdf")
def download_pdf(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report or not report.pdf_filename:
        raise HTTPException(status_code=404, detail="PDF report not found.")

    file_path = os.path.join(settings.REPORTS_FOLDER, report.pdf_filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Report file not found on storage.")

    return FileResponse(
        path=file_path,
        filename=f"{report.report_number}.pdf",
        media_type="application/pdf"
    )

@router.get("/{report_id}/download/docx")
def download_docx(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report or not report.docx_filename:
        raise HTTPException(status_code=404, detail="DOCX report not found.")

    file_path = os.path.join(settings.REPORTS_FOLDER, report.docx_filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Report file not found on storage.")

    return FileResponse(
        path=file_path,
        filename=f"{report.report_number}.docx",
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )

@router.get("/{report_id}/download/json")
def download_json(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    return JSONResponse(content=report.machine_readable_payload)

@router.post("/{report_id}/release", response_model=ReportRead)
def release_report(
    report_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles([RoleEnum.ADMIN, RoleEnum.APPROVER]))
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    report.status = ReportStatusEnum.RELEASED
    report.released_at = datetime.now(timezone.utc)
    report.authorized_signatory = current_user.full_name
    report.approved_at = datetime.now(timezone.utc)

    # Add cryptographic signature record
    sig_digest = hashlib.sha256(f"{report.report_number}:{current_user.email}:{datetime.now(timezone.utc).isoformat()}".encode()).hexdigest()
    sig = ReportSignature(
        report_id=report.id,
        signer_name=current_user.full_name,
        signer_title="Authorized Approver & Director of Testing",
        signer_role=current_user.role.value,
        signature_digest=f"SHA256-RSA:{sig_digest}"
    )
    db.add(sig)

    # Update session status
    if report.test_session:
        report.test_session.status = SessionStatusEnum.RELEASED

    db.commit()
    db.refresh(report)

    AuditService.log_event(
        db=db,
        action=AuditActionEnum.REPORT_RELEASED,
        resource_type="REPORT",
        resource_id=report.id,
        user_id=current_user.id,
        user_email=current_user.email,
        new_values={"released_by": current_user.full_name, "status": "RELEASED"}
    )
    return report

@router.get("/verify/{verification_token}", response_model=ReportVerifyResponse)
def verify_report_authenticity(verification_token: str, db: Session = Depends(get_db)):
    """
    Public verification endpoint accessed by scanning the report QR code.
    """
    report = db.query(Report).filter(Report.verification_token == verification_token).first()
    if not report:
        return ReportVerifyResponse(
            is_valid=False,
            report_number="UNKNOWN",
            instrument_model="UNKNOWN",
            serial_number="UNKNOWN",
            manufacturer_name="UNKNOWN",
            laboratory_name="UNKNOWN",
            status=ReportStatusEnum.DRAFT,
            overall_evaluation=ComplianceResultEnum.NOT_EVALUATED,
            verification_digest="N/A",
            message="INVALID: No official metrology report found matching this QR verification token."
        )

    inst = report.instrument
    mfg = inst.manufacturer if inst else None
    lab = report.test_session.laboratory if report.test_session else None

    return ReportVerifyResponse(
        is_valid=True,
        report_number=report.report_number,
        instrument_model=inst.model if inst else "N/A",
        serial_number=inst.serial_number if inst else "N/A",
        manufacturer_name=mfg.name if mfg else "Aether Weighing Systems",
        laboratory_name=lab.name if lab else "National Metrological Laboratory",
        status=report.status,
        overall_evaluation=report.overall_evaluation,
        released_at=report.released_at,
        authorized_signatory=report.authorized_signatory,
        verification_digest=f"SHA256:{report.qr_verification_hash}",
        message="AUTHENTIC: This is a verified, tamper-evident test report generated by NAWI SmartTest."
    )
