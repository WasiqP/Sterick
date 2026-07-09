from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen.canvas import Canvas

from app.models import Invoice, User

YELLOW = colors.HexColor("#FFD60A")
BLACK = colors.HexColor("#111111")
GREY = colors.HexColor("#555555")


def _money(amount, currency: str) -> str:
    return f"{currency} {amount:,.2f}"


def generate_invoice_pdf(invoice: Invoice, user: User) -> bytes:
    buffer = BytesIO()
    page_width, page_height = A4
    pdf = Canvas(buffer, pagesize=A4)

    # Header band
    pdf.setFillColor(YELLOW)
    pdf.rect(0, page_height - 40 * mm, page_width, 40 * mm, fill=1, stroke=0)

    pdf.setFillColor(BLACK)
    pdf.setFont("Helvetica-Bold", 26)
    pdf.drawString(20 * mm, page_height - 22 * mm, user.business_name or user.full_name)
    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawRightString(page_width - 20 * mm, page_height - 22 * mm, "INVOICE")
    pdf.setFont("Helvetica", 11)
    pdf.drawRightString(page_width - 20 * mm, page_height - 30 * mm, invoice.invoice_number)

    y = page_height - 55 * mm

    # Bill-to and dates
    pdf.setFont("Helvetica-Bold", 11)
    pdf.drawString(20 * mm, y, "BILL TO")
    pdf.setFont("Helvetica", 11)
    pdf.drawString(20 * mm, y - 6 * mm, invoice.client.name)
    line = y - 12 * mm
    for value in (invoice.client.email, invoice.client.phone, invoice.client.address):
        if value:
            pdf.drawString(20 * mm, line, value)
            line -= 6 * mm

    pdf.setFont("Helvetica-Bold", 11)
    pdf.drawRightString(page_width - 60 * mm, y, "Issue date:")
    pdf.drawRightString(page_width - 60 * mm, y - 6 * mm, "Due date:")
    pdf.drawRightString(page_width - 60 * mm, y - 12 * mm, "Status:")
    pdf.setFont("Helvetica", 11)
    pdf.drawRightString(page_width - 20 * mm, y, invoice.issue_date.isoformat())
    pdf.drawRightString(
        page_width - 20 * mm, y - 6 * mm, invoice.due_date.isoformat() if invoice.due_date else "-"
    )
    pdf.drawRightString(page_width - 20 * mm, y - 12 * mm, invoice.status.value.upper())

    # Items table header
    y = line - 14 * mm
    pdf.setFillColor(BLACK)
    pdf.rect(20 * mm, y - 3 * mm, page_width - 40 * mm, 9 * mm, fill=1, stroke=0)
    pdf.setFillColor(YELLOW)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(23 * mm, y, "DESCRIPTION")
    pdf.drawRightString(page_width - 80 * mm, y, "QTY")
    pdf.drawRightString(page_width - 50 * mm, y, "PRICE")
    pdf.drawRightString(page_width - 23 * mm, y, "AMOUNT")

    # Items
    pdf.setFillColor(BLACK)
    pdf.setFont("Helvetica", 10)
    y -= 10 * mm
    for item in invoice.items:
        pdf.drawString(23 * mm, y, item.description[:60])
        pdf.drawRightString(page_width - 80 * mm, y, f"{item.quantity:g}")
        pdf.drawRightString(page_width - 50 * mm, y, _money(item.unit_price, invoice.currency))
        pdf.drawRightString(page_width - 23 * mm, y, _money(item.line_total, invoice.currency))
        pdf.setStrokeColor(colors.HexColor("#DDDDDD"))
        pdf.line(20 * mm, y - 3 * mm, page_width - 20 * mm, y - 3 * mm)
        y -= 8 * mm
        if y < 60 * mm:
            pdf.showPage()
            y = page_height - 30 * mm
            pdf.setFillColor(BLACK)
            pdf.setFont("Helvetica", 10)

    # Totals
    y -= 6 * mm
    pdf.setFont("Helvetica", 11)
    pdf.setFillColor(GREY)
    pdf.drawRightString(page_width - 60 * mm, y, "Subtotal")
    pdf.setFillColor(BLACK)
    pdf.drawRightString(page_width - 23 * mm, y, _money(invoice.subtotal, invoice.currency))
    y -= 7 * mm
    if invoice.discount:
        pdf.setFillColor(GREY)
        pdf.drawRightString(page_width - 60 * mm, y, "Discount")
        pdf.setFillColor(BLACK)
        pdf.drawRightString(page_width - 23 * mm, y, f"- {_money(invoice.discount, invoice.currency)}")
        y -= 7 * mm
    if invoice.tax_rate:
        pdf.setFillColor(GREY)
        pdf.drawRightString(page_width - 60 * mm, y, f"Tax ({invoice.tax_rate:g}%)")
        pdf.setFillColor(BLACK)
        pdf.drawRightString(page_width - 23 * mm, y, _money(invoice.tax_amount, invoice.currency))
        y -= 7 * mm

    pdf.setFillColor(YELLOW)
    pdf.rect(page_width - 95 * mm, y - 4 * mm, 75 * mm, 10 * mm, fill=1, stroke=0)
    pdf.setFillColor(BLACK)
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawRightString(page_width - 60 * mm, y - 1 * mm, "TOTAL")
    pdf.drawRightString(page_width - 23 * mm, y - 1 * mm, _money(invoice.total, invoice.currency))

    # Notes
    if invoice.notes:
        y -= 20 * mm
        pdf.setFont("Helvetica-Bold", 10)
        pdf.drawString(20 * mm, y, "NOTES")
        pdf.setFont("Helvetica", 10)
        pdf.setFillColor(GREY)
        text = pdf.beginText(20 * mm, y - 6 * mm)
        for note_line in invoice.notes.splitlines():
            text.textLine(note_line)
        pdf.drawText(text)

    # Footer
    pdf.setFillColor(GREY)
    pdf.setFont("Helvetica", 8)
    pdf.drawCentredString(page_width / 2, 12 * mm, "Generated with Sterick")

    pdf.showPage()
    pdf.save()
    return buffer.getvalue()
