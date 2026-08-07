from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def chat_status() -> dict[str, str]:
    return {"message": "chat module active"}
