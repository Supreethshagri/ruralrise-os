from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.auth import get_current_user, require_role
from app.services import user_service

router = APIRouter()


class ProfileUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    preferred_language: str | None = None
    village: str | None = None
    district: str | None = None
    state: str | None = None
    education_level: str | None = None
    prior_experience: str | None = None
    device_type: str | None = None
    connectivity: str | None = None
    availability_hours_per_day: float | None = None


class UserCreate(BaseModel):
    email: str | None = None
    phone: str | None = None
    full_name: str
    role: str = "trainee"
    preferred_language: str = "hindi"
    district: str | None = None
    state: str = "Uttarakhand"


class RoleAssign(BaseModel):
    role: str


@router.get("/me")
async def get_my_profile(user: dict = Depends(get_current_user)):
    return user_service.get_profile(user["id"])


@router.put("/me")
async def update_my_profile(body: ProfileUpdate, user: dict = Depends(get_current_user)):
    data = body.model_dump(exclude_none=True)
    return user_service.update_profile(user["id"], data)


@router.get("")
async def list_users(
    role: str | None = None,
    project_id: str | None = None,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return user_service.list_users(role=role, project_id=project_id)


@router.get("/{user_id}")
async def get_user(
    user_id: str,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return user_service.get_profile(user_id)


@router.post("")
async def create_user(
    body: UserCreate,
    user: dict = Depends(require_role("ops_manager")),
):
    from app.database import get_admin_supabase

    sb = get_admin_supabase()
    auth_data = {}
    if body.email:
        auth_data["email"] = body.email
    if body.phone:
        auth_data["phone"] = body.phone
    auth_resp = sb.auth.admin.create_user(auth_data)

    profile = user_service.create_profile(
        auth_resp.user.id,
        {
            "full_name": body.full_name,
            "role": body.role,
            "preferred_language": body.preferred_language,
            "district": body.district,
            "state": body.state,
        },
    )
    return profile


@router.put("/{user_id}/role")
async def assign_role(
    user_id: str,
    body: RoleAssign,
    user: dict = Depends(require_role("ops_manager")),
):
    return user_service.assign_role(user_id, body.role)
