from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def market_status() -> dict[str, str]:
    return {"message": "market module active"}
