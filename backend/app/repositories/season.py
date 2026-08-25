from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import SeasonJournalEntry, SeasonTask


class SeasonRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    # --- Tasks ---

    def list_tasks(self, user_id: UUID, farm_id: UUID) -> list[SeasonTask]:
        return list(
            self.db.scalars(
                select(SeasonTask)
                .where(SeasonTask.user_id == user_id, SeasonTask.farm_id == farm_id)
                .order_by(SeasonTask.created_at.desc())
            ).all()
        )

    def create_task(
        self,
        *,
        user_id: UUID,
        farm_id: UUID,
        title: str,
        description: str | None = None,
        due_date: str | None = None,
    ) -> SeasonTask:
        task = SeasonTask(
            user_id=user_id,
            farm_id=farm_id,
            title=title,
            description=description,
            due_date=due_date,
            status="pending",
        )
        self.db.add(task)
        self.db.flush()
        return task

    def complete_task(self, *, task_id: UUID, user_id: UUID) -> SeasonTask | None:
        task = self.db.scalar(
            select(SeasonTask).where(
                SeasonTask.id == task_id,
                SeasonTask.user_id == user_id,
            )
        )
        if task is None:
            return None
        task.status = "completed"
        task.completed_at = datetime.now(timezone.utc)
        self.db.flush()
        return task

    def delete_task(self, *, task_id: UUID, user_id: UUID) -> bool:
        task = self.db.scalar(
            select(SeasonTask).where(
                SeasonTask.id == task_id,
                SeasonTask.user_id == user_id,
            )
        )
        if task is None:
            return False
        self.db.delete(task)
        self.db.flush()
        return True

    # --- Journal Entries ---

    def list_journal_entries(self, user_id: UUID, farm_id: UUID) -> list[SeasonJournalEntry]:
        return list(
            self.db.scalars(
                select(SeasonJournalEntry)
                .where(
                    SeasonJournalEntry.user_id == user_id,
                    SeasonJournalEntry.farm_id == farm_id,
                )
                .order_by(SeasonJournalEntry.entry_date.desc())
            ).all()
        )

    def create_journal_entry(
        self,
        *,
        user_id: UUID,
        farm_id: UUID,
        entry_date: str,
        note: str,
        crop: str | None = None,
        season: str | None = None,
        image_url: str | None = None,
        stage_label: str | None = None,
    ) -> SeasonJournalEntry:
        entry = SeasonJournalEntry(
            user_id=user_id,
            farm_id=farm_id,
            entry_date=entry_date,
            note=note,
            crop=crop,
            season=season,
            image_url=image_url,
            stage_label=stage_label,
        )
        self.db.add(entry)
        self.db.flush()
        return entry

    def delete_journal_entry(self, *, entry_id: UUID, user_id: UUID) -> bool:
        entry = self.db.scalar(
            select(SeasonJournalEntry).where(
                SeasonJournalEntry.id == entry_id,
                SeasonJournalEntry.user_id == user_id,
            )
        )
        if entry is None:
            return False
        self.db.delete(entry)
        self.db.flush()
        return True
