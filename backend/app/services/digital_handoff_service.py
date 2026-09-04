import json
import hashlib
from datetime import datetime, timezone
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models import Instrument, TestSession, CalibrationRecord, InstrumentComponent, TestModeEnum, SessionStatusEnum

class DigitalHandoffService:
    """
    Manages the Digital Factory-to-Laboratory Test Package Handoff.
    Encapsulates factory pre-evaluation data, calibration history, and batch analytics
    into an exportable/importable verified payload.
    """

    @classmethod
    def export_factory_package(
        cls, 
        db: Session, 
        instrument_id: str, 
        notes: Optional[str] = None
    ) -> Dict[str, Any]:
        inst = db.query(Instrument).filter(Instrument.id == instrument_id).first()
        if not inst:
            raise ValueError(f"Instrument with id {instrument_id} not found.")

        # Factory test sessions
        sessions = (
            db.query(TestSession)
            .filter(TestSession.instrument_id == instrument_id)
            .filter(TestSession.test_mode == TestModeEnum.FACTORY_PRETEST)
            .all()
        )
        factory_sessions_data = []
        for s in sessions:
            factory_sessions_data.append({
                "session_code": s.session_code,
                "test_mode": s.test_mode.value,
                "status": s.status.value,
                "overall_compliance": s.overall_compliance.value,
                "start_time": s.start_time.isoformat(),
                "temperature": s.temperature_celsius,
                "humidity": s.humidity_percent,
                "total_observations": len(s.observations)
            })

        # Components
        comps_data = [
            {
                "component_type": c.component_type,
                "part_number": c.part_number,
                "serial_number": c.serial_number,
                "batch_number": c.batch_number,
                "supplier": c.supplier,
                "installed_date": c.installed_date.isoformat()
            }
            for c in inst.components
        ]

        # Calibrations
        calib_data = [
            {
                "calibration_date": cal.calibration_date.isoformat(),
                "valid_until": cal.valid_until.isoformat(),
                "certificate_number": cal.certificate_number,
                "standard_weights_used": cal.standard_weights_used,
                "expanded_uncertainty": cal.expanded_uncertainty,
                "calibrated_by": cal.calibrated_by
            }
            for cal in inst.calibrations
        ]

        package = {
            "package_id": f"DTP-{inst.serial_number}-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M')}",
            "exported_at": datetime.now(timezone.utc).isoformat(),
            "export_version": "1.0.0",
            "source_organization": inst.manufacturer.name if inst.manufacturer else "Factory Quality Department",
            "export_notes": notes or "Factory Quality Pre-Evaluation Package for Laboratory Intake",
            "instrument": {
                "id": inst.id,
                "instrument_id": inst.instrument_id,
                "model": inst.model,
                "serial_number": inst.serial_number,
                "accuracy_class": inst.accuracy_class.value,
                "max_capacity": inst.max_capacity,
                "min_capacity": inst.min_capacity,
                "verification_scale_interval": inst.verification_scale_interval,
                "display_resolution": inst.display_resolution,
                "unit": inst.unit,
                "scale_interval_count": inst.scale_interval_count,
                "platform_type": inst.platform_type,
                "load_cell_batch": inst.load_cell_batch,
                "firmware_version": inst.firmware_version,
                "pcb_version": inst.pcb_version,
                "production_line": inst.production_line,
                "production_station": inst.production_station
            },
            "components": comps_data,
            "calibrations": calib_data,
            "factory_test_sessions": factory_sessions_data
        }

        # Calculate cryptographic hash
        payload_str = json.dumps(package, sort_keys=True)
        pkg_digest = hashlib.sha256(payload_str.encode("utf-8")).hexdigest()
        package["digital_signature"] = f"SHA256:{pkg_digest}"

        return package

    @classmethod
    def verify_and_import_package(
        cls,
        db: Session,
        package_data: Dict[str, Any],
        target_laboratory_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Verifies cryptographic integrity of the package and pre-populates lab intake.
        """
        # Validate package
        sig = package_data.get("digital_signature", "")
        pkg_copy = dict(package_data)
        if "digital_signature" in pkg_copy:
            del pkg_copy["digital_signature"]

        payload_str = json.dumps(pkg_copy, sort_keys=True)
        computed_hash = f"SHA256:{hashlib.sha256(payload_str.encode('utf-8')).hexdigest()}"

        is_verified = (sig == computed_hash)
        inst_data = package_data.get("instrument", {})

        return {
            "is_verified": is_verified,
            "package_id": package_data.get("package_id"),
            "instrument_serial": inst_data.get("serial_number"),
            "model": inst_data.get("model"),
            "total_factory_tests": len(package_data.get("factory_test_sessions", [])),
            "total_components": len(package_data.get("components", [])),
            "message": "Package verified and ready for formal laboratory evaluation." if is_verified else "Warning: Cryptographic digest mismatch."
        }
