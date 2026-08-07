from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def farms_status() -> dict[str, str]:
    return {"message": "farms module active"}
