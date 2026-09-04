import pytest
from app.models.enums import AccuracyClassEnum, TestTypeEnum, ComplianceResultEnum
from app.services.calculation_engine import MetrologicalCalculationEngine

def test_delta_l_elimination_of_rounding_error():
    # Given: e = 0.1 kg, Applied Load L = 100.0 kg, Indication I = 100.0 kg, Delta L = 0.04 kg
    # P = 100.0 + 0.5(0.1) - 0.04 = 100.0 + 0.05 - 0.04 = 100.01 kg
    # Zero load: I0 = 0.0, Delta L0 = 0.05 -> E0 = 0.0 + 0.05 - 0.05 = 0.0 kg
    # Error E = 100.01 - 100.0 = +0.01 kg
    # Corrected Ec = 0.01 - 0.0 = +0.01 kg
    corr = MetrologicalCalculationEngine.calculate_delta_l_correction(
        raw_indication_i=100.0,
        delta_l=0.04,
        e=0.1,
        applied_load_l=100.0,
        zero_indication_i0=0.0,
        zero_delta_l0=0.05
    )
    assert corr["calculated_indication_p"] == 100.01
    assert corr["uncorrected_error_e"] == 0.01
    assert corr["zero_error_e0"] == 0.0
    assert corr["corrected_error_ec"] == 0.01

def test_weighing_performance_evaluation_pass():
    res = MetrologicalCalculationEngine.evaluate_observation(
        accuracy_class=AccuracyClassEnum.CLASS_III,
        max_capacity=500.0,
        verification_scale_interval=0.1,
        applied_load=100.0,
        raw_indication=100.0,
        delta_l=0.04,
        test_type=TestTypeEnum.WEIGHING_PERFORMANCE
    )
    # Zone 2 for Class III at 100 kg is MPE +/- 0.10 kg
    assert res["compliance_result"] == ComplianceResultEnum.PASS
    assert res["mpe_limit"] == 0.10
    assert res["corrected_error"] == 0.01

def test_weighing_performance_evaluation_fail():
    # Excessive indication error: Load = 100 kg, Ind = 100.25 kg -> Error exceeds 0.10 kg MPE
    res = MetrologicalCalculationEngine.evaluate_observation(
        accuracy_class=AccuracyClassEnum.CLASS_III,
        max_capacity=500.0,
        verification_scale_interval=0.1,
        applied_load=100.0,
        raw_indication=100.20,
        delta_l=0.01,
        test_type=TestTypeEnum.WEIGHING_PERFORMANCE
    )
    assert res["compliance_result"] == ComplianceResultEnum.FAIL
    assert "exceeds Maximum Permissible Error" in res["explanation_text"]

def test_repeatability_spread_evaluation():
    # Load = 250 kg (Class III, e=0.1, MPE = +/- 0.15 kg)
    # Series of 3 weighings: 250.00, 250.05, 250.02 -> spread = 0.05 <= 0.15 -> PASS
    res = MetrologicalCalculationEngine.evaluate_repeatability_series(
        accuracy_class=AccuracyClassEnum.CLASS_III,
        verification_scale_interval=0.1,
        applied_load=250.0,
        indications=[250.00, 250.05, 250.02]
    )
    assert res["compliance_result"] == ComplianceResultEnum.PASS
    assert res["spread"] == 0.05
    assert res["mpe_limit"] == 0.15
