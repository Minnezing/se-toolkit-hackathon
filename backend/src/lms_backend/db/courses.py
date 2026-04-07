"""Database operations for courses."""

import logging

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.models.course import Course

logger = logging.getLogger(__name__)


async def read_courses(session: AsyncSession, user_id: int) -> list[Course]:
    """Read all courses for a specific user."""
    try:
        logger.info(
            "db_query",
            extra={"event": "db_query", "table": "course", "operation": "select"},
        )
        result = await session.exec(
            select(Course).where(Course.user_id == user_id)
        )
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
    user_id: int,
    name: str,
    color: str = "#3b82f6",
) -> Course:
    """Create a new course in the database."""
    course = Course(user_id=user_id, name=name, color=color)
    session.add(course)
    await session.commit()
    await session.refresh(course)
    return course


async def update_course(
    session: AsyncSession,
    course_id: int,
    **kwargs,
) -> Course | None:
    """Update an existing course."""
    course = await session.get(Course, course_id)
    if course is None:
        return None
    
    for key, value in kwargs.items():
        if value is not None and hasattr(course, key):
            setattr(course, key, value)
    
    session.add(course)
    await session.commit()
    await session.refresh(course)
    return course


async def delete_course(session: AsyncSession, course_id: int) -> bool:
    """Delete a course from the database."""
    course = await session.get(Course, course_id)
    if course is None:
        return False
    await session.delete(course)
    await session.commit()
    return True
