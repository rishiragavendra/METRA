import math
from typing import Dict, Any, List, Optional
from app.models.enums import AccuracyClassEnum, TestTypeEnum, ComplianceResultEnum
from app.services.rules_engine import OIMLR76RulesEngine

class MetrologicalCalculationEngine:
    """
    Dedicated calculation engine implementing exact OIML R 76 formulas.
    Elimination of rounding error (Delta L method) and test-specific evaluations.
    """

    @staticmethod
    def calculate_delta_l_correction(
        raw_indication_i: float, 
        delta_l: float, 
        e: float, 
        applied_load_l: float,
        zero_indication_i0: float = 0.0,
        zero_delta_l0: float = 0.0
    ) -> Dict[str, Any]:
        """
        Calculates calculated indication P, zero error E0, uncorrected error E, and corrected error Ec.
        Formula:
          P = I + 0.5e - Delta L  (Annex A.4.4.3)
          E = P - L
          E0 = I0 + 0.5e - Delta L0 - 0
          Ec = E - E0
        """
        half_e = 0.5 * e
        
        # Calculated indication P
        p = raw_indication_i + half_e - delta_l
        
        # Zero error E0 (if zero reading was explicitly recorded with delta L0 or non-zero I0)
        if zero_delta_l0 > 0.0 or zero_indication_i0 != 0.0:
            e0 = zero_indication_i0 + half_e - zero_delta_l0
        else:
            e0 = 0.0
        
        # Uncorrected error E
        e_uncorrected = p - applied_load_l
        
        # Corrected error Ec
        e_corrected = e_uncorrected - e0

        return {
            "calculated_indication_p": round(p, 6),
            "uncorrected_error_e": round(e_uncorrected, 6),
            "zero_error_e0": round(e0, 6),
            "corrected_error_ec": round(e_corrected, 6),
            "half_e": round(half_e, 6)
        }

    @classmethod
    def evaluate_observation(
        cls,
        accuracy_class: AccuracyClassEnum,
        max_capacity: float,
        verification_scale_interval: float,
        applied_load: float,
        raw_indication: float,
        delta_l: float = 0.0,
        zero_indication: float = 0.0,
        zero_delta_l: float = 0.0,
        test_type: TestTypeEnum = TestTypeEnum.WEIGHING_PERFORMANCE,
        is_in_service: bool = False
    ) -> Dict[str, Any]:
        """
        Full evaluation of a single observation against OIML R 76 rules.
        """
        # Step 1: Delta L rounding correction
        corr = cls.calculate_delta_l_correction(
            raw_indication_i=raw_indication,
            delta_l=delta_l,
            e=verification_scale_interval,
            applied_load_l=applied_load,
            zero_indication_i0=zero_indication,
            zero_delta_l0=zero_delta_l
        )
        ec = corr["corrected_error_ec"]

        # Step 2: MPE limit determination
        mpe_limit, mpe_zone_desc, clause_ref = OIMLR76RulesEngine.get_mpe_limit(
            accuracy_class=accuracy_class,
            load=applied_load,
            e=verification_scale_interval,
            is_in_service=is_in_service
        )

        # Step 3: Compliance check
        abs_ec = abs(ec)
        error_mpe_ratio = round(abs_ec / mpe_limit, 4) if mpe_limit > 0 else 0.0

        if abs_ec <= mpe_limit:
            if error_mpe_ratio >= 0.85:
                compliance = ComplianceResultEnum.WARNING
                explanation = (
                    f"PASS (Near-Limit Warning): Corrected error Ec = {ec:+.4f} is within MPE (+/-{mpe_limit:.4f}), "
                    f"but utilizes {error_mpe_ratio*100:.1f}% of permissible error margin."
                )
            else:
                compliance = ComplianceResultEnum.PASS
                explanation = (
                    f"PASS: Corrected error Ec = {ec:+.4f} is within MPE (+/-{mpe_limit:.4f}) as per {clause_ref}."
                )
        else:
            compliance = ComplianceResultEnum.FAIL
            explanation = (
                f"FAIL: Corrected error Ec = {ec:+.4f} exceeds Maximum Permissible Error (+/-{mpe_limit:.4f}) "
                f"by {abs_ec - mpe_limit:.4f} units ({mpe_zone_desc})."
            )

        formula_str = "P = I + 0.5e - ΔL; E = P - L; Ec = E - E0"

        return {
            "calculated_indication": corr["calculated_indication_p"],
            "uncorrected_error": corr["uncorrected_error_e"],
            "zero_error": corr["zero_error_e0"],
            "corrected_error": ec,
            "mpe_limit": round(mpe_limit, 6),
            "mpe_zone_description": mpe_zone_desc,
            "error_mpe_ratio": error_mpe_ratio,
            "compliance_result": compliance,
            "rule_code": f"R76-2006-{test_type.value}-01",
            "clause_reference": clause_ref,
            "formula_used": formula_str,
            "explanation_text": explanation
        }

    @classmethod
    def evaluate_repeatability_series(
        cls,
        accuracy_class: AccuracyClassEnum,
        verification_scale_interval: float,
        applied_load: float,
        indications: List[float],
        delta_ls: Optional[List[float]] = None
    ) -> Dict[str, Any]:
        """
        Evaluates Repeatability test as per OIML R 76-1:2006 Clause 3.6.1 & Annex A.4.10.
        Criteria: Spread (I_max - I_min) <= |MPE| for the load applied.
        """
        if not indications:
            return {
                "compliance_result": ComplianceResultEnum.INCOMPLETE,
                "explanation": "No repeatability observations provided."
            }

        # Calculate calculated indications if delta_l provided
        e = verification_scale_interval
        p_values = []
        for i, ind in enumerate(indications):
            dl = delta_ls[i] if delta_ls and i < len(delta_ls) else 0.0
            p = ind + 0.5 * e - dl
            p_values.append(p)

        p_min = min(p_values)
        p_max = max(p_values)
        spread = round(p_max - p_min, 6)
        mean_p = round(sum(p_values) / len(p_values), 6)

        # Calculate standard deviation
        if len(p_values) > 1:
            variance = sum((x - mean_p) ** 2 for x in p_values) / (len(p_values) - 1)
            std_dev = round(math.sqrt(variance), 6)
        else:
            std_dev = 0.0

        mpe_limit, mpe_desc, clause_ref = OIMLR76RulesEngine.get_mpe_limit(
            accuracy_class=accuracy_class,
            load=applied_load,
            e=verification_scale_interval
        )

        if spread <= mpe_limit:
            compliance = ComplianceResultEnum.PASS
            explanation = (
                f"PASS: Repeatability spread ({spread:.4f}) is <= MPE limit ({mpe_limit:.4f}) "
                f"across {len(p_values)} weighings (Clause 3.6.1)."
            )
        else:
            compliance = ComplianceResultEnum.FAIL
            explanation = (
                f"FAIL: Repeatability spread ({spread:.4f}) exceeds MPE limit ({mpe_limit:.4f}) "
                f"by {spread - mpe_limit:.4f} (Clause 3.6.1)."
            )

        return {
            "applied_load": applied_load,
            "observations_count": len(p_values),
            "p_min": p_min,
            "p_max": p_max,
            "spread": spread,
            "mean": mean_p,
            "std_dev": std_dev,
            "mpe_limit": mpe_limit,
            "compliance_result": compliance,
            "clause_reference": "OIML R 76-1:2006 Clause 3.6.1",
            "explanation": explanation
        }

    @classmethod
    def evaluate_creep_series(
        cls,
        verification_scale_interval: float,
        time_minutes: List[float],
        indications: List[float],
        delta_ls: Optional[List[float]] = None
    ) -> Dict[str, Any]:
        """
        Evaluates Creep Test as per OIML R 76-1:2006 Clause 3.9.4.1.
        Criteria:
          1. Total creep (0 to 30 min) <= 0.5 e
          2. Differential creep (15 to 30 min) <= 0.2 e
        """
        e = verification_scale_interval
        if len(indications) < 2:
            return {"compliance_result": ComplianceResultEnum.INCOMPLETE, "explanation": "Insufficient creep readings."}

        p_vals = []
        for i, ind in enumerate(indications):
            dl = delta_ls[i] if delta_ls and i < len(delta_ls) else 0.0
            p_vals.append(ind + 0.5 * e - dl)

        p_0 = p_vals[0]
        p_last = p_vals[-1]
        total_creep = round(abs(p_last - p_0), 6)
        total_creep_limit = round(0.5 * e, 6)

        # Check 15m to 30m if available
        diff_15_30 = None
        diff_15_30_limit = round(0.2 * e, 6)
        if len(p_vals) >= 4:
            # assuming indices 0=0m, 1=5m, 2=15m, 3=30m
            p_15 = p_vals[2]
            p_30 = p_vals[3]
            diff_15_30 = round(abs(p_30 - p_15), 6)

        is_total_pass = total_creep <= total_creep_limit
        is_diff_pass = (diff_15_30 is None) or (diff_15_30 <= diff_15_30_limit)

        if is_total_pass and is_diff_pass:
            compliance = ComplianceResultEnum.PASS
            explanation = f"PASS: Total creep ({total_creep:.4f}) <= 0.5e ({total_creep_limit:.4f}) (Clause 3.9.4.1)."
        else:
            compliance = ComplianceResultEnum.FAIL
            explanation = f"FAIL: Creep exceeded permissible limits (Clause 3.9.4.1)."

        return {
            "total_creep": total_creep,
            "total_creep_limit": total_creep_limit,
            "diff_15_30": diff_15_30,
            "diff_15_30_limit": diff_15_30_limit,
            "compliance_result": compliance,
            "clause_reference": "OIML R 76-1:2006 Clause 3.9.4.1",
            "explanation": explanation
        }
