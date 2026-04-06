"""Seed script: populate sample assignment data for testing.

Run this after the database is initialized and has some items/learners.
Usage: uv run python -m lms_backend.seed_assignments
"""

import asyncio
from datetime import datetime, timedelta

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from lms_backend.database import engine
from lms_backend.db.assignments import create_assignment
from lms_backend.models.item import ItemRecord
from lms_backend.models.learner import Learner


async def seed_assignments():
    """Create sample assignments for existing learners and items."""
    async with AsyncSession(engine) as session:
        # Fetch existing items (labs/tasks)
        result = await session.exec(select(ItemRecord))
        items = list(result.all())

        if not items:
            print("No items found in database. Run ETL sync first.")
            return

        # Fetch existing learners
        result = await session.exec(select(Learner))
        learners = list(result.all())

        if not learners:
            print("No learners found in database. Run ETL sync first.")
            return

        print(f"Found {len(items)} items and {len(learners)} learners")

        now = datetime.now()
        assignments_to_create = []

        # Create assignments with varying due dates and statuses
        for learner in learners[:5]:  # First 5 learners
            # Assignment 1: Due in 2 days (urgent)
            assignments_to_create.append({
                "item_id": items[0].id if items else 1,
                "learner_id": learner.id,
                "title": f"{items[0].title if items else 'Lab 1'} - Assignment",
                "due_date": now + timedelta(days=2),
                "max_score": 100.0,
            })

            # Assignment 2: Due in 7 days
            if len(items) > 1:
                assignments_to_create.append({
                    "item_id": items[1].id,
                    "learner_id": learner.id,
                    "title": f"{items[1].title} - Assignment",
                    "due_date": now + timedelta(days=7),
                    "max_score": 100.0,
                })

            # Assignment 3: Due in 14 days
            if len(items) > 2:
                assignments_to_create.append({
                    "item_id": items[2].id,
                    "learner_id": learner.id,
                    "title": f"{items[2].title} - Assignment",
                    "due_date": now + timedelta(days=14),
                    "max_score": 100.0,
                })

            # Assignment 4: Already overdue (for testing)
            if len(items) > 3:
                assignments_to_create.append({
                    "item_id": items[3].id,
                    "learner_id": learner.id,
                    "title": f"{items[3].title} - Assignment (Overdue)",
                    "due_date": now - timedelta(days=1),
                    "max_score": 100.0,
                })

        # Create all assignments
        created_count = 0
        for assignment_data in assignments_to_create:
            await create_assignment(
                session,
                item_id=assignment_data["item_id"],
                learner_id=assignment_data["learner_id"],
                title=assignment_data["title"],
                due_date=assignment_data["due_date"],
                max_score=assignment_data["max_score"],
            )
            created_count += 1

        await session.commit()
        print(f"Successfully created {created_count} sample assignments")


if __name__ == "__main__":
    asyncio.run(seed_assignments())
