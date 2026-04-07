"""Database operations for courses."""

import logging

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.models.course import Course

logger = logging.getLogger(__name__)


async def read_courses(session: AsyncSession) -> list[Course]:
    """Read all courses from the database."""
    try:
        logger.info(
            "db_query",
            extra={"event": "db_query", "table": "course", "operation": "select"},
        )
        result = await session.exec(select(Course))
        return list(result.all())
    except Exception as exc:
        logger.error(
            "db_query",
            extra={
                "event": "db_query",
                "table": "course",
                "operation": "select",
                "error": str(exc),
            },
        )
        raise


async def read_course(session: AsyncSession, course_id: int) -> Course | None:
    """Read a single course by id."""
    return await session.get(Course, course_id)


async def create_course(
    session: AsyncSession,
    name: str,
    color: str = "#3b82f6",
) -> Course:
    """Create a new course in the database."""
    course = Course(name=name, color=color)
    session.add(course)
    await session.commit()
    await session.refresh(course)
    return course
