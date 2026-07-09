from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Invoice, InvoiceStatus
from app.repositories.client_repository import ClientRepository
from app.repositories.invoice_repository import InvoiceRepository
from app.schemas.invoice import DashboardStats, InvoiceCreate, InvoiceSummary, InvoiceUpdate


class InvoiceService:
    def __init__(self, db: Session):
        self.invoices = InvoiceRepository(db)
        self.clients = ClientRepository(db)

    def _ensure_client(self, client_id: int, user_id: int) -> None:
        if self.clients.get_for_user(client_id, user_id) is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client not found")

    def list(self, user_id: int, status_filter: InvoiceStatus | None = None) -> list[Invoice]:
        return self.invoices.list_for_user(user_id, status_filter)

    def get(self, invoice_id: int, user_id: int) -> Invoice:
        invoice = self.invoices.get_for_user(invoice_id, user_id)
        if invoice is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invoice not found")
        return invoice

    def create(self, user_id: int, payload: InvoiceCreate) -> Invoice:
        self._ensure_client(payload.client_id, user_id)
        data = payload.model_dump(exclude={"items"})
        if not data.get("invoice_number"):
            data["invoice_number"] = self.invoices.next_invoice_number(user_id)
        items = [item.model_dump() for item in payload.items]
        return self.invoices.create(user_id, data, items)

    def update(self, invoice_id: int, user_id: int, payload: InvoiceUpdate) -> Invoice:
        invoice = self.get(invoice_id, user_id)
        data = payload.model_dump(exclude_unset=True, exclude={"items"})
        if "client_id" in data:
            self._ensure_client(data["client_id"], user_id)
        items = None
        if payload.items is not None:
            items = [item.model_dump() for item in payload.items]
        return self.invoices.update(invoice, data, items)

    def delete(self, invoice_id: int, user_id: int) -> None:
        invoice = self.get(invoice_id, user_id)
        self.invoices.delete(invoice)

    def dashboard(self, user_id: int) -> DashboardStats:
        invoices = self.invoices.list_for_user(user_id)
        paid = sum(
            (inv.total for inv in invoices if inv.status == InvoiceStatus.paid), Decimal("0")
        )
        outstanding = sum(
            (
                inv.total
                for inv in invoices
                if inv.status in (InvoiceStatus.sent, InvoiceStatus.overdue)
            ),
            Decimal("0"),
        )
        recent = [
            InvoiceSummary(
                id=inv.id,
                invoice_number=inv.invoice_number,
                status=inv.status,
                issue_date=inv.issue_date,
                due_date=inv.due_date,
                currency=inv.currency,
                total=inv.total,
                client_name=inv.client.name,
            )
            for inv in invoices[:5]
        ]
        return DashboardStats(
            total_invoices=len(invoices),
            total_clients=len(self.clients.list_for_user(user_id)),
            paid_amount=paid,
            outstanding_amount=outstanding,
            recent_invoices=recent,
        )
