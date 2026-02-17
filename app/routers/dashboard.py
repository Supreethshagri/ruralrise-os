from fastapi import APIRouter, Depends
from app.auth import require_role
from app.database import get_admin_supabase

router = APIRouter()


@router.get("/trainer")
async def trainer_dashboard(user: dict = Depends(require_role("trainer"))):
    """Trainer home: assigned trainees, their progress, open risk flags."""
    sb = get_admin_supabase()

    # Get all trainees (trainers see all trainees for now)
    trainees = sb.table("user_profiles").select(
        "id, full_name, district, preferred_language"
    ).eq("role", "trainee").execute().data

    trainee_ids = [t["id"] for t in trainees]

    # Get their onboarding paths
    paths = []
    if trainee_ids:
        paths = sb.table("onboarding_paths").select(
            "user_id, project_id, status, readiness_score, completed_modules, total_modules, projects(name)"
        ).in_("user_id", trainee_ids).execute().data

    # Get open risk flags
    flags = sb.table("risk_flags").select(
        "*, user_profiles!risk_flags_user_id_fkey(full_name)"
    ).eq("status", "open").order("flagged_at", desc=True).limit(20).execute().data

    return {
        "total_trainees": len(trainee_ids),
        "trainee_progress": paths,
        "open_risk_flags": flags,
    }


@router.get("/ops")
async def ops_dashboard(user: dict = Depends(require_role("ops_manager"))):
    """Ops overview: all projects, readiness summary, critical risks."""
    sb = get_admin_supabase()

    # All active projects
    projects = sb.table("projects").select("*").eq("is_active", True).execute().data

    # Readiness summary per project
    for project in projects:
        paths = sb.table("onboarding_paths").select(
            "status, readiness_score"
        ).eq("project_id", project["id"]).execute().data

        total = len(paths)
        project["total_trainees"] = total
        project["avg_readiness"] = round(
            sum(float(p["readiness_score"] or 0) for p in paths) / total, 2
        ) if total > 0 else 0
        project["ready_count"] = sum(1 for p in paths if p["status"] == "completed")

    # Critical and high risk flags
    critical_flags = sb.table("risk_flags").select(
        "*, user_profiles!risk_flags_user_id_fkey(full_name)"
    ).in_("risk_level", ["critical", "high"]).eq("status", "open").order("flagged_at", desc=True).limit(20).execute().data

    return {
        "projects": projects,
        "critical_flags": critical_flags,
    }
