from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Client
from app.repositories.client_repository import ClientRepository
from app.schemas.client import ClientCreate, ClientUpdate


class ClientService:
    def __init__(self, db: Session):
        self.clients = ClientRepository(db)

    def list(self, user_id: int) -> list[Client]:
        return self.clients.list_for_user(user_id)

    def get(self, client_id: int, user_id: int) -> Client:
        client = self.clients.get_for_user(client_id, user_id)
        if client is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Client not found")
        return client

    def create(self, user_id: int, payload: ClientCreate) -> Client:
        return self.clients.create(user_id, payload.model_dump())

    def update(self, client_id: int, user_id: int, payload: ClientUpdate) -> Client:
        client = self.get(client_id, user_id)
        return self.clients.update(client, payload.model_dump(exclude_unset=True))

    def delete(self, client_id: int, user_id: int) -> None:
        client = self.get(client_id, user_id)
        if client.invoices:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot delete a client that has invoices",
            )
        self.clients.delete(client)
