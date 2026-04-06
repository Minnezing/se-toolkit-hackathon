"""Models for assignments."""

from datetime import datetime, timezone

from sqlmodel import Field, SQLModel


class Assignment(SQLModel, table=True):
    """A row in the assignment table."""

    __tablename__ = "assignment"

    id: int | None = Field(default=None, primary_key=True)
    item_id: int = Field(foreign_key="item.id")
    learner_id: int = Field(foreign_key="learner.id")
    title: str
    due_date: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )
    max_score: float = 100.0
    status: str = "pending"
    score: float | None = None
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc).replace(tzinfo=None)
    )


class AssignmentCreate(SQLModel):
    """Schema for creating an assignment."""

    item_id: int
    learner_id: int
    title: str
    due_date: datetime
    max_score: float = 100.0


class AssignmentUpdate(SQLModel):
    """Schema for updating an assignment."""

    status: str | None = None
    score: float | None = None


class AssignmentResponse(SQLModel):
    """Response schema for an assignment with item title."""

    id: int
    item_id: int
    learner_id: int
    title: str
    due_date: datetime
    max_score: float
    status: str
    score: float | None
    created_at: datetime
