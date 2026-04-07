"""Models for assignments."""

from datetime import datetime, timezone

from sqlmodel import Field, SQLModel


class Assignment(SQLModel, table=True):
    """A row in the assignment table."""

    __tablename__ = "assignment"

    id: int | None = Field(default=None, primary_key=True)
    course_id: int = Field(foreign_key="course.id")
    title: str
    description: str = ""
    due_date: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )
    max_score: float = 100.0
    status: str = "pending"
    priority: int = 0
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )


class AssignmentCreate(SQLModel):
    """Schema for creating an assignment."""

    course_id: int
    title: str
    description: str = ""
    due_date: datetime
    max_score: float = 100.0
    priority: int = 0
    status: str = "pending"


class AssignmentUpdate(SQLModel):
    """Schema for updating an assignment."""

    title: str | None = None
    description: str | None = None
    due_date: datetime | None = None
    max_score: float | None = None
    status: str | None = None
    priority: int | None = None


class AssignmentResponse(SQLModel):
    """Response schema with course name included."""

    id: int
    course_id: int
    course_name: str | None = None
    title: str
    description: str
    due_date: datetime
    max_score: float
    status: str
    priority: int
    created_at: datetime
    updated_at: datetime
