"""Models for courses."""

from datetime import datetime, timezone

from sqlmodel import Field, SQLModel


class Course(SQLModel, table=True):
    """A course that has assignments."""

    __tablename__ = "course"

    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    name: str
    color: str = "#3b82f6"
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )


class CourseCreate(SQLModel):
    """Schema for creating a course."""

    name: str
    color: str = "#3b82f6"


class CourseUpdate(SQLModel):
    """Schema for updating a course."""

    name: str | None = None
    color: str | None = None
