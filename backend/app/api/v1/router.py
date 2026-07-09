from fastapi import APIRouter

from app.api.v1.endpoints import auth, clients, invoices

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(clients.router)
api_router.include_router(invoices.router)
