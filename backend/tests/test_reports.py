import os
import tempfile
import pytest
from app.services.pdf_report_generator import PDFReportGenerator
from app.services.docx_report_generator import DocxReportGenerator

@pytest.fixture
def sample_report_data():
    return {
        "report_number": "TR-R76-TEST-0001",
        "current_revision": "R0",
        "status": "DRAFT",
        "overall_evaluation": "PASS",
        "issue_date": "2026-08-25",
        "laboratory_name": "NATIONAL METROLOGICAL TESTING LABORATORY",
        "laboratory_address": "CSIR-NPL Campus, New Delhi 110012",
        "accreditation_number": "ISO/IEC 17025:2017 (NABL Accr. TC-8842)",
        "manufacturer_name": "Aether Weighing Systems",
        "operator_name": "Vikas Deshmukh",
        "technical_reviewer": "Dr. Rajesh Sharma",
        "authorized_signatory": "K. V. Ramanathan",
        "temperature": 21.5,
        "humidity": 52.0,
        "pressure": 1013.25,
        "test_location": "Metrology Bench A-1",
        "weights_kit_reference": "Class F1 Standard Mass Set",
        "verification_url": "http://localhost:3000/reports/verify/VERIFY-TEST-0001",
        "qr_verification_hash": "SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
        "instrument": {
            "model": "AWS-500",
            "serial_number": "AWS500-DEMO-001",
            "instrument_id": "NAWI-2026-000001",
            "accuracy_class": "CLASS_III",
            "max_capacity": 500.0,
            "min_capacity": 2.0,
            "verification_scale_interval": 0.1,
            "display_resolution": 0.1,
            "unit": "kg",
            "scale_interval_count": 5000,
            "firmware_version": "v2.4.1",
            "pcb_version": "REV-C3",
            "software_version": "v1.1.0",
            "load_cell_batch": "LC-BATCH-17",
            "platform_dimensions": "500 x 500 mm"
        },
        "calculations": [
            {
                "test_type": "WEIGHING_PERFORMANCE",
                "applied_load": 100.0,
                "raw_indication": 100.0,
                "delta_l": 0.04,
                "calculated_indication": 100.01,
                "uncorrected_error": 0.01,
                "zero_error": 0.0,
                "corrected_error": 0.01,
                "mpe_limit": 0.10,
                "compliance_result": "PASS",
                "clause_reference": "OIML R 76-1:2006 Clause 3.5.1"
            }
        ]
    }

def test_pdf_generation(sample_report_data):
    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as f:
        pdf_path = f.name
    try:
        res_path = PDFReportGenerator.generate_report(sample_report_data, pdf_path)
        assert os.path.exists(res_path)
        assert os.path.getsize(res_path) > 1000 # Verified non-empty PDF binary
    finally:
        if os.path.exists(pdf_path):
            os.remove(pdf_path)

def test_docx_generation(sample_report_data):
    with tempfile.NamedTemporaryFile(suffix=".docx", delete=False) as f:
        docx_path = f.name
    try:
        res_path = DocxReportGenerator.generate_report(sample_report_data, docx_path)
        assert os.path.exists(res_path)
        assert os.path.getsize(res_path) > 1000 # Verified non-empty DOCX binary
    finally:
        if os.path.exists(docx_path):
            os.remove(docx_path)
