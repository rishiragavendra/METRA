from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.rules import Standard, StandardVersion, Rule, RuleVersion, TestDefinition
from app.models.enums import RuleStatusEnum, TestTypeEnum

def seed_oiml_rules(db: Session):
    # Check if standard already exists
    std = db.query(Standard).filter(Standard.code == "OIML R 76").first()
    if std:
        return

    # 1. Standard
    std = Standard(
        code="OIML R 76",
        title="Non-automatic weighing instruments",
        organization="OIML (International Organization of Legal Metrology)",
        description="International Recommendation establishing metrological and technical requirements and test procedures for non-automatic weighing instruments."
    )
    db.add(std)
    db.flush()

    # 2. Standard Version
    std_ver = StandardVersion(
        standard_id=std.id,
        version_tag="2006 (E)",
        publication_year=2006,
        is_active=True,
        effective_date=datetime(2006, 1, 1, tzinfo=timezone.utc),
        notes="Official English edition published by OIML Secretariat, Paris."
    )
    db.add(std_ver)
    db.flush()

    # 3. Rules & Versions
    rules_data = [
        {
            "code": "R76-2006-MPE-01",
            "title": "Maximum Permissible Errors on Initial Verification (Table 6)",
            "test_type": TestTypeEnum.WEIGHING_PERFORMANCE,
            "clause": "OIML R 76-1:2006 Clause 3.5.1",
            "desc": "Defines piecewise linear MPE zones (+/- 0.5e, +/- 1.0e, +/- 1.5e) for Classes I, II, III, IIII.",
            "formula": "Ec = (I + 0.5e - ΔL - L) - (I0 + 0.5e - ΔL0); |Ec| <= MPE(m)",
            "criteria": {"zones": ["0-500e: +/-0.5e", "500-2000e: +/-1.0e", "2000-10000e: +/-1.5e"]}
        },
        {
            "code": "R76-2006-REPEATABILITY-01",
            "title": "Repeatability Verification (Clause 3.6.1 & Annex A.4.10)",
            "test_type": TestTypeEnum.REPEATABILITY,
            "clause": "OIML R 76-1:2006 Clause 3.6.1",
            "desc": "Difference between maximum and minimum results of several weighings of the same load shall not exceed |MPE|.",
            "formula": "Spread = I_max - I_min <= |MPE(L)|",
            "criteria": {"max_spread": "MPE"}
        },
        {
            "code": "R76-2006-ECCENTRICITY-01",
            "title": "Eccentricity / Off-Center Loading Evaluation (Clause 3.6.2 & Annex A.4.7)",
            "test_type": TestTypeEnum.ECCENTRICITY,
            "clause": "OIML R 76-1:2006 Clause 3.6.2",
            "desc": "Error of indication when a load of 1/3 Max is placed in 4 corner positions and center shall not exceed MPE.",
            "formula": "|Ec_corner| <= MPE(1/3 Max)",
            "criteria": {"test_load": "1/3 Max", "positions": ["CENTER", "FRONT_LEFT", "BACK_LEFT", "BACK_RIGHT", "FRONT_RIGHT"]}
        },
        {
            "code": "R76-2006-ZERO-01",
            "title": "Zero-Setting and Zero-Tracking Accuracy (Clause 4.5 & Annex A.4.1)",
            "test_type": TestTypeEnum.ZERO_SETTING,
            "clause": "OIML R 76-1:2006 Clause 4.5.2",
            "desc": "Zero-setting error after zeroing operation shall not exceed +/- 0.25 e.",
            "formula": "E0 = I0 + 0.5e - ΔL0; |E0| <= 0.25 e",
            "criteria": {"max_zero_error": "0.25 e"}
        },
        {
            "code": "R76-2006-CREEP-01",
            "title": "Creep and Zero Return Evaluation (Clause 3.9.4 & Annex A.4.11)",
            "test_type": TestTypeEnum.CREEP,
            "clause": "OIML R 76-1:2006 Clause 3.9.4",
            "desc": "Under test load near Max for 30 minutes, total creep <= 0.5e and diff between 15m and 30m <= 0.2e.",
            "formula": "|I_30m - I_0m| <= 0.5e and |I_30m - I_15m| <= 0.2e",
            "criteria": {"total_creep_limit": "0.5 e", "diff_15_30_limit": "0.2 e"}
        }
    ]

    for r_item in rules_data:
        rule = Rule(
            standard_version_id=std_ver.id,
            rule_code=r_item["code"],
            title=r_item["title"],
            test_type=r_item["test_type"],
            clause_reference=r_item["clause"],
            current_version="1.0.0"
        )
        db.add(rule)
        db.flush()

        rule_ver = RuleVersion(
            rule_id=rule.id,
            version_number="1.0.0",
            status=RuleStatusEnum.ACTIVE,
            clause_reference=r_item["clause"],
            description=r_item["desc"],
            formula_expression=r_item["formula"],
            criteria_definition=r_item["criteria"],
            effective_date=datetime(2006, 1, 1, tzinfo=timezone.utc),
            source_reference="OIML R 76-1:2006 (E)",
            created_by="National Metrology Expert System",
            approved_by="OIML Technical Committee TC 9/SC 1",
            approved_at=datetime(2006, 5, 1, tzinfo=timezone.utc)
        )
        db.add(rule_ver)

    # 4. Test Definitions
    test_defs = [
        {
            "type": TestTypeEnum.WEIGHING_PERFORMANCE,
            "name": "Weighing Performance Test (Increasing & Decreasing)",
            "clause": "OIML R 76-1:2006 Annex A.4.4",
            "purpose": "To determine the error of indication over the full weighing range with increasing and decreasing loads.",
            "procedure": "Apply reference test loads in at least 5 steps (Min, 500e, 2000e, Max). Record raw indication and determine additional load ΔL.",
            "setup": "Place instrument on stable vibration-free bench. Warm up according to manufacturer specs. Zero the instrument.",
            "classes": ["CLASS_I", "CLASS_II", "CLASS_III", "CLASS_IIII"],
            "min_obs": 5
        },
        {
            "type": TestTypeEnum.REPEATABILITY,
            "name": "Repeatability Test",
            "clause": "OIML R 76-1:2006 Clause 3.6.1 & Annex A.4.10",
            "purpose": "To verify that the instrument delivers consistent indications when the same load is applied repeatedly.",
            "procedure": "Apply a test load of approximately 50% Max and Max for a minimum of 3 series (or 10 weighings). Zero before each load.",
            "setup": "Standard reference weights applied gently to center of receptor without shock.",
            "classes": ["CLASS_I", "CLASS_II", "CLASS_III", "CLASS_IIII"],
            "min_obs": 3
        },
        {
            "type": TestTypeEnum.ECCENTRICITY,
            "name": "Eccentricity (Off-Center Loading) Test",
            "clause": "OIML R 76-1:2006 Clause 3.6.2 & Annex A.4.7",
            "purpose": "To verify that off-center placement of load does not introduce errors exceeding MPE.",
            "procedure": "Apply a test load equal to 1/3 Max to the center and each of the 4 quadrants/corners of the load receptor.",
            "setup": "Divide platter into 4 quadrants. Load each quarter sequentially.",
            "classes": ["CLASS_I", "CLASS_II", "CLASS_III", "CLASS_IIII"],
            "min_obs": 5
        },
        {
            "type": TestTypeEnum.ZERO_SETTING,
            "name": "Zero-Setting and Zero-Tracking Accuracy",
            "clause": "OIML R 76-1:2006 Clause 4.5 & Annex A.4.1",
            "purpose": "To determine the accuracy of the zero-setting device and zero-tracking mechanism.",
            "procedure": "Set instrument to zero. Add small weights in 0.1d steps until indication steps to +1d to determine zero offset.",
            "setup": "Clean platter, no draft or air currents.",
            "classes": ["CLASS_I", "CLASS_II", "CLASS_III", "CLASS_IIII"],
            "min_obs": 1
        },
        {
            "type": TestTypeEnum.CREEP,
            "name": "Creep and Zero Return Test",
            "clause": "OIML R 76-1:2006 Clause 3.9.4 & Annex A.4.11",
            "purpose": "To determine indication drift under constant load near Max over a 30-minute period.",
            "procedure": "Apply load near Max. Record indication at 0, 5, 15, and 30 minutes. Remove load and check zero return after 30 seconds.",
            "setup": "Constant temperature chamber or stable ambient conditions (+/- 1 °C).",
            "classes": ["CLASS_I", "CLASS_II", "CLASS_III", "CLASS_IIII"],
            "min_obs": 4
        }
    ]

    for td in test_defs:
        t_def = TestDefinition(
            test_type=td["type"],
            name=td["name"],
            clause_reference=td["clause"],
            purpose=td["purpose"],
            procedure_summary=td["procedure"],
            required_setup=td["setup"],
            applicable_classes=td["classes"],
            min_observations=td["min_obs"]
        )
        db.add(t_def)

    db.commit()
