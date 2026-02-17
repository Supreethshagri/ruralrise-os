from app.database import get_admin_supabase


def get_my_progress(user_id: str) -> dict:
    sb = get_admin_supabase()

    paths = sb.table("onboarding_paths").select(
        "*, projects(name, client_name)"
    ).eq("user_id", user_id).execute().data

    # Recent progress records
    records = sb.table("progress_records").select(
        "*, path_modules(title, module_type)"
    ).eq("user_id", user_id).order("created_at", desc=True).limit(20).execute().data

    # Recent assessments
    assessments = sb.table("assessments").select(
        "assessment_type, overall_score, created_at"
    ).eq("user_id", user_id).order("created_at", desc=True).limit(10).execute().data

    return {
        "paths": paths,
        "recent_progress": records,
        "recent_assessments": assessments,
    }


def get_user_progress(user_id: str) -> dict:
    """Detailed progress for a specific trainee (trainer/ops view)."""
    sb = get_admin_supabase()

    profile = sb.table("user_profiles").select("*").eq("id", user_id).single().execute().data

    paths = sb.table("onboarding_paths").select(
        "*, projects(name, client_name)"
    ).eq("user_id", user_id).execute().data

    records = sb.table("progress_records").select(
        "*, path_modules(title, module_type)"
    ).eq("user_id", user_id).order("created_at", desc=True).limit(50).execute().data

    assessments = sb.table("assessments").select("*").eq(
        "user_id", user_id
    ).order("created_at", desc=True).execute().data

    return {
        "profile": profile,
        "paths": paths,
        "progress_records": records,
        "assessments": assessments,
    }


def get_project_progress(project_id: str) -> dict:
    """Project-level progress summary for ops dashboard."""
    sb = get_admin_supabase()

    paths = sb.table("onboarding_paths").select(
        "user_id, status, readiness_score, completed_modules, total_modules, user_profiles(full_name, district)"
    ).eq("project_id", project_id).execute().data

    total = len(paths)
    completed = sum(1 for p in paths if p["status"] == "completed")
    in_progress = sum(1 for p in paths if p["status"] == "in_progress")
    avg_readiness = round(
        sum(float(p["readiness_score"] or 0) for p in paths) / total, 2
    ) if total > 0 else 0

    return {
        "project_id": project_id,
        "total_trainees": total,
        "completed": completed,
        "in_progress": in_progress,
        "not_started": total - completed - in_progress,
        "avg_readiness_score": avg_readiness,
        "trainees": paths,
    }


def record_progress(data: dict) -> dict:
    """Record a progress entry for a module attempt."""
    sb = get_admin_supabase()
    return sb.table("progress_records").insert(data).execute().data[0]
