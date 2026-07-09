from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import UserSession


class SessionRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self, *, user_id: int, refresh_token_hash: str, device_name: str | None, expires_at: datetime
    ) -> UserSession:
        session = UserSession(
            user_id=user_id,
            refresh_token_hash=refresh_token_hash,
            device_name=device_name,
            expires_at=expires_at,
        )
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        return session

    def get_active_by_hash(self, refresh_token_hash: str) -> UserSession | None:
        session = self.db.scalar(
            select(UserSession).where(UserSession.refresh_token_hash == refresh_token_hash)
        )
        if session is None or session.revoked_at is not None:
            return None
        if session.expires_at < datetime.now(timezone.utc).replace(tzinfo=None):
            return None
        return session

    def rotate(self, session: UserSession, *, new_hash: str, expires_at: datetime) -> UserSession:
        session.refresh_token_hash = new_hash
        session.expires_at = expires_at
        self.db.commit()
        self.db.refresh(session)
        return session

    def revoke(self, session: UserSession) -> None:
        session.revoked_at = datetime.now(timezone.utc).replace(tzinfo=None)
        self.db.commit()
