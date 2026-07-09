from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models import InvoiceStatus, User
from app.repositories.user_repository import UserRepository
from app.schemas.invoice import DashboardStats, InvoiceCreate, InvoiceOut, InvoiceUpdate
from app.services.invoice_service import InvoiceService
from app.services.pdf_service import generate_invoice_pdf

router = APIRouter(prefix="/invoices", tags=["invoices"])


@router.get("/dashboard", response_model=DashboardStats)
def dashboard(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return InvoiceService(db).dashboard(current_user.id)


@router.get("", response_model=list[InvoiceOut])
def list_invoices(
    status: InvoiceStatus | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return InvoiceService(db).list(current_user.id, status)


@router.post("", response_model=InvoiceOut, status_code=201)
def create_invoice(
    payload: InvoiceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return InvoiceService(db).create(current_user.id, payload)


@router.get("/{invoice_id}", response_model=InvoiceOut)
def get_invoice(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return InvoiceService(db).get(invoice_id, current_user.id)


@router.patch("/{invoice_id}", response_model=InvoiceOut)
def update_invoice(
    invoice_id: int,
    payload: InvoiceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return InvoiceService(db).update(invoice_id, current_user.id, payload)


@router.delete("/{invoice_id}", status_code=204)
def delete_invoice(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    InvoiceService(db).delete(invoice_id, current_user.id)


@router.get("/{invoice_id}/pdf")
def download_invoice_pdf(
    invoice_id: int,
    token: str | None = None,
    db: Session = Depends(get_db),
):
    # PDFs are opened in the device browser, which cannot send an
    # Authorization header, so this endpoint accepts the access token
    # as a query parameter instead.
    user_id = decode_access_token(token) if token else None
    if user_id is None:
        raise HTTPException(status_code=401, detail="Invalid or missing token")
    current_user = UserRepository(db).get_by_id(user_id)
    if current_user is None:
        raise HTTPException(status_code=401, detail="User not found")
    invoice = InvoiceService(db).get(invoice_id, current_user.id)
    pdf_bytes = generate_invoice_pdf(invoice, current_user)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{invoice.invoice_number}.pdf"'
        },
    )
