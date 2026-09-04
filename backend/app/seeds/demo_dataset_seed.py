import os
import uuid
import hashlib
from datetime import datetime, date, timezone, timedelta
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import get_password_hash
from app.models import (
    User,
    Manufacturer,
    Laboratory,
    Instrument,
    InstrumentComponent,
    CalibrationRecord,
    TestSession,
    TestObservation,
    TestCalculation,
    EvidenceFile,
    Report,
    ReportRevision,
    ReportSignature,
    AnomalyRecord,
    InvestigationRecord,
    CorrectiveActionRecord,
    RoleEnum,
    AccuracyClassEnum,
    InstrumentStatusEnum,
    TestModeEnum,
    SessionStatusEnum,
    TestTypeEnum,
    ComplianceResultEnum,
    ReportStatusEnum,
    EvidenceCategoryEnum,
    AnomalySeverityEnum,
    InvestigationStatusEnum
)
from app.services.calculation_engine import MetrologicalCalculationEngine
from app.services.pdf_report_generator import PDFReportGenerator
from app.services.docx_report_generator import DocxReportGenerator

def seed_demo_dataset(db: Session):
    # Check if demo users already seeded
    if db.query(User).filter(User.email == "admin@nawismarttest.gov.in").first():
        return

    pwd_hash = get_password_hash("password123")

    # 1. Users
    admin_user = User(
        email="admin@nawismarttest.gov.in",
        hashed_password=pwd_hash,
        full_name="Director S. K. Verma",
        role=RoleEnum.ADMIN,
        organization_name="Ministry of Consumer Affairs / Legal Metrology",
        department="Central Metrological Administration"
    )
    factory_eng = User(
        email="factory@aetherweighing.com",
        hashed_password=pwd_hash,
        full_name="Ananya Sharma",
        role=RoleEnum.FACTORY_ENGINEER,
        organization_name="Aether Weighing Systems",
        department="Quality Assurance & Production Testing"
    )
    lab_tech = User(
        email="technician@nplindia.org",
        hashed_password=pwd_hash,
        full_name="Vikas Deshmukh",
        role=RoleEnum.LAB_TECHNICIAN,
        organization_name="National Metrological Testing Laboratory",
        department="Mass & Weighing Division"
    )
    lab_reviewer = User(
        email="reviewer@nplindia.org",
        hashed_password=pwd_hash,
        full_name="Dr. Rajesh Sharma",
        role=RoleEnum.LAB_REVIEWER,
        organization_name="National Metrological Testing Laboratory",
        department="Pattern Evaluation & Review Committee"
    )
    approver = User(
        email="approver@nplindia.org",
        hashed_password=pwd_hash,
        full_name="K. V. Ramanathan",
        role=RoleEnum.APPROVER,
        organization_name="National Metrological Testing Laboratory",
        department="Directorate of Legal Metrology"
    )

    db.add_all([admin_user, factory_eng, lab_tech, lab_reviewer, approver])
    db.flush()

    # 2. Manufacturers
    mfg_aether = Manufacturer(
        name="Aether Weighing Systems",
        address="Plot 42, Electronic City Phase 1, Bangalore 560100, Karnataka",
        contact_email="quality@aetherweighing.com",
        contact_phone="+91-80-2852-9901",
        country="India",
        registration_number="REG-AWS-IND-2021"
    )
    mfg_sartor = Manufacturer(
        name="Sartor Metrology Systems",
        address="MIDC Industrial Area, Hinjewadi Phase 2, Pune 411057, Maharashtra",
        contact_email="metrology@sartor.in",
        contact_phone="+91-20-6712-4400",
        country="India",
        registration_number="REG-SMS-IND-2019"
    )
    mfg_psc = Manufacturer(
        name="Precision Scale Corp",
        address="Ambattur Industrial Estate, Chennai 600058, Tamil Nadu",
        contact_email="support@precisionscale.co.in",
        contact_phone="+91-44-2625-8833",
        country="India",
        registration_number="REG-PSC-IND-2018"
    )
    db.add_all([mfg_aether, mfg_sartor, mfg_psc])
    db.flush()

    # 3. Laboratories
    lab_npl = Laboratory(
        name="National Metrological Testing Laboratory",
        lab_code="NMTL-ND-01",
        address="CSIR-National Physical Laboratory Campus, Dr. K.S. Krishnan Marg, New Delhi 110012",
        accreditation_number="ISO/IEC 17025:2017 (NABL Accr. TC-8842)",
        accreditation_body="NABL / Legal Metrology Issuing Authority",
        contact_person="Dr. Rajesh Sharma",
        email="testing@nplindia.org",
        phone="+91-11-4560-9211"
    )
    lab_mumbai = Laboratory(
        name="Regional Legal Metrology Verification Centre",
        lab_code="RLMVC-MUM-02",
        address="Government Metrology Complex, Kurla West, Mumbai 400070",
        accreditation_number="ISO/IEC 17025:2017 (NABL Accr. TC-9104)",
        accreditation_body="Department of Legal Metrology, Maharashtra",
        contact_person="M. K. Joshi",
        email="verify.mumbai@legalmetrology.gov.in",
        phone="+91-22-2650-1122"
    )
    db.add_all([lab_npl, lab_mumbai])
    db.flush()

    # 4. Standard version ID
    from app.models.rules import StandardVersion
    std_ver = db.query(StandardVersion).filter(StandardVersion.is_active == True).first()
    std_ver_id = std_ver.id if std_ver else None

    # 5. Golden Demo Instrument: AWS500-DEMO-001
    golden_inst = Instrument(
        instrument_id="NAWI-2026-000001",
        model="AWS-500",
        serial_number="AWS500-DEMO-001",
        manufacturer_id=mfg_aether.id,
        accuracy_class=AccuracyClassEnum.CLASS_III,
        max_capacity=500.0,
        min_capacity=2.0,
        verification_scale_interval=0.1, # 100 g
        display_resolution=0.1,
        tare_capacity=150.0,
        unit="kg",
        scale_interval_count=5000, # 500 / 0.1
        platform_type="Flat Rectangular Platter",
        platform_dimensions="500 x 500 mm",
        load_cell_model="LC-AWS-500K-P",
        load_cell_serial="LC-2026-08912",
        load_cell_batch="LC-BATCH-17",
        pcb_version="REV-C3",
        firmware_version="v2.4.1",
        software_version="v1.1.0",
        date_of_manufacture=date.today() - timedelta(days=12),
        country_of_manufacture="India",
        production_line="Line-1 (Heavy Industrial)",
        production_station="Station-3 (Load Cell Assembly)",
        status=InstrumentStatusEnum.HIGH_RISK,
        notes="DEMO INSTRUMENT: Features batch correlation alert on Load-cell batch LC-BATCH-17 and repeatability variance."
    )
    db.add(golden_inst)
    db.flush()

    # Components for golden instrument
    comp1 = InstrumentComponent(
        instrument_id=golden_inst.id,
        component_type="LOAD_CELL",
        part_number="LC-500K-C3",
        serial_number="SN-LC-0017-889",
        batch_number="LC-BATCH-17",
        supplier="Sensortech Components India Ltd",
        installed_date=date.today() - timedelta(days=10)
    )
    comp2 = InstrumentComponent(
        instrument_id=golden_inst.id,
        component_type="MAIN_PCB",
        part_number="PCB-AWS-MAIN-C3",
        serial_number="SN-PCB-2026-092",
        batch_number="PCB-BATCH-04",
        supplier="Alpha Electronics Ltd",
        installed_date=date.today() - timedelta(days=10)
    )
    comp3 = InstrumentComponent(
        instrument_id=golden_inst.id,
        component_type="A/D_CONVERTER",
        part_number="ADC-24BIT-SIGMA",
        serial_number="SN-ADC-9912",
        batch_number="ADC-BATCH-09",
        supplier="Texas Instruments Inc",
        installed_date=date.today() - timedelta(days=10)
    )
    db.add_all([comp1, comp2, comp3])

    # Calibration record
    calib = CalibrationRecord(
        instrument_id=golden_inst.id,
        laboratory_id=lab_npl.id,
        calibration_date=date.today() - timedelta(days=5),
        valid_until=date.today() + timedelta(days=360),
        certificate_number="CAL-2026-NPL-0482",
        standard_weights_used="Class F1 Stainless Steel Mass Set (OIML R 111-1)",
        expanded_uncertainty="U = 0.025 kg (k=2, 95% confidence)",
        coverage_factor_k=2.0,
        calibrated_by="Vikas Deshmukh",
        remarks="Calibrated under controlled ambient conditions (21.5 °C, 52% RH)."
    )
    db.add(calib)

    # 6. Create 50+ synthetic instruments across batches & models
    models_config = [
        {"model": "AWS-500", "mfg": mfg_aether.id, "class": AccuracyClassEnum.CLASS_III, "max": 500.0, "min": 2.0, "e": 0.1, "d": 0.1, "unit": "kg", "line": "Line-1", "station": "Station-3"},
        {"model": "SM-200", "mfg": mfg_sartor.id, "class": AccuracyClassEnum.CLASS_II, "max": 200.0, "min": 0.02, "e": 0.001, "d": 0.001, "unit": "g", "line": "Line-Precision", "station": "Station-A"},
        {"model": "PSC-1000", "mfg": mfg_psc.id, "class": AccuracyClassEnum.CLASS_III, "max": 1000.0, "min": 10.0, "e": 0.5, "d": 0.5, "unit": "kg", "line": "Line-Heavy", "station": "Station-B"},
        {"model": "AWS-Micro", "mfg": mfg_aether.id, "class": AccuracyClassEnum.CLASS_I, "max": 50.0, "min": 0.005, "e": 0.0001, "d": 0.0001, "unit": "g", "line": "Line-Micro", "station": "Station-Clean"},
        {"model": "PSC-Heavy", "mfg": mfg_psc.id, "class": AccuracyClassEnum.CLASS_IIII, "max": 5000.0, "min": 50.0, "e": 2.0, "d": 2.0, "unit": "kg", "line": "Line-Heavy-2", "station": "Station-C"}
    ]

    for i in range(2, 55):
        cfg = models_config[i % len(models_config)]
        batch_num = "LC-BATCH-17" if (i % 7 == 0) else f"LC-BATCH-{(i%5)+18}"
        status_val = InstrumentStatusEnum.HIGH_RISK if (batch_num == "LC-BATCH-17") else (
            InstrumentStatusEnum.APPROVED if (i % 3 == 0) else InstrumentStatusEnum.ACTIVE
        )
        n_divs = int(round(cfg["max"] / cfg["e"]))

        synth_inst = Instrument(
            instrument_id=f"NAWI-2026-{i:06d}",
            model=cfg["model"],
            serial_number=f"{cfg['model']}-SN-{i:04d}",
            manufacturer_id=cfg["mfg"],
            accuracy_class=cfg["class"],
            max_capacity=cfg["max"],
            min_capacity=cfg["min"],
            verification_scale_interval=cfg["e"],
            display_resolution=cfg["d"],
            tare_capacity=cfg["max"] * 0.3,
            unit=cfg["unit"],
            scale_interval_count=n_divs,
            platform_type="Flat Rectangular Platter",
            platform_dimensions="500 x 500 mm" if cfg["unit"] == "kg" else "120 mm Round Pan",
            load_cell_batch=batch_num,
            pcb_version="REV-C3",
            firmware_version="v2.4.1",
            software_version="v1.1.0",
            date_of_manufacture=date.today() - timedelta(days=(i * 2) % 40),
            production_line=cfg["line"],
            production_station=cfg["station"],
            status=status_val,
            notes="DEMO DATA: Synthetic metrological test record."
        )
        db.add(synth_inst)

    db.flush()

    # 7. Seed Test Session for Golden Demo Instrument
    demo_session = TestSession(
        session_code="TS-2026-00001",
        instrument_id=golden_inst.id,
        laboratory_id=lab_npl.id,
        standard_version_id=std_ver_id,
        operator_id=lab_tech.id,
        test_mode=TestModeEnum.LABORATORY_EVALUATION,
        status=SessionStatusEnum.APPROVED,
        overall_compliance=ComplianceResultEnum.PASS,
        temperature_celsius=21.5,
        humidity_percent=52.0,
        pressure_hpa=1013.25,
        test_location="CSIR-NPL Mass Standards Laboratory Bench A-1",
        weights_kit_reference="Class F1 Standard Mass Set (Cert # STD-2026-0891)",
        start_time=datetime.now(timezone.utc) - timedelta(hours=3),
        end_time=datetime.now(timezone.utc) - timedelta(hours=1),
        reviewed_by="Dr. Rajesh Sharma",
        reviewed_at=datetime.now(timezone.utc) - timedelta(minutes=45),
        reviewer_notes="Calculations, ΔL rounding elimination steps, and MPE bounds verified as per OIML R 76-1:2006 Table 6.",
        approved_by="K. V. Ramanathan",
        approved_at=datetime.now(timezone.utc) - timedelta(minutes=15),
        approver_notes="Formal compliance verified. Released for pattern certification documentation."
    )
    db.add(demo_session)
    db.flush()

    # 8. Seed Observations & Calculations for Golden Instrument (5-step weighing curve)
    test_points = [
        {"load": 2.0, "ind": 2.000, "dl": 0.05, "i0": 0.0, "dl0": 0.05, "dir": "INCREASING"},
        {"load": 50.0, "ind": 50.000, "dl": 0.04, "i0": 0.0, "dl0": 0.05, "dir": "INCREASING"},
        {"load": 200.0, "ind": 200.010, "dl": 0.04, "i0": 0.0, "dl0": 0.05, "dir": "INCREASING"},
        {"load": 400.0, "ind": 400.020, "dl": 0.03, "i0": 0.0, "dl0": 0.05, "dir": "INCREASING"},
        {"load": 500.0, "ind": 500.020, "dl": 0.03, "i0": 0.0, "dl0": 0.05, "dir": "INCREASING"}
    ]

    for idx, tp in enumerate(test_points):
        obs = TestObservation(
            test_session_id=demo_session.id,
            test_type=TestTypeEnum.WEIGHING_PERFORMANCE,
            sequence_order=idx + 1,
            load_step_index=idx + 1,
            nominal_load=tp["load"],
            applied_load=tp["load"],
            load_unit="kg",
            raw_indication=tp["ind"],
            delta_l=tp["dl"],
            zero_indication=tp["i0"],
            zero_delta_l=tp["dl0"],
            direction=tp["dir"],
            is_valid=True
        )
        db.add(obs)
        db.flush()

        eval_res = MetrologicalCalculationEngine.evaluate_observation(
            accuracy_class=golden_inst.accuracy_class,
            max_capacity=golden_inst.max_capacity,
            verification_scale_interval=golden_inst.verification_scale_interval,
            applied_load=obs.applied_load,
            raw_indication=obs.raw_indication,
            delta_l=obs.delta_l,
            zero_indication=obs.zero_indication,
            zero_delta_l=obs.zero_delta_l,
            test_type=TestTypeEnum.WEIGHING_PERFORMANCE
        )

        calc = TestCalculation(
            test_session_id=demo_session.id,
            observation_id=obs.id,
            test_type=TestTypeEnum.WEIGHING_PERFORMANCE,
            calculated_indication=eval_res["calculated_indication"],
            uncorrected_error=eval_res["uncorrected_error"],
            zero_error=eval_res["zero_error"],
            corrected_error=eval_res["corrected_error"],
            mpe_limit=eval_res["mpe_limit"],
            error_mpe_ratio=eval_res["error_mpe_ratio"],
            compliance_result=eval_res["compliance_result"],
            rule_code=eval_res["rule_code"],
            clause_reference=eval_res["clause_reference"],
            formula_used=eval_res["formula_used"],
            explanation_text=eval_res["explanation_text"]
        )
        db.add(calc)

    # 9. Seed Evidence for Golden Demo Instrument
    evidence_items = [
        (EvidenceCategoryEnum.NAMEPLATE, "AWS-500 Metal Regulatory Nameplate Photo", "High-resolution photo showing CE, OIML Class III marking, Max 500kg, e=0.1kg."),
        (EvidenceCategoryEnum.TEST_SETUP, "Standard Test Setup & Platter Geometry Photo", "Calibrated weighing bench, spirit bubble leveled, air draft shields active."),
        (EvidenceCategoryEnum.CALIBRATION_CERT, "Reference Mass Calibration Certificate (NPL/2026/0891)", "Official accreditation certificate for Class F1 stainless steel reference weights.")
    ]
    for idx, (cat, title, desc) in enumerate(evidence_items):
        dummy_content = f"METROLOGY_EVIDENCE_{cat.value}_{golden_inst.serial_number}".encode("utf-8")
        h = hashlib.sha256(dummy_content).hexdigest()
        filename = f"EV_DEMO_{cat.value.lower()}_{idx+1}.jpg"
        f_path = os.path.join(settings.EVIDENCE_FOLDER, filename)
        with open(f_path, "wb") as f:
            f.write(dummy_content)

        ev = EvidenceFile(
            file_code=f"EV-2026-0000{idx+1}",
            instrument_id=golden_inst.id,
            test_session_id=demo_session.id,
            uploader_id=lab_tech.id,
            original_filename=f"{cat.value.lower()}_scan.jpg",
            stored_filename=filename,
            mime_type="image/jpeg",
            file_size_bytes=len(dummy_content),
            sha256_hash=h,
            category=cat,
            title=title,
            description=desc
        )
        db.add(ev)

    # 10. Seed Released Report for Golden Demo Instrument
    report_num = "TR-R76-2026-00001"
    verify_token = "VERIFY-AWS500-DEMO-001"
    verify_hash = hashlib.sha256(f"{report_num}:AWS500-DEMO-001:PASS:2026".encode()).hexdigest()

    pdf_filename = f"TR_R76_2026_00001_demo.pdf"
    pdf_path = os.path.join(settings.REPORTS_FOLDER, pdf_filename)
    docx_filename = f"TR_R76_2026_00001_demo.docx"
    docx_path = os.path.join(settings.REPORTS_FOLDER, docx_filename)

    # Compile report dict
    report_dict = {
        "report_number": report_num,
        "current_revision": "R3",
        "status": "RELEASED",
        "overall_evaluation": "PASS",
        "issue_date": datetime.today().strftime('%Y-%m-%d'),
        "laboratory_name": lab_npl.name,
        "laboratory_address": lab_npl.address,
        "accreditation_number": lab_npl.accreditation_number,
        "manufacturer_name": mfg_aether.name,
        "operator_name": lab_tech.full_name,
        "technical_reviewer": lab_reviewer.full_name,
        "authorized_signatory": approver.full_name,
        "reviewed_at": (datetime.now(timezone.utc) - timedelta(minutes=45)).strftime('%Y-%m-%d %H:%M UTC'),
        "approved_at": (datetime.now(timezone.utc) - timedelta(minutes=15)).strftime('%Y-%m-%d %H:%M UTC'),
        "temperature": demo_session.temperature_celsius,
        "humidity": demo_session.humidity_percent,
        "pressure": demo_session.pressure_hpa,
        "test_location": demo_session.test_location,
        "weights_kit_reference": demo_session.weights_kit_reference,
        "verification_url": f"http://localhost:3000/reports/verify/{verify_token}",
        "qr_verification_hash": f"SHA256:{verify_hash}",
        "instrument": {
            "model": golden_inst.model,
            "serial_number": golden_inst.serial_number,
            "instrument_id": golden_inst.instrument_id,
            "accuracy_class": golden_inst.accuracy_class.value,
            "max_capacity": golden_inst.max_capacity,
            "min_capacity": golden_inst.min_capacity,
            "verification_scale_interval": golden_inst.verification_scale_interval,
            "display_resolution": golden_inst.display_resolution,
            "unit": golden_inst.unit,
            "scale_interval_count": golden_inst.scale_interval_count,
            "firmware_version": golden_inst.firmware_version,
            "pcb_version": golden_inst.pcb_version,
            "software_version": golden_inst.software_version,
            "load_cell_batch": golden_inst.load_cell_batch,
            "platform_dimensions": golden_inst.platform_dimensions
        },
        "calculations": [
            {
                "test_type": "WEIGHING_PERFORMANCE",
                "applied_load": tp["load"],
                "raw_indication": tp["ind"],
                "delta_l": tp["dl"],
                "calculated_indication": tp["ind"] + 0.05 - tp["dl"],
                "uncorrected_error": tp["ind"] + 0.05 - tp["dl"] - tp["load"],
                "zero_error": 0.0,
                "corrected_error": tp["ind"] + 0.05 - tp["dl"] - tp["load"],
                "mpe_limit": 0.05 if tp["load"] <= 50 else (0.1 if tp["load"] <= 200 else 0.15),
                "compliance_result": "PASS",
                "clause_reference": "OIML R 76-1:2006 Clause 3.5.1"
            }
            for tp in test_points
        ]
    }

    # Generate actual PDF & DOCX on disk
    PDFReportGenerator.generate_report(report_dict, pdf_path)
    DocxReportGenerator.generate_report(report_dict, docx_path)

    rep = Report(
        report_number=report_num,
        instrument_id=golden_inst.id,
        test_session_id=demo_session.id,
        current_revision="R3",
        status=ReportStatusEnum.RELEASED,
        overall_evaluation=ComplianceResultEnum.PASS,
        pdf_filename=pdf_filename,
        docx_filename=docx_filename,
        machine_readable_payload=report_dict,
        qr_verification_hash=verify_hash,
        verification_token=verify_token,
        technical_reviewer=lab_reviewer.full_name,
        reviewed_at=datetime.now(timezone.utc) - timedelta(minutes=45),
        authorized_signatory=approver.full_name,
        approved_at=datetime.now(timezone.utc) - timedelta(minutes=15),
        released_at=datetime.now(timezone.utc) - timedelta(minutes=10)
    )
    db.add(rep)
    db.flush()

    sig = ReportSignature(
        report_id=rep.id,
        signer_name=approver.full_name,
        signer_title="Director of Testing & Authorized Signatory",
        signer_role="APPROVER",
        signature_digest=f"SHA256-RSA:{verify_hash}",
        signed_at=datetime.now(timezone.utc) - timedelta(minutes=15)
    )
    db.add(sig)

    # 11. Seed Anomaly & Investigation for Golden Demo Instrument
    anom = AnomalyRecord(
        anomaly_code="ANOM-2026-0001",
        instrument_id=golden_inst.id,
        model_name="AWS-500",
        batch_number="LC-BATCH-17",
        station_name="Station-3 (Load Cell Assembly)",
        anomaly_type="REPEATABILITY_VARIANCE_DEGRADATION",
        severity=AnomalySeverityEnum.WARNING,
        metric_name="Repeatability Spread",
        observed_value=0.088,
        baseline_value=0.035,
        threshold_value=0.075,
        unit="kg",
        description="Repeatability spread variance operating at 88.0% of allowable MPE limit on Model AWS-500.",
        potential_correlations=[
            "Load-cell component batch LC-BATCH-17",
            "Assembly Station 3 mechanical torque calibration",
            "Thermal hysteresis in strain gauge elastomer"
        ],
        status="INVESTIGATING",
        detected_at=datetime.now(timezone.utc) - timedelta(days=2)
    )
    db.add(anom)
    db.flush()

    inv = InvestigationRecord(
        investigation_code="INV-2026-0001",
        anomaly_id=anom.id,
        title="Investigation of Repeatability Variance on Load-Cell Batch LC-BATCH-17",
        status=InvestigationStatusEnum.IN_PROGRESS,
        lead_investigator="Ananya Sharma (Quality Engineer)",
        problem_statement="Model AWS-500 instruments assembled at Station 3 using batch LC-BATCH-17 exhibit higher than nominal standard deviation in 10-cycle repeatability tests.",
        five_whys_analysis=[
            {"why": "Why did repeatability variance increase?", "answer": "Load cell micro-deflection was inconsistent under repeated loading."},
            {"why": "Why was deflection inconsistent?", "answer": "Mounting screws at Station 3 were torqued to 14 Nm instead of nominal 18 Nm specification."},
            {"why": "Why was torque setting incorrect?", "answer": "Pneumatic torque wrench calibration expired 2 weeks prior."},
            {"why": "Why was wrench calibration missed?", "answer": "Station maintenance checklist lacked automated calibration interval alarm."}
        ],
        contributing_factors={
            "Process": ["Pneumatic torque wrench calibration offset on Station 3"],
            "Component": ["Batch LC-BATCH-17 strain gauge mounting pad flatness variance"],
            "Environment": ["Pre-test thermal stabilization time reduced from 30m to 15m"]
        },
        final_conclusion="Root cause attributed to Station 3 torque wrench calibration coupled with batch LC-BATCH-17 mounting pad tolerance."
    )
    db.add(inv)
    db.flush()

    act = CorrectiveActionRecord(
        investigation_id=inv.id,
        action_description="Recalibrate all digital torque wrenches on Station 3 and mandate 18.0 Nm torque verification for batch LC-BATCH-17.",
        assigned_to="Production Maintenance Lead",
        due_date=datetime.now(timezone.utc) + timedelta(days=3),
        status="IN_PROGRESS"
    )
    db.add(act)

    db.commit()
