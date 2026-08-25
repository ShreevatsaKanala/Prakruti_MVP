from uuid import UUID

from pydantic import BaseModel


class SeasonTaskCreateRequest(BaseModel):
    farm_id: str
    title: str
    description: str | None = None
    due_date: str | None = None


class SeasonTaskResponse(BaseModel):
    id: str
    farm_id: str
    title: str
    description: str | None = None
    due_date: str | None = None
    status: str
    completed_at: str | None = None
    created_at: str


class SeasonJournalCreateRequest(BaseModel):
    farm_id: str
    entry_date: str
    note: str
    crop: str | None = None
    season: str | None = None
    image_url: str | None = None
    stage_label: str | None = None


class SeasonJournalResponse(BaseModel):
    id: str
    farm_id: str
    entry_date: str
    note: str
    crop: str | None = None
    season: str | None = None
    image_url: str | None = None
    stage_label: str | None = None
    created_at: str
