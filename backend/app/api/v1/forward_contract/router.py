from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def forward_contract_status() -> dict[str, str]:
    return {"message": "forward contract module active"}
