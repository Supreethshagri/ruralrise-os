from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.auth import get_current_user, require_role
from app.services import learning_service

router = APIRouter()


class PathCreate(BaseModel):
    user_id: str
    project_id: str
    sop_id: str
    total_modules: int = 0
    estimated_hours: float | None = None


class ModuleCreate(BaseModel):
    path_id: str
    sequence_order: int
    module_type: str = "lesson"  # lesson, practice, assessment, checkpoint
    title: str
    description: str | None = None
    content: dict | None = None
    skill_tags: list[dict] | None = None
    estimated_minutes: int = 15
    max_attempts: int = 3


class ModuleUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    content: dict | None = None
    skill_tags: list[dict] | None = None
    estimated_minutes: int | None = None
    status: str | None = None


class ModuleComplete(BaseModel):
    score: float | None = None


# --- Onboarding path endpoints ---

@router.get("/paths/me")
async def get_my_paths(user: dict = Depends(get_current_user)):
    return learning_service.get_my_paths(user["id"])


@router.get("/paths/{path_id}")
async def get_path(path_id: str, user: dict = Depends(get_current_user)):
    return learning_service.get_path(path_id)


@router.post("/paths")
async def create_path(
    body: PathCreate,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return learning_service.create_path(body.model_dump(exclude_none=True))


# --- Module endpoints ---

@router.post("/modules")
async def create_module(body: ModuleCreate, user: dict = Depends(require_role("trainer", "ops_manager"))):
    return learning_service.create_module(body.model_dump(exclude_none=True))


@router.get("/modules/{module_id}")
async def get_module(module_id: str, user: dict = Depends(get_current_user)):
    return learning_service.get_module(module_id)


@router.put("/modules/{module_id}")
async def update_module(
    module_id: str,
    body: ModuleUpdate,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return learning_service.update_module(module_id, body.model_dump(exclude_none=True))


@router.post("/modules/{module_id}/start")
async def start_module(module_id: str, user: dict = Depends(get_current_user)):
    return learning_service.start_module(module_id)


@router.post("/modules/{module_id}/complete")
async def complete_module(
    module_id: str,
    body: ModuleComplete,
    user: dict = Depends(get_current_user),
):
    return learning_service.complete_module(module_id, body.score)
