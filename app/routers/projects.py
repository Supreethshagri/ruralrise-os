from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.auth import require_role
from app.services import project_service

router = APIRouter()


class ProjectCreate(BaseModel):
    name: str
    client_name: str
    description: str | None = None
    domain: str | None = None
    required_skills: list[dict] | None = None
    min_readiness_score: float = 80


class ProjectUpdate(BaseModel):
    name: str | None = None
    client_name: str | None = None
    description: str | None = None
    domain: str | None = None
    required_skills: list[dict] | None = None
    min_readiness_score: float | None = None
    is_active: bool | None = None


class AssignTrainees(BaseModel):
    user_ids: list[str]


class SOPCreate(BaseModel):
    project_id: str
    title: str
    version: str = "1.0"
    raw_content: str | None = None
    skill_requirements: list[dict] | None = None
    estimated_hours: float | None = None


class SOPUpdate(BaseModel):
    title: str | None = None
    raw_content: str | None = None
    parsed_structure: dict | None = None
    skill_requirements: list[dict] | None = None
    estimated_hours: float | None = None
    is_active: bool | None = None


# --- Project endpoints ---

@router.post("")
async def create_project(body: ProjectCreate, user: dict = Depends(require_role("ops_manager"))):
    return project_service.create_project(body.model_dump(exclude_none=True))


@router.get("")
async def list_projects(
    is_active: bool | None = None,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return project_service.list_projects(is_active=is_active)


@router.get("/{project_id}")
async def get_project(
    project_id: str,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return project_service.get_project(project_id)


@router.put("/{project_id}")
async def update_project(
    project_id: str,
    body: ProjectUpdate,
    user: dict = Depends(require_role("ops_manager")),
):
    return project_service.update_project(project_id, body.model_dump(exclude_none=True))


@router.post("/{project_id}/assign")
async def assign_trainees(
    project_id: str,
    body: AssignTrainees,
    user: dict = Depends(require_role("ops_manager")),
):
    return project_service.assign_trainees(project_id, body.user_ids, assigned_by=user["id"])


@router.get("/{project_id}/assignments")
async def get_assignments(
    project_id: str,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return project_service.get_project_assignments(project_id)


# --- SOP endpoints ---

@router.post("/sops")
async def create_sop(body: SOPCreate, user: dict = Depends(require_role("ops_manager"))):
    return project_service.create_sop(body.model_dump(exclude_none=True))


@router.get("/sops/{sop_id}")
async def get_sop(sop_id: str, user: dict = Depends(require_role("trainer", "ops_manager"))):
    return project_service.get_sop(sop_id)


@router.get("/{project_id}/sops")
async def list_sops(project_id: str, user: dict = Depends(require_role("trainer", "ops_manager"))):
    return project_service.list_sops(project_id)


@router.put("/sops/{sop_id}")
async def update_sop(
    sop_id: str,
    body: SOPUpdate,
    user: dict = Depends(require_role("ops_manager")),
):
    return project_service.update_sop(sop_id, body.model_dump(exclude_none=True))
