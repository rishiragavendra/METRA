import pytest
from app.models.enums import AccuracyClassEnum, TestTypeEnum
from app.schemas.test_session import ObservationCreate
from app.services.validation_engine import MetrologicalValidationEngine

def test_instrument_parameter_validation_success():
    errors = MetrologicalValidationEngine.validate_instrument_parameters(
        accuracy_class=AccuracyClassEnum.CLASS_III,
        max_capacity=500.0,
        min_capacity=2.0,
        verification_scale_interval=0.1,
        display_resolution=0.1
    )
    assert len(errors) == 0

def test_instrument_parameter_validation_divisions_error():
    # Class I requires n >= 50,000 divisions. If Max=100g and e=1g -> n = 100 -> Invalid!
    errors = MetrologicalValidationEngine.validate_instrument_parameters(
        accuracy_class=AccuracyClassEnum.CLASS_I,
        max_capacity=100.0,
        min_capacity=1.0,
        verification_scale_interval=1.0,
        display_resolution=1.0
    )
    assert len(errors) > 0
    assert any("Class I instruments require n >= 50,000" in e for e in errors)

def test_observation_overload_validation():
    # Overload limit: Max + 9e = 500 + 0.9 = 500.9 kg
    # Applied load 700 kg -> Invalid!
    obs = ObservationCreate(
        test_type=TestTypeEnum.WEIGHING_PERFORMANCE,
        applied_load=700.0,
        raw_indication=700.0,
        nominal_load=700.0
    )
    errors = MetrologicalValidationEngine.validate_observation(
        obs=obs,
        max_capacity=500.0,
        verification_scale_interval=0.1
    )
    assert len(errors) > 0
    assert any("exceeds maximum capacity plus 9e blanking limit" in e for e in errors)
