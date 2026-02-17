from app.database import get_admin_supabase
from datetime import datetime, timezone


# --- Onboarding Paths ---

def get_my_paths(user_id: str) -> list[dict]:
    sb = get_admin_supabase()
    return sb.table("onboarding_paths").select(
        "*, projects(name, client_name), sops(title)"
    ).eq("user_id", user_id).execute().data


def get_path(path_id: str) -> dict | None:
    sb = get_admin_supabase()
    path = sb.table("onboarding_paths").select(
        "*, projects(name, client_name), sops(title)"
    ).eq("id", path_id).single().execute().data
    if path:
        modules = sb.table("path_modules").select("*").eq(
            "path_id", path_id
        ).order("sequence_order").execute().data
        path["modules"] = modules
    return path


def create_path(data: dict) -> dict:
    sb = get_admin_supabase()
    return sb.table("onboarding_paths").insert(data).execute().data[0]


def update_path(path_id: str, data: dict) -> dict:
    sb = get_admin_supabase()
    data["updated_at"] = datetime.now(timezone.utc).isoformat()
    return sb.table("onboarding_paths").update(data).eq("id", path_id).execute().data[0]


# --- Path Modules ---

def get_module(module_id: str) -> dict | None:
    sb = get_admin_supabase()
    return sb.table("path_modules").select("*").eq("id", module_id).single().execute().data


def create_module(data: dict) -> dict:
    sb = get_admin_supabase()
    return sb.table("path_modules").insert(data).execute().data[0]


def update_module(module_id: str, data: dict) -> dict:
    sb = get_admin_supabase()
    data["updated_at"] = datetime.now(timezone.utc).isoformat()
    return sb.table("path_modules").update(data).eq("id", module_id).execute().data[0]


def start_module(module_id: str) -> dict:
    sb = get_admin_supabase()
    return sb.table("path_modules").update({
        "status": "in_progress",
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }).eq("id", module_id).execute().data[0]


def complete_module(module_id: str, score: float | None = None) -> dict:
    sb = get_admin_supabase()
    now = datetime.now(timezone.utc).isoformat()

    data = {
        "status": "completed",
        "completed_at": now,
        "updated_at": now,
    }
    if score is not None:
        data["score"] = score

    result = sb.table("path_modules").update(data).eq("id", module_id).execute().data[0]

    # Unlock next module in the path
    path_id = result["path_id"]
    next_mod = sb.table("path_modules").select("id").eq(
        "path_id", path_id
    ).eq("status", "locked").order("sequence_order").limit(1).execute()

    if next_mod.data:
        sb.table("path_modules").update({
            "status": "available",
            "updated_at": now,
        }).eq("id", next_mod.data[0]["id"]).execute()

    # Update path progress
    all_mods = sb.table("path_modules").select("status").eq("path_id", path_id).execute()
    total = len(all_mods.data)
    completed = sum(1 for m in all_mods.data if m["status"] == "completed")

    path_data = {
        "completed_modules": completed,
        "readiness_score": round((completed / total) * 100, 2) if total > 0 else 0,
        "updated_at": now,
    }
    if completed == total:
        path_data["status"] = "completed"
        path_data["completed_at"] = now
    elif completed > 0:
        path_data["status"] = "in_progress"

    sb.table("onboarding_paths").update(path_data).eq("id", path_id).execute()

    return result
