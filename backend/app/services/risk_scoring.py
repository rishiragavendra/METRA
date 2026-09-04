from typing import Dict, Any, List
from app.models.instrument import Instrument
from app.models.enums import InstrumentStatusEnum

class RiskScoringEngine:
    """
    Transparent, explainable rule-based metrological risk scoring engine.
    Calculates composite risk index (0 - 100) before formal type evaluation.
    """

    @classmethod
    def calculate_instrument_risk(
        cls,
        instrument: Instrument,
        prior_failed_sessions: int = 0,
        repeatability_ratio: float = 0.4,
        batch_failure_rate_pct: float = 2.5,
        recent_calibration_adjustments: int = 0,
        zero_drift_rate_pct: float = 0.05
    ) -> Dict[str, Any]:
        score = 0.0
        factors = []

        # 1. Prior Failure History (Weight: 30 pts)
        if prior_failed_sessions > 1:
            score += 30.0
            factors.append({"factor": "Multiple Prior Test Failures", "points": 30.0, "impact": "CRITICAL", "detail": f"{prior_failed_sessions} prior test session failures recorded."})
        elif prior_failed_sessions == 1:
            score += 18.0
            factors.append({"factor": "Recent Test Failure", "points": 18.0, "impact": "MODERATE", "detail": "1 prior test failure in recent history."})
        else:
            score += 2.0
            factors.append({"factor": "Clean Test History", "points": 2.0, "impact": "LOW", "detail": "No prior test failures recorded."})

        # 2. Repeatability Variance Ratio (Weight: 25 pts)
        if repeatability_ratio >= 0.85:
            score += 25.0
            factors.append({"factor": "Elevated Repeatability Variance", "points": 25.0, "impact": "HIGH", "detail": f"Spread operates at {repeatability_ratio*100:.1f}% of MPE tolerance."})
        elif repeatability_ratio >= 0.65:
            score += 14.0
            factors.append({"factor": "Moderate Repeatability Variance", "points": 14.0, "impact": "MODERATE", "detail": f"Spread operates at {repeatability_ratio*100:.1f}% of MPE margin."})
        else:
            score += 3.0
            factors.append({"factor": "Stable Repeatability", "points": 3.0, "impact": "LOW", "detail": "Repeatability spread well within lower quartile."})

        # 3. Component Batch Anomaly Correlation (Weight: 20 pts)
        if batch_failure_rate_pct >= 15.0:
            score += 20.0
            factors.append({"factor": "High-Risk Component Batch", "points": 20.0, "impact": "HIGH", "detail": f"Component batch {instrument.load_cell_batch or 'N/A'} exhibits {batch_failure_rate_pct:.1f}% factory failure rate."})
        elif batch_failure_rate_pct >= 6.0:
            score += 10.0
            factors.append({"factor": "Moderate Batch Failure Trend", "points": 10.0, "impact": "MODERATE", "detail": f"Batch exhibits {batch_failure_rate_pct:.1f}% failure rate."})
        else:
            score += 2.0
            factors.append({"factor": "Standard Batch Yield", "points": 2.0, "impact": "LOW", "detail": "Component batch matches nominal yield rates."})

        # 4. Calibration Frequency & Adjustments (Weight: 15 pts)
        if recent_calibration_adjustments >= 2:
            score += 15.0
            factors.append({"factor": "Frequent Span Readjustments", "points": 15.0, "impact": "MODERATE", "detail": f"{recent_calibration_adjustments} calibration trim events within 30 days."})
        elif recent_calibration_adjustments == 1:
            score += 7.0
            factors.append({"factor": "Recent Calibration Trim", "points": 7.0, "impact": "LOW", "detail": "1 recalibration event recorded."})
        else:
            score += 1.0
            factors.append({"factor": "Stable Calibration State", "points": 1.0, "impact": "LOW", "detail": "No recent trim adjustments required."})

        # 5. Zero Drift & Environmental Stability (Weight: 10 pts)
        if zero_drift_rate_pct >= 0.20:
            score += 10.0
            factors.append({"factor": "Zero Point Thermal Drift", "points": 10.0, "impact": "MODERATE", "detail": f"Zero tracking drift at {zero_drift_rate_pct*100:.1f}%."})
        else:
            score += 2.0
            factors.append({"factor": "Zero Point Stable", "points": 2.0, "impact": "LOW", "detail": "Zero setting within nominal +/- 0.25e bounds."})

        # Determine level
        final_score = round(min(score, 100.0), 1)
        if final_score >= 65.0:
            level = "HIGH"
            summary = "HIGH PRE-EVALUATION RISK: Elevated repeatability spread variance, prior failure history, and strong correlation with high-risk component batch."
        elif final_score >= 35.0:
            level = "MEDIUM"
            summary = "MEDIUM RISK: Moderate variance detected. Recommend pre-evaluation diagnostic check before formal laboratory submission."
        else:
            level = "LOW"
            summary = "LOW RISK: Instrument demonstrates stable metrological repeatability, nominal batch yield, and verified calibration stability."

        return {
            "risk_score": final_score,
            "risk_level": level,
            "summary_reason": summary,
            "factors": factors
        }
