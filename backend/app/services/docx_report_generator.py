import os
from datetime import datetime
from typing import Dict, Any
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def set_cell_background(cell, fill_hex):
    """Set background color of a table cell in docx."""
    tcPr = cell._element.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)

class DocxReportGenerator:
    """
    Generates standardized OIML R 76-2 test reports in Microsoft Word (.docx) format.
    """

    @classmethod
    def generate_report(cls, report_data: Dict[str, Any], output_path: str) -> str:
        doc = docx.Document()

        # Set page margins
        sections = doc.sections
        for section in sections:
            section.top_margin = Inches(0.6)
            section.bottom_margin = Inches(0.6)
            section.left_margin = Inches(0.6)
            section.right_margin = Inches(0.6)

        # Header Title
        title_p = doc.add_paragraph()
        title_run = title_p.add_run(report_data.get("laboratory_name", "NATIONAL METROLOGICAL LABORATORY"))
        title_run.font.size = Pt(14)
        title_run.font.bold = True
        title_run.font.color.rgb = RGBColor(15, 23, 42)

        sub_p = doc.add_paragraph()
        sub_p.paragraph_format.space_after = Pt(6)
        sub_run = sub_p.add_run(
            f"Accreditation: {report_data.get('accreditation_number', 'ISO/IEC 17025:2017 / NABL Accr. #TC-9982')} | "
            f"Address: {report_data.get('laboratory_address', 'Legal Metrology Complex, New Delhi')}"
        )
        sub_run.font.size = Pt(8.5)
        sub_run.font.color.rgb = RGBColor(100, 116, 139)

        # Report Title
        rpt_p = doc.add_paragraph()
        rpt_run = rpt_p.add_run("TEST REPORT ACCORDING TO OIML R 76-2:2006 (E)")
        rpt_run.font.size = Pt(12)
        rpt_run.font.bold = True
        rpt_run.font.color.rgb = RGBColor(30, 41, 59)

        # Metadata Table
        meta_table = doc.add_table(rows=3, cols=4)
        meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
        meta_rows = [
            ("Report Number:", str(report_data.get("report_number", "TR-R76-2026-0001")), "Revision / Status:", f"{report_data.get('current_revision', 'R0')} ({report_data.get('status', 'RELEASED')})"),
            ("Date of Issue:", str(report_data.get("issue_date", datetime.today().strftime('%Y-%m-%d'))), "Overall Result:", str(report_data.get("overall_evaluation", "PASS"))),
            ("Standard:", "OIML R 76-1:2006 (E)", "Rule Engine:", "R76-ENGINE-v1.0.0 (Locked)")
        ]
        for row_idx, row_content in enumerate(meta_rows):
            for col_idx, text in enumerate(row_content):
                cell = meta_table.cell(row_idx, col_idx)
                cell.text = text
                if col_idx in [0, 2]:
                    set_cell_background(cell, "F1F5F9")
                    cell.paragraphs[0].runs[0].font.bold = True
                cell.paragraphs[0].runs[0].font.size = Pt(8.5)

        doc.add_paragraph() # Spacer

        # Section 1: Instrument & Manufacturer
        h1 = doc.add_heading("1. INSTRUMENT & MANUFACTURER IDENTIFICATION", level=2)
        h1.paragraph_format.space_before = Pt(8)
        h1.paragraph_format.space_after = Pt(4)

        inst = report_data.get("instrument", {})
        inst_table = doc.add_table(rows=5, cols=4)
        inst_table.alignment = WD_TABLE_ALIGNMENT.CENTER
        inst_rows = [
            ("Manufacturer:", str(report_data.get("manufacturer_name", "Aether Weighing Systems")), "Accuracy Class:", str(inst.get("accuracy_class", "CLASS_III"))),
            ("Model / Type:", str(inst.get("model", "AWS-500")), "Max Capacity (Max):", f"{inst.get('max_capacity', 500)} {inst.get('unit', 'kg')}"),
            ("Serial Number:", str(inst.get("serial_number", "AWS500-DEMO-001")), "Min Capacity (Min):", f"{inst.get('min_capacity', 2)} {inst.get('unit', 'kg')}"),
            ("Digital Passport ID:", str(inst.get("instrument_id", "NAWI-2026-0001")), "Scale Interval (e):", f"{inst.get('verification_scale_interval', 0.1)} {inst.get('unit', 'kg')}"),
            ("Firmware / PCB:", f"FW: {inst.get('firmware_version', 'v2.4.1')} / PCB: {inst.get('pcb_version', 'REV-C')}", "Load Cell Batch:", str(inst.get("load_cell_batch", "LC-BATCH-17")))
        ]
        for row_idx, row_content in enumerate(inst_rows):
            for col_idx, text in enumerate(row_content):
                cell = inst_table.cell(row_idx, col_idx)
                cell.text = text
                if col_idx in [0, 2]:
                    set_cell_background(cell, "F8FAFC")
                    cell.paragraphs[0].runs[0].font.bold = True
                cell.paragraphs[0].runs[0].font.size = Pt(8.5)

        # Section 2: Environmental Conditions
        h2 = doc.add_heading("2. ENVIRONMENTAL TEST CONDITIONS", level=2)
        h2.paragraph_format.space_before = Pt(8)
        h2.paragraph_format.space_after = Pt(4)

        env_table = doc.add_table(rows=2, cols=4)
        env_table.alignment = WD_TABLE_ALIGNMENT.CENTER
        env_rows = [
            ("Ambient Temperature:", f"{report_data.get('temperature', 21.5)} °C", "Relative Humidity:", f"{report_data.get('humidity', 52.0)} %"),
            ("Atmospheric Pressure:", f"{report_data.get('pressure', 1013.25)} hPa", "Location / Standard:", f"{report_data.get('test_location', 'Bench A-1')} (Cert: STD-2026)")
        ]
        for row_idx, row_content in enumerate(env_rows):
            for col_idx, text in enumerate(row_content):
                cell = env_table.cell(row_idx, col_idx)
                cell.text = text
                if col_idx in [0, 2]:
                    set_cell_background(cell, "F8FAFC")
                    cell.paragraphs[0].runs[0].font.bold = True
                cell.paragraphs[0].runs[0].font.size = Pt(8.5)

        # Section 3: Metrological Calculations
        h3 = doc.add_heading("3. METROLOGICAL TEST OBSERVATIONS & RESULTS", level=2)
        h3.paragraph_format.space_before = Pt(8)
        h3.paragraph_format.space_after = Pt(4)

        calculations = report_data.get("calculations", [])
        calc_table = doc.add_table(rows=len(calculations) + 1, cols=8)
        calc_table.alignment = WD_TABLE_ALIGNMENT.CENTER

        headers = ["#", "Test Type", "Load L", "Ind I", "ΔL", "P", "Ec", "MPE", "Result"]
        # Header row
        hdr_cells = calc_table.rows[0].cells
        hdr_titles = ["#", "Test Type", "Load (kg)", "Indication (kg)", "ΔL", "P (kg)", "Ec (kg)", "Result"]
        for idx, title in enumerate(hdr_titles):
            hdr_cells[idx].text = title
            set_cell_background(hdr_cells[idx], "1E293B")
            hdr_cells[idx].paragraphs[0].runs[0].font.bold = True
            hdr_cells[idx].paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
            hdr_cells[idx].paragraphs[0].runs[0].font.size = Pt(8)

        for row_idx, calc in enumerate(calculations):
            cells = calc_table.rows[row_idx + 1].cells
            cells[0].text = str(row_idx + 1)
            cells[1].text = str(calc.get("test_type", "WEIGHING"))
            cells[2].text = f"{calc.get('applied_load', 0):.3f}"
            cells[3].text = f"{calc.get('raw_indication', 0):.3f}"
            cells[4].text = f"{calc.get('delta_l', 0):.3f}"
            cells[5].text = f"{calc.get('calculated_indication', 0):.3f}"
            cells[6].text = f"{calc.get('corrected_error', 0):+.3f}"
            cells[7].text = str(calc.get("compliance_result", "PASS"))

            for c in cells:
                c.paragraphs[0].runs[0].font.size = Pt(8)

        # Section 4: Review & Signatures
        h4 = doc.add_heading("4. REVIEW, APPROVAL & DIGITAL SIGNATURES", level=2)
        h4.paragraph_format.space_before = Pt(8)
        h4.paragraph_format.space_after = Pt(4)

        sig_table = doc.add_table(rows=2, cols=4)
        sig_table.alignment = WD_TABLE_ALIGNMENT.CENTER
        sig_rows = [
            ("Technical Reviewer:", str(report_data.get("technical_reviewer", "Dr. Rajesh Sharma, Lead Metrologist")), "Authorized Signatory:", str(report_data.get("authorized_signatory", "K. V. Ramanathan, Director"))),
            ("Reviewed Date:", str(report_data.get("reviewed_at", datetime.today().strftime('%Y-%m-%d'))), "Approved Date:", str(report_data.get("approved_at", datetime.today().strftime('%Y-%m-%d'))))
        ]
        for row_idx, row_content in enumerate(sig_rows):
            for col_idx, text in enumerate(row_content):
                cell = sig_table.cell(row_idx, col_idx)
                cell.text = text
                if col_idx in [0, 2]:
                    set_cell_background(cell, "F8FAFC")
                    cell.paragraphs[0].runs[0].font.bold = True
                cell.paragraphs[0].runs[0].font.size = Pt(8.5)

        doc.save(output_path)
        return output_path
