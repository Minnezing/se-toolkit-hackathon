"""Models for users."""

from datetime import datetime, timezone

from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    """A registered user."""

    __tablename__ = "user"

    id: int | None = Field(default=None, primary_key=True)
    email: str
    password_hash: str
    display_name: str
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )


class UserRegister(SQLModel):
    """Schema for user registration."""

    email: str
    password: str
    display_name: str


class UserLogin(SQLModel):
    """Schema for user login."""

    email: str
    password: str


class UserResponse(SQLModel):
    """Schema for user response (no password)."""

    id: int
    email: str
    display_name: str
    created_at: datetime


class AuthResponse(SQLModel):
    """Schema for authentication response."""

    access_token: str
    token_type: str = "bearer"
    user: UserResponse
