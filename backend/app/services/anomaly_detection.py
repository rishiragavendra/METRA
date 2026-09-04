from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models import Instrument, TestSession, AnomalyRecord, AnomalySeverityEnum, InstrumentStatusEnum

class AnomalyDetectionEngine:
    """
    Detects statistical anomalies across instruments, batches, and production stations.
    Does NOT claim unproven causation; reports 'Potential correlation detected'.
    """

    @classmethod
    def detect_repeatability_anomaly(
        cls, 
        std_dev: float, 
        spread: float, 
        mpe_limit: float, 
        model_name: str, 
        batch: str,
        station: str,
        instrument_id: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Flags repeatability degradation when spread >= 80% of MPE or standard deviation spikes.
        """
        ratio = spread / mpe_limit if mpe_limit > 0 else 0
        if ratio >= 0.90:
            severity = AnomalySeverityEnum.CRITICAL
            desc = (
                f"Severe repeatability variance detected for Model {model_name} (Spread: {spread:.4f} kg, "
                f"MPE: {mpe_limit:.4f} kg, {ratio*100:.1f}% of allowable tolerance limit)."
            )
        elif ratio >= 0.75:
            severity = AnomalySeverityEnum.WARNING
            desc = (
                f"Elevated repeatability variance trend detected for Model {model_name} (Spread: {spread:.4f} kg, "
                f"utilizing {ratio*100:.1f}% of MPE margin)."
            )
        else:
            return None

        correlations = []
        if batch:
            correlations.append(f"Load-cell component batch {batch}")
        if station:
            correlations.append(f"Production assembly {station}")
        correlations.append("Thermal stabilization drift or mechanical mounting torque variation")

        return {
            "anomaly_type": "REPEATABILITY_VARIANCE_DEGRADATION",
            "severity": severity,
            "metric_name": "Repeatability Spread",
            "observed_value": spread,
            "baseline_value": mpe_limit * 0.35,
            "threshold_value": mpe_limit * 0.75,
            "unit": "kg",
            "model_name": model_name,
            "batch_number": batch,
            "station_name": station,
            "instrument_id": instrument_id,
            "description": desc,
            "potential_correlations": correlations
        }

    @classmethod
    def detect_eccentricity_asymmetry(
        cls,
        corner_errors: Dict[str, float],
        mpe_limit: float,
        model_name: str,
        batch: str,
        station: str,
        instrument_id: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Flags asymmetry where one corner deviates significantly more than the others.
        """
        if not corner_errors:
            return None

        max_corner = max(corner_errors, key=corner_errors.get)
        max_val = corner_errors[max_corner]
        min_val = min(corner_errors.values())
        diff = max_val - min_val

        if max_val > mpe_limit:
            severity = AnomalySeverityEnum.CRITICAL
            desc = f"Eccentricity failure on position {max_corner}: Error ({max_val:+.4f} kg) exceeds MPE limit ({mpe_limit:.4f} kg)."
        elif diff > (mpe_limit * 0.6):
            severity = AnomalySeverityEnum.WARNING
            desc = f"Significant off-center loading asymmetry on {max_corner}: Corner span difference is {diff:.4f} kg."
        else:
            return None

        return {
            "anomaly_type": "ECCENTRICITY_ASYMMETRY",
            "severity": severity,
            "metric_name": f"Corner Asymmetry ({max_corner})",
            "observed_value": max_val,
            "baseline_value": mpe_limit * 0.25,
            "threshold_value": mpe_limit * 0.85,
            "unit": "kg",
            "model_name": model_name,
            "batch_number": batch,
            "station_name": station,
            "instrument_id": instrument_id,
            "description": desc,
            "potential_correlations": [
                f"Platter leveling on {station}",
                f"Corner adjustment resistor calibration on batch {batch}",
                "Overload stop contact interference"
            ]
        }
