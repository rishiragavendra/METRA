from fastapi import APIRouter
from app.schemas.sandbox import (
    SandboxCalculationRequest,
    SandboxCalculationResponse,
    SandboxStepResult
)
from app.services.calculation_engine import MetrologicalCalculationEngine
from app.services.rules_engine import OIMLR76RulesEngine

router = APIRouter(prefix="/sandbox", tags=["Calculation Sandbox"])

@router.post("/calculate", response_model=SandboxCalculationResponse)
def execute_sandbox_calculation(req: SandboxCalculationRequest):
    e = req.verification_scale_interval
    n_divs = req.applied_load / e if e > 0 else 0

    # Step 1: Calculate Indication P
    half_e = 0.5 * e
    p = req.raw_indication + half_e - req.delta_l
    
    # Step 2: Calculate Zero Error E0
    e0 = req.zero_indication + half_e - req.zero_delta_l
    
    # Step 3: Calculate Uncorrected Error E
    uncorr_e = p - req.applied_load
    
    # Step 4: Calculate Corrected Error Ec
    corr_ec = uncorr_e - e0

    # Step 5: Determine MPE limit
    mpe_limit, mpe_zone_desc, clause_ref = OIMLR76RulesEngine.get_mpe_limit(
        accuracy_class=req.accuracy_class,
        load=req.applied_load,
        e=e,
        is_in_service=req.is_in_service
    )

    ratio = round(abs(corr_ec) / mpe_limit, 4) if mpe_limit > 0 else 0.0
    
    # Build detailed step audit
    steps = [
        SandboxStepResult(
            step_name="1. Elimination of Rounding Error (Calculated Indication P)",
            formula="P = I + 0.5e - ΔL",
            substituted_values=f"P = {req.raw_indication} + 0.5({e}) - {req.delta_l} = {p:.4f}",
            result_value=round(p, 6),
            unit=req.unit,
            explanation="Computes actual analog balance point prior to digital rounding."
        ),
        SandboxStepResult(
            step_name="2. Zero Point Error (E0)",
            formula="E0 = I0 + 0.5e - ΔL0 - 0",
            substituted_values=f"E0 = {req.zero_indication} + 0.5({e}) - {req.zero_delta_l} = {e0:.4f}",
            result_value=round(e0, 6),
            unit=req.unit,
            explanation="Evaluates baseline zero load error."
        ),
        SandboxStepResult(
            step_name="3. Uncorrected Error (E)",
            formula="E = P - L",
            substituted_values=f"E = {p:.4f} - {req.applied_load} = {uncorr_e:.4f}",
            result_value=round(uncorr_e, 6),
            unit=req.unit,
            explanation="Difference between calculated indication and applied reference load."
        ),
        SandboxStepResult(
            step_name="4. Corrected Error (Ec)",
            formula="Ec = E - E0",
            substituted_values=f"Ec = {uncorr_e:.4f} - ({e0:.4f}) = {corr_ec:+.4f}",
            result_value=round(corr_ec, 6),
            unit=req.unit,
            explanation="Net error after eliminating zero-point deviation."
        ),
        SandboxStepResult(
            step_name="5. Maximum Permissible Error (MPE)",
            formula="OIML R 76-1 Table 6",
            substituted_values=f"Class: {req.accuracy_class.value}, n = {n_divs:.1f} e -> MPE = ±{mpe_limit:.4f}",
            result_value=round(mpe_limit, 6),
            unit=req.unit,
            explanation=mpe_zone_desc
        )
    ]

    eval_res = MetrologicalCalculationEngine.evaluate_observation(
        accuracy_class=req.accuracy_class,
        max_capacity=req.max_capacity,
        verification_scale_interval=e,
        applied_load=req.applied_load,
        raw_indication=req.raw_indication,
        delta_l=req.delta_l,
        zero_indication=req.zero_indication,
        zero_delta_l=req.zero_delta_l,
        test_type=req.test_type,
        is_in_service=req.is_in_service
    )

    return SandboxCalculationResponse(
        accuracy_class=req.accuracy_class,
        applied_load=req.applied_load,
        raw_indication=req.raw_indication,
        verification_scale_interval=e,
        scale_divisions_n=round(n_divs, 2),
        calculated_indication_p=round(p, 6),
        uncorrected_error_e=round(uncorr_e, 6),
        zero_error_e0=round(e0, 6),
        corrected_error_ec=round(corr_ec, 6),
        mpe_limit=round(mpe_limit, 6),
        mpe_zone_description=mpe_zone_desc,
        error_mpe_ratio=ratio,
        compliance_result=eval_res["compliance_result"],
        applicable_rule=f"OIML-R76-2006-{req.test_type.value}",
        clause_reference=clause_ref,
        steps=steps,
        summary_explanation=eval_res["explanation_text"]
    )
