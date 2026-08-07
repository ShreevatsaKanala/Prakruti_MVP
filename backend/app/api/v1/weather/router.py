from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def weather_status() -> dict[str, str]:
    return {"message": "weather module active"}
