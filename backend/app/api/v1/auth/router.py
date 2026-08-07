from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def auth_status() -> dict[str, str]:
    return {"message": "auth module active"}
