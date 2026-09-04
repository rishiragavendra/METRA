from typing import List, Dict, Any, Optional
from app.models.enums import AccuracyClassEnum, TestTypeEnum
from app.schemas.test_session import ObservationCreate

class MetrologicalValidationEngine:
    """
    Validates metrological observation data prior to calculation execution.
    Prevents impossible inputs, over-capacity overloads, and unit/parameter inconsistencies.
    """

    @staticmethod
    def validate_instrument_parameters(
        accuracy_class: AccuracyClassEnum,
        max_capacity: float,
        min_capacity: float,
        verification_scale_interval: float,
        display_resolution: float
    ) -> List[str]:
        errors = []
        if max_capacity <= 0:
            errors.append("Maximum capacity (Max) must be greater than 0.")
        if min_capacity <= 0:
            errors.append("Minimum capacity (Min) must be greater than 0.")
        if min_capacity >= max_capacity:
            errors.append("Minimum capacity (Min) cannot be greater than or equal to Maximum capacity (Max).")
        if verification_scale_interval <= 0:
            errors.append("Verification scale interval (e) must be strictly positive.")
        if display_resolution <= 0:
            errors.append("Display resolution (d) must be strictly positive.")
        if display_resolution > verification_scale_interval:
            errors.append("Display resolution (d) cannot be greater than verification scale interval (e).")

        n = max_capacity / verification_scale_interval if verification_scale_interval > 0 else 0
        if accuracy_class == AccuracyClassEnum.CLASS_I and n < 50000:
            errors.append(f"Class I instruments require n >= 50,000 divisions (current n = {n:.0f}).")
        elif accuracy_class == AccuracyClassEnum.CLASS_II and (n < 100 or n > 100000):
            errors.append(f"Class II instruments require 100 <= n <= 100,000 divisions (current n = {n:.0f}).")
        elif accuracy_class == AccuracyClassEnum.CLASS_III and (n < 100 or n > 10000):
            errors.append(f"Class III instruments require 100 <= n <= 10,000 divisions (current n = {n:.0f}).")
        elif accuracy_class == AccuracyClassEnum.CLASS_IIII and (n < 100 or n > 1000):
            errors.append(f"Class IIII instruments require 100 <= n <= 1,000 divisions (current n = {n:.0f}).")

        return errors

    @staticmethod
    def validate_observation(
        obs: ObservationCreate,
        max_capacity: float,
        verification_scale_interval: float
    ) -> List[str]:
        errors = []
        overload_limit = max_capacity + (9 * verification_scale_interval)

        if obs.applied_load < 0:
            errors.append(f"Applied load ({obs.applied_load}) cannot be negative.")
        if obs.applied_load > overload_limit:
            errors.append(
                f"Applied load ({obs.applied_load}) exceeds maximum capacity plus 9e blanking limit ({overload_limit:.2f})."
            )
        if obs.raw_indication < 0 and obs.applied_load > 0:
            errors.append(f"Raw indication ({obs.raw_indication}) cannot be negative for positive applied load.")
        if obs.delta_l < 0 or obs.delta_l > (verification_scale_interval * 1.5):
            errors.append(
                f"Delta L ({obs.delta_l}) must be in the valid range [0, {verification_scale_interval * 1.5:.4f}] for verification scale interval e = {verification_scale_interval}."
            )
        if obs.test_type == TestTypeEnum.ECCENTRICITY and not obs.corner_position:
            errors.append("Eccentricity observations require a valid corner position (e.g. CENTER, FRONT_LEFT).")

        return errors

    @classmethod
    def validate_session_observations(
        cls,
        observations: List[ObservationCreate],
        max_capacity: float,
        verification_scale_interval: float
    ) -> Dict[str, Any]:
        all_errors = []
        for idx, obs in enumerate(observations):
            errs = cls.validate_observation(obs, max_capacity, verification_scale_interval)
            for e in errs:
                all_errors.append(f"Observation #{idx+1} (Load {obs.applied_load}): {e}")

        return {
            "is_valid": len(all_errors) == 0,
            "errors": all_errors,
            "total_validated": len(observations)
        }
