from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def admin_status() -> dict[str, str]:
    return {"message": "admin module active"}
