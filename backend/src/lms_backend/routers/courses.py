"""Router for course endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.database import get_session
from lms_backend.db.courses import create_course, read_course, read_courses
from lms_backend.models.course import Course, CourseCreate

router = APIRouter()


@router.get("/", response_model=list[Course])
async def get_courses(session: AsyncSession = Depends(get_session)):
    """Get all courses."""
    return await read_courses(session)


@router.get("/{course_id}", response_model=Course)
async def get_course(
    course_id: int,
    session: AsyncSession = Depends(get_session),
):
    """Get a single course by id."""
    course = await read_course(session, course_id)
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@router.post("/", response_model=Course, status_code=201)
async def create_course_endpoint(
    body: CourseCreate,
    session: AsyncSession = Depends(get_session),
):
    """Create a new course."""
    return await create_course(session, name=body.name, color=body.color)
