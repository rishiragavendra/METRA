import pytest
from fastapi.testclient import TestClient
from app.main import app

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

def test_complete_golden_workflow(client):
    # 1. Health check
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["status"] == "HEALTHY"

    # 2. Login as Admin / Lab Technician
    login_res = client.post("/api/v1/auth/login", json={
        "email": "technician@nplindia.org",
        "password": "password123"
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 3. Fetch Instruments list
    inst_res = client.get("/api/v1/instruments", headers=headers)
    assert inst_res.status_code == 200
    instruments = inst_res.json()
    assert len(instruments) >= 1
    golden = next(i for i in instruments if i["serial_number"] == "AWS500-DEMO-001")
    assert golden["accuracy_class"] == "CLASS_III"

    # 4. Fetch Digital Instrument Passport
    passport_res = client.get(f"/api/v1/instruments/{golden['id']}/passport", headers=headers)
    assert passport_res.status_code == 200
    passport = passport_res.json()
    assert len(passport["components"]) >= 3
    assert len(passport["calibrations"]) >= 1

    # 5. Check Test Applicability
    app_res = client.post("/api/v1/rules/check-applicability", json={
        "accuracy_class": "CLASS_III",
        "max_capacity": 500.0,
        "verification_scale_interval": 0.1,
        "scale_interval_count": 5000,
        "has_tare_device": True
    })
    assert app_res.status_code == 200
    assert app_res.json()["total_applicable_tests"] >= 5

    # 6. Create new Test Session
    session_res = client.post("/api/v1/test-sessions", json={
        "instrument_id": golden["id"],
        "test_mode": "LABORATORY_EVALUATION",
        "temperature_celsius": 21.5,
        "humidity_percent": 52.0,
        "test_location": "Testing Bench A-1",
        "weights_kit_reference": "Class F1 Mass Set (Cert # STD-2026-0891)"
    }, headers=headers)
    assert session_res.status_code == 201
    session_id = session_res.json()["id"]

    # 7. Record Observation
    obs_res = client.post(f"/api/v1/test-sessions/{session_id}/observations", json={
        "test_type": "WEIGHING_PERFORMANCE",
        "sequence_order": 1,
        "load_step_index": 1,
        "nominal_load": 100.0,
        "applied_load": 100.0,
        "raw_indication": 100.00,
        "delta_l": 0.04,
        "zero_indication": 0.0,
        "zero_delta_l": 0.05
    }, headers=headers)
    assert obs_res.status_code == 201

    # 8. Execute Calculation & Compliance Check
    calc_res = client.post(f"/api/v1/test-sessions/{session_id}/calculate", headers=headers)
    assert calc_res.status_code == 200
    calc_data = calc_res.json()
    assert calc_data["overall_compliance"] in ["PASS", "WARNING"]
    assert len(calc_data["calculations"]) == 1

    # 9. Submit for Review
    sub_res = client.post(f"/api/v1/test-sessions/{session_id}/submit-review", headers=headers)
    assert sub_res.status_code == 200
    assert sub_res.json()["status"] == "READY_FOR_REVIEW"

    # 10. Generate Standardized Report (PDF + DOCX)
    rep_res = client.post("/api/v1/reports/generate", json={
        "test_session_id": session_id,
        "revision_notes": "Automated SIH26035 test report execution"
    }, headers=headers)
    assert rep_res.status_code == 201
    report_id = rep_res.json()["id"]
    verify_token = rep_res.json()["verification_token"]

    # 11. Public QR Verification
    verify_res = client.get(f"/api/v1/reports/verify/{verify_token}")
    assert verify_res.status_code == 200
    assert verify_res.json()["is_valid"] is True
    assert "AWS500-DEMO-001" in verify_res.json()["serial_number"]

    # 12. Quality Intelligence Summary
    analytics_res = client.get("/api/v1/analytics/summary", headers=headers)
    assert analytics_res.status_code == 200
    assert analytics_res.json()["total_instruments"] >= 50
