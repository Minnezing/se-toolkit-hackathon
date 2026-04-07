"""Database operations for assignments."""

import logging
from datetime import datetime

from sqlmodel import select, col
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.models.assignment import Assignment
from lms_backend.models.course import Course

logger = logging.getLogger(__name__)


async def read_assignments(
    session: AsyncSession,
    user_id: int,
    course_id: int | None = None,
    status: str | None = None,
) -> list[Assignment]:
    """Read assignments for a specific user with optional filters."""
    try:
        query = (
            select(Assignment)
            .join(Course, Assignment.course_id == Course.id)
            .where(Course.user_id == user_id)
        )
        if course_id is not None:
            query = query.where(Assignment.course_id == course_id)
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
    session: AsyncSession, user_id: int, course_id: int | None = None
) -> list[Assignment]:
    """Read all non-completed assignments for a user sorted by due date."""
    try:
        query = (
            select(Assignment)
            .join(Course, Assignment.course_id == Course.id)
            .where(Course.user_id == user_id)
            .where(Assignment.status != "completed")
            .order_by(Assignment.due_date)
        )
        if course_id is not None:
            query = query.where(Assignment.course_id == course_id)

        logger.info(
            "db_query",
            extra={
                "event": "db_query",
                "table": "assignment",
                "operation": "select_all",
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
                "operation": "select_all",
                "error": str(exc),
            },
        )
        raise


async def create_assignment(
    session: AsyncSession,
    course_id: int,
    title: str,
    description: str,
    due_date: datetime,
    max_score: float = 100.0,
    priority: int = 0,
    status: str = "pending",
) -> Assignment:
    """Create a new assignment in the database."""
    assignment = Assignment(
        course_id=course_id,
        title=title,
        description=description,
        due_date=due_date,
        max_score=max_score,
        priority=priority,
        status=status,
    )
    session.add(assignment)
    await session.commit()
    await session.refresh(assignment)
    return assignment


async def update_assignment(
    session: AsyncSession,
    assignment_id: int,
    **kwargs,
) -> Assignment | None:
    """Update an existing assignment in the database."""
    assignment = await session.get(Assignment, assignment_id)
    if assignment is None:
        return None
    
    for key, value in kwargs.items():
        if value is not None and hasattr(assignment, key):
            setattr(assignment, key, value)
    
    assignment.updated_at = datetime.now()
    session.add(assignment)
    await session.commit()
    await session.refresh(assignment)
    return assignment


async def delete_assignment(session: AsyncSession, assignment_id: int) -> bool:
    """Delete an assignment from the database."""
    assignment = await session.get(Assignment, assignment_id)
    if assignment is None:
        return False
    await session.delete(assignment)
    await session.commit()
    return True
