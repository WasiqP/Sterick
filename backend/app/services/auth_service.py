from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    generate_refresh_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from app.models import User
from app.repositories.session_repository import SessionRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import AuthResponse, LoginRequest, RegisterRequest, TokenPair, UserOut


class AuthService:
    def __init__(self, db: Session):
        self.users = UserRepository(db)
        self.sessions = SessionRepository(db)

    def _refresh_expiry(self) -> datetime:
        return (
            datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        ).replace(tzinfo=None)

    def _issue_tokens(self, user: User, device_name: str | None) -> TokenPair:
        refresh_token = generate_refresh_token()
        self.sessions.create(
            user_id=user.id,
            refresh_token_hash=hash_refresh_token(refresh_token),
            device_name=device_name,
            expires_at=self._refresh_expiry(),
        )
        return TokenPair(
            access_token=create_access_token(user.id),
            refresh_token=refresh_token,
        )

    def register(self, payload: RegisterRequest) -> AuthResponse:
        if self.users.get_by_email(payload.email) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists",
            )
        user = self.users.create(
            email=payload.email,
            full_name=payload.full_name,
            business_name=payload.business_name,
            hashed_password=hash_password(payload.password),
        )
        return AuthResponse(user=UserOut.model_validate(user), tokens=self._issue_tokens(user, None))

    def login(self, payload: LoginRequest) -> AuthResponse:
        user = self.users.get_by_email(payload.email)
        if user is None or not verify_password(payload.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )
        return AuthResponse(
            user=UserOut.model_validate(user),
            tokens=self._issue_tokens(user, payload.device_name),
        )

    def refresh(self, refresh_token: str) -> TokenPair:
        session = self.sessions.get_active_by_hash(hash_refresh_token(refresh_token))
        if session is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session expired, please log in again",
            )
        new_refresh = generate_refresh_token()
        self.sessions.rotate(
            session,
            new_hash=hash_refresh_token(new_refresh),
            expires_at=self._refresh_expiry(),
        )
        return TokenPair(
            access_token=create_access_token(session.user_id),
            refresh_token=new_refresh,
        )

    def logout(self, refresh_token: str) -> None:
        session = self.sessions.get_active_by_hash(hash_refresh_token(refresh_token))
        if session is not None:
            self.sessions.revoke(session)
