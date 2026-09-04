from typing import Dict, Any, List, Optional, Tuple
from app.models.enums import AccuracyClassEnum, TestTypeEnum

class OIMLR76RulesEngine:
    """
    OIML Recommendation R 76-1:2006 (E) Rules Engine.
    Source of Truth: OIML R 76-1:2006 Clause 3.5 (MPE), Clause 3.6 (Repeatability/Eccentricity),
    Clause 3.9 (Creep/Zero), Section A.4 (Test Procedures).
    """

    @staticmethod
    def calculate_scale_divisions(load: float, e: float) -> float:
        """Calculate number of verification scale intervals n = m / e."""
        if e <= 0:
            return 0.0
        return load / e

    @classmethod
    def get_mpe_limit(
        cls, 
        accuracy_class: AccuracyClassEnum, 
        load: float, 
        e: float, 
        is_in_service: bool = False
    ) -> Tuple[float, str, str]:
        """
        Calculates Maximum Permissible Error (MPE) for a given load under OIML R 76-1 Table 6.
        Returns: (mpe_value_in_scale_intervals, mpe_zone_description, clause_citation)
        
        Table 6 - Maximum permissible errors on initial verification:
        Class I:
          0 <= m <= 50 000 e:  +/- 0.5 e
          50 000 e < m <= 200 000 e: +/- 1.0 e
          m > 200 000 e: +/- 1.5 e
        
        Class II:
          0 <= m <= 5 000 e: +/- 0.5 e
          5 000 e < m <= 20 000 e: +/- 1.0 e
          20 000 e < m <= 100 000 e: +/- 1.5 e
        
        Class III:
          0 <= m <= 500 e: +/- 0.5 e
          500 e < m <= 2 000 e: +/- 1.0 e
          2 000 e < m <= 10 000 e: +/- 1.5 e
        
        Class IIII:
          0 <= m <= 50 e: +/- 0.5 e
          50 e < m <= 200 e: +/- 1.0 e
          200 e < m <= 1 000 e: +/- 1.5 e
        """
        n = cls.calculate_scale_divisions(load, e)
        multiplier = 2.0 if is_in_service else 1.0
        clause = "OIML R 76-1:2006 Clause 3.5.1 (Table 6)"

        if accuracy_class == AccuracyClassEnum.CLASS_I:
            if n <= 50000:
                mpe_e = 0.5 * multiplier
                desc = "Zone 1: 0 <= m <= 50,000 e (+/- 0.5 e)"
            elif n <= 200000:
                mpe_e = 1.0 * multiplier
                desc = "Zone 2: 50,000 e < m <= 200,000 e (+/- 1.0 e)"
            else:
                mpe_e = 1.5 * multiplier
                desc = "Zone 3: m > 200,000 e (+/- 1.5 e)"

        elif accuracy_class == AccuracyClassEnum.CLASS_II:
            if n <= 5000:
                mpe_e = 0.5 * multiplier
                desc = "Zone 1: 0 <= m <= 5,000 e (+/- 0.5 e)"
            elif n <= 20000:
                mpe_e = 1.0 * multiplier
                desc = "Zone 2: 5,000 e < m <= 20,000 e (+/- 1.0 e)"
            else:
                mpe_e = 1.5 * multiplier
                desc = "Zone 3: 20,000 e < m <= 100,000 e (+/- 1.5 e)"

        elif accuracy_class == AccuracyClassEnum.CLASS_III:
            if n <= 500:
                mpe_e = 0.5 * multiplier
                desc = "Zone 1: 0 <= m <= 500 e (+/- 0.5 e)"
            elif n <= 2000:
                mpe_e = 1.0 * multiplier
                desc = "Zone 2: 500 e < m <= 2,000 e (+/- 1.0 e)"
            else:
                mpe_e = 1.5 * multiplier
                desc = "Zone 3: 2,000 e < m <= 10,000 e (+/- 1.5 e)"

        elif accuracy_class == AccuracyClassEnum.CLASS_IIII:
            if n <= 50:
                mpe_e = 0.5 * multiplier
                desc = "Zone 1: 0 <= m <= 50 e (+/- 0.5 e)"
            elif n <= 200:
                mpe_e = 1.0 * multiplier
                desc = "Zone 2: 50 e < m <= 200 e (+/- 1.0 e)"
            else:
                mpe_e = 1.5 * multiplier
                desc = "Zone 3: 200 e < m <= 1,000 e (+/- 1.5 e)"

        else:
            mpe_e = 1.0 * multiplier
            desc = "Standard default MPE (+/- 1.0 e)"

        # Convert MPE from e multiples into physical load units (kg / g)
        mpe_physical = round(mpe_e * e, 6)
        return mpe_physical, desc, clause

    @classmethod
    def get_applicable_tests_for_instrument(
        cls,
        accuracy_class: AccuracyClassEnum,
        max_capacity: float,
        verification_scale_interval: float,
        scale_interval_count: int,
        has_tare_device: bool = True
    ) -> List[Dict[str, Any]]:
        """
        Determines applicable metrological tests as per OIML R 76-1:2006 Annex A.
        """
        tests = [
            {
                "test_type": TestTypeEnum.WEIGHING_PERFORMANCE,
                "name": "Weighing Performance Test (Increasing & Decreasing)",
                "clause_reference": "OIML R 76-1:2006 Annex A.4.4",
                "is_applicable": True,
                "reason": "Mandatory for all NAWIs across min 5 load steps (Min, 500e, 2000e, Max).",
                "recommended_min_load_steps": 5
            },
            {
                "test_type": TestTypeEnum.REPEATABILITY,
                "name": "Repeatability Test",
                "clause_reference": "OIML R 76-1:2006 Clause 3.6.1 & Annex A.4.10",
                "is_applicable": True,
                "reason": "Mandatory for all classes. 3 series at ~0.5 Max and Max (or 10 weighings for Class I/II).",
                "recommended_min_load_steps": 3
            },
            {
                "test_type": TestTypeEnum.ECCENTRICITY,
                "name": "Eccentricity (Off-Center Loading) Test",
                "clause_reference": "OIML R 76-1:2006 Clause 3.6.2 & Annex A.4.7",
                "is_applicable": True,
                "reason": "Mandatory for platters with 4 or more support points. Load = 1/3 Max.",
                "recommended_min_load_steps": 5 # Center + 4 corners
            },
            {
                "test_type": TestTypeEnum.ZERO_SETTING,
                "name": "Zero-Setting and Zero-Tracking Accuracy",
                "clause_reference": "OIML R 76-1:2006 Clause 4.5 & Annex A.4.1",
                "is_applicable": True,
                "reason": "Mandatory for digital indication zero evaluation (E0 <= +/- 0.25 e).",
                "recommended_min_load_steps": 1
            },
            {
                "test_type": TestTypeEnum.TARE,
                "name": "Tare Mechanism Performance Test",
                "clause_reference": "OIML R 76-1:2006 Clause 4.6 & Annex A.4.6",
                "is_applicable": has_tare_device,
                "reason": "Applicable for instruments equipped with additive/subtractive tare device.",
                "recommended_min_load_steps": 3
            },
            {
                "test_type": TestTypeEnum.CREEP,
                "name": "Creep and Zero Return Test",
                "clause_reference": "OIML R 76-1:2006 Clause 3.9.4 & Annex A.4.11",
                "is_applicable": True,
                "reason": "Applies to electronic instruments with load cells. 30-minute evaluation.",
                "recommended_min_load_steps": 4 # 0, 5, 15, 30 min
            },
            {
                "test_type": TestTypeEnum.WARM_UP,
                "name": "Warm-up Time Test",
                "clause_reference": "OIML R 76-1:2006 Clause 5.3.5 & Annex A.4.5",
                "is_applicable": True,
                "reason": "Applies to mains-powered electronic weighing instruments.",
                "recommended_min_load_steps": 4 # 0, 5, 15, 30 min
            }
        ]
        return tests
