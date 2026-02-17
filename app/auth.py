from fastapi import Depends, HTTPException, Request
from app.database import get_supabase, get_admin_supabase


async def get_current_user(request: Request) -> dict:
    """Extract and verify user from Supabase JWT."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing auth token")

    token = auth_header.split(" ")[1]
    sb = get_supabase()
    try:
        resp = sb.auth.get_user(token)
        if not resp.user:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"id": resp.user.id, "email": resp.user.email, "phone": resp.user.phone}
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")


async def get_current_user_with_role(user: dict = Depends(get_current_user)) -> dict:
    """Fetch user's role from user_profiles table."""
    sb = get_admin_supabase()
    result = sb.table("user_profiles").select("role, full_name").eq("id", user["id"]).single().execute()
    if result.data:
        user["role"] = result.data["role"]
        user["full_name"] = result.data["full_name"]
    else:
        user["role"] = "trainee"
        user["full_name"] = ""
    return user


def require_role(*allowed_roles: str):
    """Dependency factory: restrict endpoint to specific roles."""

    async def checker(user: dict = Depends(get_current_user_with_role)) -> dict:
        if user["role"] not in allowed_roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user

    return checker
