from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.database import get_db
from app.schemas.season import (
    SeasonJournalCreateRequest,
    SeasonJournalResponse,
    SeasonTaskCreateRequest,
    SeasonTaskResponse,
)
from app.services.season import SeasonService

router = APIRouter()


@router.get("/tasks", response_model=list[SeasonTaskResponse])
def list_tasks(
    farm_id: str,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[SeasonTaskResponse]:
    service = SeasonService(db)
    return service.list_tasks(user[0], UUID(farm_id))


@router.post("/tasks", status_code=status.HTTP_201_CREATED, response_model=SeasonTaskResponse)
def create_task(
    payload: SeasonTaskCreateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SeasonTaskResponse:
    service = SeasonService(db)
    return service.create_task(user[0], payload)


@router.patch("/tasks/{task_id}/complete", response_model=SeasonTaskResponse)
def complete_task(
    task_id: str,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SeasonTaskResponse:
    service = SeasonService(db)
    return service.complete_task(user[0], task_id)


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    service = SeasonService(db)
    service.delete_task(user[0], task_id)


@router.get("/journal", response_model=list[SeasonJournalResponse])
def list_journal(
    farm_id: str,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[SeasonJournalResponse]:
    service = SeasonService(db)
    return service.list_journal(user[0], UUID(farm_id))


@router.post("/journal", status_code=status.HTTP_201_CREATED, response_model=SeasonJournalResponse)
def create_journal(
    payload: SeasonJournalCreateRequest,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SeasonJournalResponse:
    service = SeasonService(db)
    return service.create_journal(user[0], payload)


@router.delete("/journal/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal(
    entry_id: str,
    user: tuple[UUID, str] = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    service = SeasonService(db)
    service.delete_journal(user[0], entry_id)
