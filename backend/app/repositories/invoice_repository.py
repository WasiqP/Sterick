from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models import Invoice, InvoiceItem, InvoiceStatus


class InvoiceRepository:
    def __init__(self, db: Session):
        self.db = db

    def _base_query(self, user_id: int):
        return (
            select(Invoice)
            .where(Invoice.user_id == user_id)
            .options(selectinload(Invoice.items), selectinload(Invoice.client))
        )

    def list_for_user(self, user_id: int, status: InvoiceStatus | None = None) -> list[Invoice]:
        query = self._base_query(user_id).order_by(Invoice.created_at.desc())
        if status is not None:
            query = query.where(Invoice.status == status)
        return list(self.db.scalars(query))

    def get_for_user(self, invoice_id: int, user_id: int) -> Invoice | None:
        return self.db.scalar(self._base_query(user_id).where(Invoice.id == invoice_id))

    def count_for_user(self, user_id: int) -> int:
        return self.db.scalar(
            select(func.count()).select_from(Invoice).where(Invoice.user_id == user_id)
        ) or 0

    def next_invoice_number(self, user_id: int) -> str:
        count = self.count_for_user(user_id)
        return f"INV-{count + 1:04d}"

    def create(self, user_id: int, data: dict, items: list[dict]) -> Invoice:
        invoice = Invoice(user_id=user_id, **data)
        invoice.items = [InvoiceItem(**item) for item in items]
        self.db.add(invoice)
        self.db.commit()
        return self.get_for_user(invoice.id, user_id)

    def update(self, invoice: Invoice, data: dict, items: list[dict] | None) -> Invoice:
        for key, value in data.items():
            setattr(invoice, key, value)
        if items is not None:
            invoice.items = [InvoiceItem(**item) for item in items]
        self.db.commit()
        return self.get_for_user(invoice.id, invoice.user_id)

    def delete(self, invoice: Invoice) -> None:
        self.db.delete(invoice)
        self.db.commit()
