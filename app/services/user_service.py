from app.database import get_admin_supabase


def get_profile(user_id: str) -> dict | None:
    sb = get_admin_supabase()
    result = sb.table("user_profiles").select("*").eq("id", user_id).single().execute()
    return result.data


def update_profile(user_id: str, data: dict) -> dict:
    sb = get_admin_supabase()
    data["updated_at"] = "now()"
    result = sb.table("user_profiles").update(data).eq("id", user_id).execute()
    return result.data[0] if result.data else {}


def create_profile(user_id: str, data: dict) -> dict:
    sb = get_admin_supabase()
    data["id"] = user_id
    result = sb.table("user_profiles").insert(data).execute()
    return result.data[0] if result.data else {}


def list_users(role: str | None = None, project_id: str | None = None) -> list[dict]:
    sb = get_admin_supabase()
    query = sb.table("user_profiles").select("*")
    if role:
        query = query.eq("role", role)
    result = query.order("created_at", desc=True).execute()

    if project_id:
        assigned = sb.table("project_assignments").select("user_id").eq("project_id", project_id).execute()
        assigned_ids = {r["user_id"] for r in assigned.data}
        return [u for u in result.data if u["id"] in assigned_ids]

    return result.data


def assign_role(user_id: str, role: str) -> dict:
    sb = get_admin_supabase()
    sb.table("user_profiles").update({"role": role}).eq("id", user_id).execute()
    return {"user_id": user_id, "role": role}
