import os
import uuid
from pathlib import Path
from django.conf import settings
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    Image as RLImage,
    HRFlowable,
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from .utils import get_reports_media_dir, resolve_file_path

def generate_pdf_report(patient, prediction, probabilities_dict=None, doctor_name="Dr. Dental Specialist"):
    """
    Generates a professional A4 clinical PDF report using ReportLab.
    Includes patient details, prediction results, confidence score,
    disease probability breakdown, original Dental X-ray image, and Grad-CAM heatmap.
    Returns relative path stored in FileField (e.g. 'reports/report_abc123.pdf').
    """
    reports_dir = get_reports_media_dir()
    unique_filename = f"report_{uuid.uuid4().hex[:12]}.pdf"
    pdf_filepath = reports_dir / unique_filename

    doc = SimpleDocTemplate(
        str(pdf_filepath),
        pagesize=A4,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    story = []
    styles = getSampleStyleSheet()

    # Custom Color Palette
    PRIMARY_COLOR = colors.HexColor("#0D6EFD")
    DARK_COLOR = colors.HexColor("#212529")
    LIGHT_BG = colors.HexColor("#F8F9FA")
    ACCENT_COLOR = colors.HexColor("#198754")
    BORDER_COLOR = colors.HexColor("#DEE2E6")

    # Custom Paragraph Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=20,
        leading=24,
        textColor=PRIMARY_COLOR,
        alignment=0,
        fontName='Helvetica-Bold'
    )
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#6C757D"),
        alignment=0
    )
    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=12,
        leading=16,
        textColor=PRIMARY_COLOR,
        fontName='Helvetica-Bold',
        spaceBefore=10,
        spaceAfter=6
    )
    normal_bold = ParagraphStyle(
        'NormalBold',
        parent=styles['Normal'],
        fontSize=9,
        leading=12,
        fontName='Helvetica-Bold',
        textColor=DARK_COLOR
    )
    normal_text = ParagraphStyle(
        'NormalText',
        parent=styles['Normal'],
        fontSize=9,
        leading=12,
        textColor=DARK_COLOR
    )

    # 1. Header Section
    header_data = [
        [
            Paragraph("<b>Dental Disease Detection System</b>", title_style),
            Paragraph("<b>CLINICAL DIAGNOSTIC REPORT</b>", ParagraphStyle('RightSub', parent=subtitle_style, alignment=2, fontName='Helvetica-Bold', fontSize=12, textColor=PRIMARY_COLOR))
        ],
        [
            Paragraph("AI-Assisted Dental OPG X-Ray Analysis & Explainable AI (Grad-CAM)", subtitle_style),
            Paragraph(f"Date: {prediction.prediction_date.strftime('%Y-%m-%d %H:%M') if hasattr(prediction, 'prediction_date') and prediction.prediction_date else 'N/A'}", ParagraphStyle('RightDate', parent=subtitle_style, alignment=2))
        ]
    ]
    header_table = Table(header_data, colWidths=[3.8 * inch, 3.4 * inch])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('TOPPADDING', (0,0), (-1,-1), 2),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 6))
    story.append(HRFlowable(width="100%", thickness=1.5, color=PRIMARY_COLOR, spaceBefore=2, spaceAfter=8))

    # 2. Patient & Report Details Table
    patient_info_data = [
        [
            Paragraph("<b>Patient ID:</b>", normal_bold),
            Paragraph(str(getattr(patient, 'patient_id', patient.id)), normal_text),
            Paragraph("<b>Report ID:</b>", normal_bold),
            Paragraph(f"REP-{getattr(prediction, 'id', '0000')}", normal_text)
        ],
        [
            Paragraph("<b>Full Name:</b>", normal_bold),
            Paragraph(str(getattr(patient, 'full_name', 'N/A')), normal_text),
            Paragraph("<b>Age / Gender:</b>", normal_bold),
            Paragraph(f"{getattr(patient, 'age', 'N/A')} yrs / {getattr(patient, 'gender', 'N/A')}", normal_text)
        ],
        [
            Paragraph("<b>Phone:</b>", normal_bold),
            Paragraph(str(getattr(patient, 'phone_number', 'N/A')), normal_text),
            Paragraph("<b>Attending Doctor:</b>", normal_bold),
            Paragraph(str(doctor_name), normal_text)
        ]
    ]
    info_table = Table(patient_info_data, colWidths=[1.2 * inch, 2.4 * inch, 1.3 * inch, 2.3 * inch])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), LIGHT_BG),
        ('BOX', (0,0), (-1,-1), 1, BORDER_COLOR),
        ('INNERGRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 10))

    # 3. AI Prediction Summary Box
    story.append(Paragraph("AI Diagnostic Summary", section_heading))
    
    pred_disease = getattr(prediction, 'predicted_disease', 'N/A')
    confidence = getattr(prediction, 'confidence', 0.0)

    diag_data = [
        [
            Paragraph("<b>Predicted Disease:</b>", normal_bold),
            Paragraph(f"<font color='#0D6EFD' size='11'><b>{pred_disease}</b></font>", normal_text),
            Paragraph("<b>Confidence Score:</b>", normal_bold),
            Paragraph(f"<font color='#198754' size='11'><b>{confidence:.2f}%</b></font>", normal_text)
        ]
    ]
    diag_table = Table(diag_data, colWidths=[1.5 * inch, 2.2 * inch, 1.5 * inch, 2.0 * inch])
    diag_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#E7F1FF")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#0D6EFD")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(diag_table)
    story.append(Spacer(1, 10))

    # 4. Side-by-Side Images (Original X-Ray & Grad-CAM Heatmap)
    story.append(Paragraph("Radiological Images & Grad-CAM Explainability", section_heading))

    orig_path = resolve_file_path(getattr(prediction, 'uploaded_image', None))
    heat_path = resolve_file_path(getattr(prediction, 'heatmap_image', None))

    img_size = 2.4 * inch

    orig_rl_img = Paragraph("<i>Original Image Not Found</i>", normal_text)
    if orig_path and os.path.exists(orig_path):
        try:
            orig_rl_img = RLImage(orig_path, width=img_size, height=img_size)
        except Exception:
            pass

    heat_rl_img = Paragraph("<i>Heatmap Image Not Found</i>", normal_text)
    if heat_path and os.path.exists(heat_path):
        try:
            heat_rl_img = RLImage(heat_path, width=img_size, height=img_size)
        except Exception:
            pass

    images_data = [
        [
            Paragraph("<b>Original Dental OPG X-Ray</b>", ParagraphStyle('ImgCap1', parent=normal_bold, alignment=1)),
            Paragraph("<b>Grad-CAM Explainable Heatmap (XAI)</b>", ParagraphStyle('ImgCap2', parent=normal_bold, alignment=1))
        ],
        [orig_rl_img, heat_rl_img]
    ]
    images_table = Table(images_data, colWidths=[3.6 * inch, 3.6 * inch])
    images_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('BACKGROUND', (0,0), (-1,-1), LIGHT_BG),
        ('BOX', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('INNERGRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
    ]))
    story.append(images_table)
    story.append(Spacer(1, 10))

    # 5. Class Probability Distribution Table
    if probabilities_dict and isinstance(probabilities_dict, dict):
        story.append(Paragraph("Disease Probability Distribution", section_heading))
        prob_rows = [
            [
                Paragraph("<b>Disease Class</b>", ParagraphStyle('TH1', parent=normal_bold, textColor=colors.white)),
                Paragraph("<b>Probability (%)</b>", ParagraphStyle('TH2', parent=normal_bold, textColor=colors.white, alignment=2))
            ]
        ]
        for disease_name, prob_val in probabilities_dict.items():
            prob_percent = float(prob_val) * 100 if float(prob_val) <= 1.0 else float(prob_val)
            prob_rows.append([
                Paragraph(str(disease_name), normal_text),
                Paragraph(f"{prob_percent:.2f}%", ParagraphStyle('TR2', parent=normal_text, alignment=2))
            ])

        prob_table = Table(prob_rows, colWidths=[4.2 * inch, 3.0 * inch])
        prob_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), PRIMARY_COLOR),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, LIGHT_BG]),
            ('GRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
            ('TOPPADDING', (0,0), (-1,-1), 4),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
            ('LEFTPADDING', (0,0), (-1,-1), 6),
            ('RIGHTPADDING', (0,0), (-1,-1), 6),
        ]))
        story.append(prob_table)
        story.append(Spacer(1, 12))

    # 6. Doctor Sign-off & Printable Footer
    sign_data = [
        [
            Paragraph("<b>Authorized Doctor Signature:</b>", normal_bold),
            Paragraph("________________________", normal_text)
        ],
        [
            Paragraph(f"Dr. Name: <b>{doctor_name}</b>", normal_text),
            Paragraph("License No: <b>DENT-88492</b>", normal_text)
        ]
    ]
    sign_table = Table(sign_data, colWidths=[3.6 * inch, 3.6 * inch])
    sign_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
    ]))
    story.append(sign_table)
    story.append(Spacer(1, 10))

    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#ADB5BD"), spaceBefore=4, spaceAfter=4))
    story.append(Paragraph(
        "<i>Disclaimer: This report is automatically generated by the Dental Disease Detection System (Hybrid ResNet18 + CBAM). It is intended for clinical assistance only and should be reviewed by a licensed dental healthcare professional.</i>",
        ParagraphStyle('FooterDisclaimer', parent=styles['Normal'], fontSize=7.5, leading=9.5, textColor=colors.HexColor("#6C757D"), alignment=1)
    ))

    # Build Document
    doc.build(story)

    return f"reports/{unique_filename}"
