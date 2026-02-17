from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.auth import require_role
from app.services import risk_service

router = APIRouter()


class ResolveFlag(BaseModel):
    notes: str


class DismissFlag(BaseModel):
    notes: str


@router.get("/flags")
async def list_flags(
    risk_level: str | None = None,
    status: str = "open",
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return risk_service.list_flags(risk_level=risk_level, status=status)


@router.get("/flags/{flag_id}")
async def get_flag(
    flag_id: str,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return risk_service.get_flag(flag_id)


@router.put("/flags/{flag_id}/resolve")
async def resolve_flag(
    flag_id: str,
    body: ResolveFlag,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return risk_service.resolve_flag(flag_id, user["id"], body.notes)


@router.put("/flags/{flag_id}/dismiss")
async def dismiss_flag(
    flag_id: str,
    body: DismissFlag,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return risk_service.dismiss_flag(flag_id, user["id"], body.notes)


@router.post("/detect")
async def detect_risks(
    user: dict = Depends(require_role("ops_manager")),
):
    return risk_service.detect_risks()
