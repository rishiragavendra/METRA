from typing import List, Dict, Any
from app.models.enums import ComplianceResultEnum, TestTypeEnum
from app.models.instrument import Instrument
from app.models.test_session import TestSession, TestObservation, TestCalculation
from app.services.calculation_engine import MetrologicalCalculationEngine

class MetrologicalComplianceEngine:
    """
    Evaluates test session observations against applicable OIML R 76 rules
    and determines individual and overall compliance outcomes.
    """

    @classmethod
    def evaluate_test_session(
        cls, 
        session: TestSession, 
        instrument: Instrument,
        is_in_service: bool = False
    ) -> Dict[str, Any]:
        """
        Processes all observations in the session, generates calculations,
        and computes overall compliance status.
        """
        calculated_results: List[Dict[str, Any]] = []
        has_fail = False
        has_warning = False

        # Group observations by test type
        obs_by_type: Dict[TestTypeEnum, List[TestObservation]] = {}
        for obs in session.observations:
            if obs.test_type not in obs_by_type:
                obs_by_type[obs.test_type] = []
            obs_by_type[obs.test_type].append(obs)

        # 1. Evaluate individual point observations (Weighing performance, Eccentricity, Tare, Zero)
        for obs in session.observations:
            res = MetrologicalCalculationEngine.evaluate_observation(
                accuracy_class=instrument.accuracy_class,
                max_capacity=instrument.max_capacity,
                verification_scale_interval=instrument.verification_scale_interval,
                applied_load=obs.applied_load,
                raw_indication=obs.raw_indication,
                delta_l=obs.delta_l,
                zero_indication=obs.zero_indication,
                zero_delta_l=obs.zero_delta_l,
                test_type=obs.test_type,
                is_in_service=is_in_service
            )
            res["observation_id"] = obs.id
            res["test_type"] = obs.test_type
            calculated_results.append(res)

            if res["compliance_result"] == ComplianceResultEnum.FAIL:
                has_fail = True
            elif res["compliance_result"] == ComplianceResultEnum.WARNING:
                has_warning = True

        # 2. Check repeatability series if present
        if TestTypeEnum.REPEATABILITY in obs_by_type:
            rep_obs = obs_by_type[TestTypeEnum.REPEATABILITY]
            if len(rep_obs) >= 3:
                indications = [o.raw_indication for o in rep_obs]
                delta_ls = [o.delta_l for o in rep_obs]
                rep_eval = MetrologicalCalculationEngine.evaluate_repeatability_series(
                    accuracy_class=instrument.accuracy_class,
                    verification_scale_interval=instrument.verification_scale_interval,
                    applied_load=rep_obs[0].applied_load,
                    indications=indications,
                    delta_ls=delta_ls
                )
                if rep_eval["compliance_result"] == ComplianceResultEnum.FAIL:
                    has_fail = True

        # Determine overall outcome
        if len(session.observations) == 0:
            overall = ComplianceResultEnum.NOT_EVALUATED
            summary = "Session has no recorded observations."
        elif has_fail:
            overall = ComplianceResultEnum.FAIL
            summary = "One or more metrological test points exceeded Maximum Permissible Error (MPE) limits."
        elif has_warning:
            overall = ComplianceResultEnum.WARNING
            summary = "All test points passed within MPE, but one or more points operated near permissible threshold (>= 85% margin)."
        else:
            overall = ComplianceResultEnum.PASS
            summary = "All metrological test points fully comply with OIML R 76-1:2006 requirements."

        return {
            "overall_compliance": overall,
            "summary": summary,
            "calculated_results": calculated_results,
            "total_evaluated": len(calculated_results)
        }
