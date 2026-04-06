"""Router for assignment endpoints."""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.database import get_session
from lms_backend.db.assignments import (
    create_assignment,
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

router = APIRouter()


@router.get("/", response_model=list[AssignmentResponse])
async def get_assignments(
    learner_id: int | None = None,
    status: str | None = None,
    session: AsyncSession = Depends(get_session),
):
    """Get all assignments, optionally filtered by learner_id and/or status."""
    assignments = await read_assignments(session, learner_id=learner_id, status=status)
    return assignments


@router.get("/upcoming", response_model=list[AssignmentResponse])
async def get_upcoming_assignments(
    learner_id: int | None = None,
    session: AsyncSession = Depends(get_session),
):
    """Get upcoming assignments sorted by due date (most urgent first)."""
    assignments = await read_upcoming_assignments(session, learner_id=learner_id)
    return assignments


@router.get("/{assignment_id}", response_model=AssignmentResponse)
async def get_assignment(
    assignment_id: int,
    session: AsyncSession = Depends(get_session),
):
    """Get a single assignment by id."""
    assignment = await read_assignment(session, assignment_id)
    if assignment is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return assignment


@router.post("/", response_model=Assignment, status_code=201)
async def create_assignment_endpoint(
    body: AssignmentCreate,
    session: AsyncSession = Depends(get_session),
):
    """Create a new assignment."""
    try:
        return await create_assignment(
            session,
            item_id=body.item_id,
            learner_id=body.learner_id,
            title=body.title,
            due_date=body.due_date,
            max_score=body.max_score,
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
    """Update an assignment (status and/or score)."""
    updated = await update_assignment(
        session,
        assignment_id=assignment_id,
        status=body.status,
        score=body.score,
    )
    if updated is None:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return updated
