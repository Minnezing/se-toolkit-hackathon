"""Router for course endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.auth import get_current_user
from lms_backend.database import get_session
from lms_backend.db.courses import (
    create_course,
    delete_course,
    read_course,
    read_courses,
    update_course,
)
from lms_backend.models.course import Course, CourseCreate, CourseUpdate
from lms_backend.models.user import User

router = APIRouter()


@router.get("/", response_model=list[Course])
async def get_courses(
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
):
    """Get all courses for the current user."""
    return await read_courses(session, user_id=user.id)


@router.get("/{course_id}", response_model=Course)
async def get_course(
    course_id: int,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
):
    """Get a single course by id."""
    course = await read_course(session, course_id)
    if course is None or course.user_id != user.id:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@router.post("/", response_model=Course, status_code=201)
async def create_course_endpoint(
    body: CourseCreate,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
):
    """Create a new course."""
    return await create_course(session, user_id=user.id, name=body.name, color=body.color)


@router.patch("/{course_id}", response_model=Course)
async def update_course_endpoint(
    course_id: int,
    body: CourseUpdate,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
):
    """Update a course."""
    course = await read_course(session, course_id)
    if course is None or course.user_id != user.id:
        raise HTTPException(status_code=404, detail="Course not found")
    update_data = body.model_dump(exclude_unset=True)
    updated = await update_course(session, course_id=course_id, **update_data)
    if updated is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return updated


@router.delete("/{course_id}", status_code=204)
async def delete_course_endpoint(
    course_id: int,
    session: AsyncSession = Depends(get_session),
    user: User = Depends(get_current_user),
):
    """Delete a course."""
    course = await read_course(session, course_id)
    if course is None or course.user_id != user.id:
        raise HTTPException(status_code=404, detail="Course not found")
    deleted = await delete_course(session, course_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Course not found")
    return None
