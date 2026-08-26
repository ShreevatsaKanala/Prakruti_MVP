from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from app.repositories.season import SeasonRepository
from app.schemas.season import (
    SeasonJournalCreateRequest,
    SeasonJournalResponse,
    SeasonTaskCreateRequest,
    SeasonTaskResponse,
)


class SeasonService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = SeasonRepository(db)

    def _safe_commit(self) -> None:
        try:
            self.db.commit()
        except (IntegrityError, OperationalError):
            self.db.rollback()
            raise HTTPException(status_code=500, detail="Failed to save changes. Please try again.") from None

    # --- Tasks ---

    def list_tasks(self, user_id: UUID, farm_id: UUID) -> list[SeasonTaskResponse]:
        tasks = self.repo.list_tasks(user_id, farm_id)
        return [self._task_to_response(t) for t in tasks]

    def create_task(self, user_id: UUID, payload: SeasonTaskCreateRequest) -> SeasonTaskResponse:
        try:
            farm_id = UUID(payload.farm_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid farm_id") from None
        task = self.repo.create_task(
            user_id=user_id,
            farm_id=farm_id,
            title=payload.title,
            description=payload.description,
            due_date=payload.due_date,
        )
        self._safe_commit()
        self.db.refresh(task)
        return self._task_to_response(task)

    def complete_task(self, user_id: UUID, task_id: str) -> SeasonTaskResponse:
        try:
            tid = UUID(task_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid task_id") from None
        task = self.repo.complete_task(task_id=tid, user_id=user_id)
        if task is None:
            raise HTTPException(status_code=404, detail="Task not found") from None
        self._safe_commit()
        self.db.refresh(task)
        return self._task_to_response(task)

    def delete_task(self, user_id: UUID, task_id: str) -> None:
        try:
            tid = UUID(task_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid task_id") from None
        deleted = self.repo.delete_task(task_id=tid, user_id=user_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Task not found") from None
        self._safe_commit()

    # --- Journal ---

    def list_journal(self, user_id: UUID, farm_id: UUID) -> list[SeasonJournalResponse]:
        entries = self.repo.list_journal_entries(user_id, farm_id)
        return [self._journal_to_response(e) for e in entries]

    def create_journal(self, user_id: UUID, payload: SeasonJournalCreateRequest) -> SeasonJournalResponse:
        try:
            farm_id = UUID(payload.farm_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid farm_id") from None
        entry = self.repo.create_journal_entry(
            user_id=user_id,
            farm_id=farm_id,
            entry_date=payload.entry_date,
            note=payload.note,
            crop=payload.crop,
            season=payload.season,
            image_url=payload.image_url,
            stage_label=payload.stage_label,
        )
        self._safe_commit()
        self.db.refresh(entry)
        return self._journal_to_response(entry)

    def delete_journal(self, user_id: UUID, entry_id: str) -> None:
        try:
            eid = UUID(entry_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid entry_id") from None
        deleted = self.repo.delete_journal_entry(entry_id=eid, user_id=user_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Journal entry not found") from None
        self._safe_commit()

    # --- Helpers ---

    @staticmethod
    def _task_to_response(task) -> SeasonTaskResponse:
        created = task.created_at
        completed = task.completed_at
        return SeasonTaskResponse(
            id=str(task.id),
            farm_id=str(task.farm_id),
            title=task.title,
            description=task.description,
            due_date=task.due_date,
            status=task.status,
            completed_at=completed.isoformat() if completed else None,
            created_at=created.isoformat() if isinstance(created, str) else str(created),
        )

    @staticmethod
    def _journal_to_response(entry) -> SeasonJournalResponse:
        created = entry.created_at
        return SeasonJournalResponse(
            id=str(entry.id),
            farm_id=str(entry.farm_id),
            entry_date=entry.entry_date,
            note=entry.note,
            crop=entry.crop,
            season=entry.season,
            image_url=entry.image_url,
            stage_label=entry.stage_label,
            created_at=created.isoformat() if isinstance(created, str) else str(created),
        )
