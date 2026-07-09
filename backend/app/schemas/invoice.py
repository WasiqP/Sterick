from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field

from app.models.invoice import InvoiceStatus
from app.schemas.client import ClientOut


class InvoiceItemIn(BaseModel):
    description: str = Field(min_length=1, max_length=255)
    quantity: Decimal = Field(gt=0, default=Decimal("1"))
    unit_price: Decimal = Field(ge=0, default=Decimal("0"))


class InvoiceItemOut(InvoiceItemIn):
    id: int
    line_total: Decimal

    model_config = {"from_attributes": True}


class InvoiceCreate(BaseModel):
    client_id: int
    invoice_number: str | None = Field(default=None, max_length=40)
    status: InvoiceStatus = InvoiceStatus.draft
    issue_date: date
    due_date: date | None = None
    currency: str = Field(default="USD", max_length=8)
    tax_rate: Decimal = Field(default=Decimal("0"), ge=0, le=100)
    discount: Decimal = Field(default=Decimal("0"), ge=0)
    notes: str | None = None
    items: list[InvoiceItemIn] = Field(min_length=1)


class InvoiceUpdate(BaseModel):
    client_id: int | None = None
    invoice_number: str | None = Field(default=None, max_length=40)
    status: InvoiceStatus | None = None
    issue_date: date | None = None
    due_date: date | None = None
    currency: str | None = Field(default=None, max_length=8)
    tax_rate: Decimal | None = Field(default=None, ge=0, le=100)
    discount: Decimal | None = Field(default=None, ge=0)
    notes: str | None = None
    items: list[InvoiceItemIn] | None = None


class InvoiceOut(BaseModel):
    id: int
    invoice_number: str
    status: InvoiceStatus
    issue_date: date
    due_date: date | None
    currency: str
    tax_rate: Decimal
    discount: Decimal
    notes: str | None
    created_at: datetime
    client: ClientOut
    items: list[InvoiceItemOut]
    subtotal: Decimal
    tax_amount: Decimal
    total: Decimal

    model_config = {"from_attributes": True}


class InvoiceSummary(BaseModel):
    id: int
    invoice_number: str
    status: InvoiceStatus
    issue_date: date
    due_date: date | None
    currency: str
    total: Decimal
    client_name: str


class DashboardStats(BaseModel):
    total_invoices: int
    total_clients: int
    paid_amount: Decimal
    outstanding_amount: Decimal
    recent_invoices: list[InvoiceSummary]
