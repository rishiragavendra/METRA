import pytest
from app.models.enums import AccuracyClassEnum
from app.services.rules_engine import OIMLR76RulesEngine

def test_class_iii_mpe_zones():
    # Class III: e = 0.1 kg (100g)
    # Zone 1: 0 <= m <= 500e (0 to 50 kg) -> +/- 0.5e = +/- 0.05 kg
    mpe, desc, clause = OIMLR76RulesEngine.get_mpe_limit(AccuracyClassEnum.CLASS_III, load=25.0, e=0.1)
    assert mpe == 0.05
    assert "Zone 1" in desc

    # Zone 2: 500e < m <= 2000e (50 to 200 kg) -> +/- 1.0e = +/- 0.10 kg
    mpe, desc, clause = OIMLR76RulesEngine.get_mpe_limit(AccuracyClassEnum.CLASS_III, load=150.0, e=0.1)
    assert mpe == 0.10
    assert "Zone 2" in desc

    # Zone 3: 2000e < m <= 10000e (200 to 1000 kg) -> +/- 1.5e = +/- 0.15 kg
    mpe, desc, clause = OIMLR76RulesEngine.get_mpe_limit(AccuracyClassEnum.CLASS_III, load=450.0, e=0.1)
    assert mpe == 0.15
    assert "Zone 3" in desc

def test_class_ii_mpe_zones():
    # Class II: e = 0.01 g
    # Zone 1: 0 <= m <= 5000e (0 to 50g) -> +/- 0.5e = 0.005 g
    mpe, desc, _ = OIMLR76RulesEngine.get_mpe_limit(AccuracyClassEnum.CLASS_II, load=30.0, e=0.01)
    assert mpe == 0.005

    # Zone 2: 5000e < m <= 20000e (50 to 200g) -> +/- 1.0e = 0.01 g
    mpe, desc, _ = OIMLR76RulesEngine.get_mpe_limit(AccuracyClassEnum.CLASS_II, load=100.0, e=0.01)
    assert mpe == 0.01

def test_in_service_mpe_doubling():
    # In-service MPE is doubled
    mpe_initial, _, _ = OIMLR76RulesEngine.get_mpe_limit(AccuracyClassEnum.CLASS_III, load=100.0, e=0.1, is_in_service=False)
    mpe_service, _, _ = OIMLR76RulesEngine.get_mpe_limit(AccuracyClassEnum.CLASS_III, load=100.0, e=0.1, is_in_service=True)
    assert mpe_service == (2 * mpe_initial)

def test_applicable_tests_selection():
    tests = OIMLR76RulesEngine.get_applicable_tests_for_instrument(
        accuracy_class=AccuracyClassEnum.CLASS_III,
        max_capacity=500.0,
        verification_scale_interval=0.1,
        scale_interval_count=5000,
        has_tare_device=True
    )
    assert len(tests) >= 5
    types = [t["test_type"].value for t in tests]
    assert "WEIGHING_PERFORMANCE" in types
    assert "REPEATABILITY" in types
    assert "ECCENTRICITY" in types
    assert "TARE" in types
