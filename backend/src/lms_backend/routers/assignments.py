"""Router for assignment endpoints."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.database import get_session
from lms_backend.db.assignments import (
    create_assignment,
    delete_assignment,
    read_assignment,
    read_assignments,
    read_upcoming_assignments,
    update_assignment,
)
from lms_backend.models.assignment import (
    Assignment,
    AssignmentCreate,
    AssignmentResponse,
    AssignmentUpdate,
)
from lms_backend.models.course import Course

router = APIRouter()


async def enrich_with_course_name(
    session: AsyncSession,
    assignments: list[Assignment],
) -> list[AssignmentResponse]:
    """Enrich assignments with course names."""
    enriched = []
    for assignment in assignments:
        course = await session.get(Course, assignment.course_id)
        enriched.append(
            AssignmentResponse(
                id=assignment.id,
                course_id=assignment.course_id,
                course_name=course.name if course else "Unknown",
                title=assignment.title,
                description=assignment.description,
                due_date=assignment.due_date,
                max_score=assignment.max_score,
                status=assignment.status,
                priority=assignment.priority,
                created_at=assignment.created_at,
                updated_at=assignment.updated_at,
            )
        )
    return enriched


@router.get("/", response_model=list[AssignmentResponse])
async def get_assignments(
    course_id: int | None = None,
    status: str | None = None,
    session: AsyncSession = Depends(get_session),
):
    """Get all assignments, optionally filtered by course_id and/or status."""
    assignments = await read_assignments(session, course_id=course_id, status=status)
    return await enrich_with_course_name(session, assignments)


@router.get("/upcoming", response_model=list[AssignmentResponse])
async def get_upcoming_assignments(
    course_id: int | None = None,
    session: AsyncSession = Depends(get_session),
):
    """Get upcoming assignments sorted by due date (most urgent first)."""
    assignments = await read_upcoming_assignments(session, course_id=course_id)
    return await enrich_with_course_name(session, assignments)


@router.get("/{assignment_id}", response_model=AssignmentResponse)
async def get_assignment(
    assignment_id: int,
    session: AsyncSession = Depends(get_session),
):
    """Get a single assignment by id."""
    assignment = await read_assignment(session, assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return (await enrich_with_course_name(session, [assignment]))[0]


@router.post("/", response_model=Assignment, status_code=201)
async def create_assignment_endpoint(
    body: AssignmentCreate,
    session: AsyncSession = Depends(get_session),
):
    """Create a new assignment."""
    try:
        return await create_assignment(
            session,
            course_id=body.course_id,
            title=body.title,
            description=body.description,
            due_date=body.due_date,
            max_score=body.max_score,
            priority=body.priority,
            status=body.status,
        )
    except IntegrityError as exc:
        await session.rollback()
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc.orig),
        )


@router.patch("/{assignment_id}", response_model=Assignment)
async def update_assignment_endpoint(
    assignment_id: int,
    body: AssignmentUpdate,
    session: AsyncSession = Depends(get_session),
):
    """Update an assignment."""
    update_data = body.model_dump(exclude_unset=True)
    updated = await update_assignment(session, assignment_id=assignment_id, **update_data)
    if updated is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return updated


@router.delete("/{assignment_id}", status_code=204)
async def delete_assignment_endpoint(
    assignment_id: int,
    session: AsyncSession = Depends(get_session),
):
    """Delete an assignment."""
    deleted = await delete_assignment(session, assignment_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return None
