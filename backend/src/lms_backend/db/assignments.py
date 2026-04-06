"""Database operations for assignments."""

import logging
from datetime import datetime

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.models.assignment import Assignment

logger = logging.getLogger(__name__)


async def read_assignments(
    session: AsyncSession,
    learner_id: int | None = None,
    status: str | None = None,
) -> list[Assignment]:
    """Read assignments from the database with optional filters."""
    try:
        query = select(Assignment)
        if learner_id is not None:
            query = query.where(Assignment.learner_id == learner_id)
        if status is not None:
            query = query.where(Assignment.status == status)

        logger.info(
            "db_query",
            extra={"event": "db_query", "table": "assignment", "operation": "select"},
        )
        result = await session.exec(query)
        return list(result.all())
    except Exception as exc:
        logger.error(
            "db_query",
            extra={
                "event": "db_query",
                "table": "assignment",
                "operation": "select",
                "error": str(exc),
            },
        )
        raise


async def read_assignment(session: AsyncSession, assignment_id: int) -> Assignment | None:
    """Read a single assignment by id."""
    return await session.get(Assignment, assignment_id)


async def read_upcoming_assignments(
    session: AsyncSession, learner_id: int | None = None
) -> list[Assignment]:
    """Read upcoming assignments sorted by due date (most urgent first)."""
    try:
        now = datetime.now()
        query = (
            select(Assignment)
            .where(Assignment.due_date >= now)
            .order_by(Assignment.due_date)
        )
        if learner_id is not None:
            query = query.where(Assignment.learner_id == learner_id)

        logger.info(
            "db_query",
            extra={
                "event": "db_query",
                "table": "assignment",
                "operation": "select_upcoming",
            },
        )
        result = await session.exec(query)
        return list(result.all())
    except Exception as exc:
        logger.error(
            "db_query",
            extra={
                "event": "db_query",
                "table": "assignment",
                "operation": "select_upcoming",
                "error": str(exc),
            },
        )
        raise


async def create_assignment(
    session: AsyncSession,
    item_id: int,
    learner_id: int,
    title: str,
    due_date: datetime,
    max_score: float = 100.0,
) -> Assignment:
    """Create a new assignment in the database."""
    assignment = Assignment(
        item_id=item_id,
        learner_id=learner_id,
        title=title,
        due_date=due_date,
        max_score=max_score,
    )
    session.add(assignment)
    await session.commit()
    await session.refresh(assignment)
    return assignment


async def update_assignment(
    session: AsyncSession,
    assignment_id: int,
    status: str | None = None,
    score: float | None = None,
) -> Assignment | None:
    """Update an existing assignment in the database."""
    assignment = await session.get(Assignment, assignment_id)
    if assignment is None:
        return None
    if status is not None:
        assignment.status = status
    if score is not None:
        assignment.score = score
    session.add(assignment)
    await session.commit()
    await session.refresh(assignment)
    return assignment
