from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.rules import Standard, StandardVersion, Rule, RuleVersion, TestDefinition
from app.models.enums import AccuracyClassEnum
from app.schemas.rules import (
    StandardRead,
    StandardVersionRead,
    RuleRead,
    RuleVersionRead,
    TestDefinitionRead,
    ApplicabilityCheckRequest,
    ApplicabilityCheckResponse,
    ApplicableTestItem
)
from app.services.rules_engine import OIMLR76RulesEngine

router = APIRouter(prefix="/rules", tags=["Standards & Rules Engine"])

@router.get("/standards", response_model=List[StandardRead])
def list_standards(db: Session = Depends(get_db)):
    return db.query(Standard).all()

@router.get("/standards/{standard_id}/versions", response_model=List[StandardVersionRead])
def list_standard_versions(standard_id: str, db: Session = Depends(get_db)):
    return db.query(StandardVersion).filter(StandardVersion.standard_id == standard_id).all()

@router.get("", response_model=List[RuleRead])
def list_rules(db: Session = Depends(get_db)):
    return db.query(Rule).all()

@router.get("/definitions", response_model=List[TestDefinitionRead])
def list_test_definitions(db: Session = Depends(get_db)):
    return db.query(TestDefinition).all()

@router.post("/check-applicability", response_model=ApplicabilityCheckResponse)
def check_test_applicability(req: ApplicabilityCheckRequest):
    tests = OIMLR76RulesEngine.get_applicable_tests_for_instrument(
        accuracy_class=req.accuracy_class,
        max_capacity=req.max_capacity,
        verification_scale_interval=req.verification_scale_interval,
        scale_interval_count=req.scale_interval_count,
        has_tare_device=req.has_tare_device
    )

    items = [ApplicableTestItem(**t) for t in tests]
    applicable_count = sum(1 for t in items if t.is_applicable)

    return ApplicabilityCheckResponse(
        instrument_class=req.accuracy_class,
        total_applicable_tests=applicable_count,
        applicable_tests=items
    )
