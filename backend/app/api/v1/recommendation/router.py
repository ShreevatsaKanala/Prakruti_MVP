from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def recommendation_status() -> dict[str, str]:
    return {"message": "recommendation module active"}
