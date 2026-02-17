from fastapi import APIRouter, Depends
from app.auth import get_current_user, require_role
from app.services import progress_service

router = APIRouter()


@router.get("/me")
async def get_my_progress(user: dict = Depends(get_current_user)):
    return progress_service.get_my_progress(user["id"])


@router.get("/users/{user_id}")
async def get_user_progress(
    user_id: str,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return progress_service.get_user_progress(user_id)


@router.get("/projects/{project_id}")
async def get_project_progress(
    project_id: str,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return progress_service.get_project_progress(project_id)
