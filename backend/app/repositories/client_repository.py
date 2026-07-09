from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Client


class ClientRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_for_user(self, user_id: int) -> list[Client]:
        return list(
            self.db.scalars(
                select(Client).where(Client.user_id == user_id).order_by(Client.name)
            )
        )

    def get_for_user(self, client_id: int, user_id: int) -> Client | None:
        return self.db.scalar(
            select(Client).where(Client.id == client_id, Client.user_id == user_id)
        )

    def create(self, user_id: int, data: dict) -> Client:
        client = Client(user_id=user_id, **data)
        self.db.add(client)
        self.db.commit()
        self.db.refresh(client)
        return client

    def update(self, client: Client, data: dict) -> Client:
        for key, value in data.items():
            setattr(client, key, value)
        self.db.commit()
        self.db.refresh(client)
        return client

    def delete(self, client: Client) -> None:
        self.db.delete(client)
        self.db.commit()
