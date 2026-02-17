from app.database import get_admin_supabase


# --- Projects ---

def create_project(data: dict) -> dict:
    sb = get_admin_supabase()
    return sb.table("projects").insert(data).execute().data[0]


def get_project(project_id: str) -> dict | None:
    sb = get_admin_supabase()
    return sb.table("projects").select("*").eq("id", project_id).single().execute().data


def list_projects(is_active: bool | None = None) -> list[dict]:
    sb = get_admin_supabase()
    query = sb.table("projects").select("*")
    if is_active is not None:
        query = query.eq("is_active", is_active)
    return query.order("created_at", desc=True).execute().data


def update_project(project_id: str, data: dict) -> dict:
    sb = get_admin_supabase()
    data["updated_at"] = "now()"
    result = sb.table("projects").update(data).eq("id", project_id).execute()
    return result.data[0] if result.data else {}


def assign_trainees(project_id: str, user_ids: list[str], assigned_by: str | None = None) -> list[dict]:
    """Assign trainees to a project via project_assignments."""
    sb = get_admin_supabase()
    rows = [
        {"user_id": uid, "project_id": project_id, "assigned_by": assigned_by}
        for uid in user_ids
    ]
    return sb.table("project_assignments").insert(rows).execute().data


def get_project_assignments(project_id: str) -> list[dict]:
    sb = get_admin_supabase()
    return sb.table("project_assignments").select(
        "*, user_profiles(full_name, role, district)"
    ).eq("project_id", project_id).execute().data


# --- SOPs ---

def create_sop(data: dict) -> dict:
    sb = get_admin_supabase()
    return sb.table("sops").insert(data).execute().data[0]


def get_sop(sop_id: str) -> dict | None:
    sb = get_admin_supabase()
    return sb.table("sops").select("*").eq("id", sop_id).single().execute().data


def list_sops(project_id: str) -> list[dict]:
    sb = get_admin_supabase()
    return sb.table("sops").select("*").eq("project_id", project_id).order("created_at", desc=True).execute().data


def update_sop(sop_id: str, data: dict) -> dict:
    sb = get_admin_supabase()
    data["updated_at"] = "now()"
    return sb.table("sops").update(data).eq("id", sop_id).execute().data[0]
