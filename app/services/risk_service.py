from app.database import get_admin_supabase
from datetime import datetime, timezone, timedelta


def list_flags(
    project_id: str | None = None,
    risk_level: str | None = None,
    status: str = "open",
) -> list[dict]:
    sb = get_admin_supabase()
    query = sb.table("risk_flags").select("*, user_profiles!risk_flags_user_id_fkey(full_name, district)")
    if project_id:
        query = query.eq("project_id", project_id)
    if risk_level:
        query = query.eq("risk_level", risk_level)
    if status:
        query = query.eq("status", status)
    return query.order("flagged_at", desc=True).execute().data


def get_flag(flag_id: str) -> dict | None:
    sb = get_admin_supabase()
    return sb.table("risk_flags").select("*").eq("id", flag_id).single().execute().data


def resolve_flag(flag_id: str, user_id: str, notes: str) -> dict:
    sb = get_admin_supabase()
    return sb.table("risk_flags").update({
        "status": "resolved",
        "resolved_at": datetime.now(timezone.utc).isoformat(),
        "reviewed_by": user_id,
        "reviewer_notes": notes,
    }).eq("id", flag_id).execute().data[0]


def dismiss_flag(flag_id: str, user_id: str, notes: str) -> dict:
    sb = get_admin_supabase()
    return sb.table("risk_flags").update({
        "status": "dismissed",
        "reviewed_by": user_id,
        "reviewer_notes": notes,
    }).eq("id", flag_id).execute().data[0]


def create_flag(data: dict) -> dict:
    sb = get_admin_supabase()
    return sb.table("risk_flags").insert(data).execute().data[0]


def detect_risks() -> list[dict]:
    """Rule-based risk detection. Checks for stalled progress and low scores."""
    sb = get_admin_supabase()
    now = datetime.now(timezone.utc)
    new_flags = []

    # Get active onboarding paths
    paths = sb.table("onboarding_paths").select(
        "id, user_id, project_id, status, readiness_score, updated_at"
    ).in_("status", ["not_started", "in_progress"]).execute().data

    for path in paths:
        uid = path["user_id"]
        path_id = path["id"]

        # Check: path stalled (no update for 72+ hours while in_progress)
        if path["status"] == "in_progress" and path["updated_at"]:
            last_update = datetime.fromisoformat(path["updated_at"].replace("Z", "+00:00"))
            if (now - last_update) > timedelta(hours=72):
                # Check no existing open flag for this
                existing = sb.table("risk_flags").select("id").eq(
                    "user_id", uid
                ).eq("risk_type", "stalled_progress").eq("status", "open").execute().data
                if not existing:
                    new_flags.append(create_flag({
                        "user_id": uid,
                        "path_id": path_id,
                        "risk_level": "medium",
                        "risk_type": "stalled_progress",
                        "description": "No progress for 72+ hours",
                        "ai_recommendation": "Reach out to check if trainee needs help or has connectivity issues",
                    }))

        # Check: low assessment scores
        assessments = sb.table("assessments").select("overall_score").eq(
            "user_id", uid
        ).not_.is_("overall_score", "null").order("created_at", desc=True).limit(3).execute().data

        if len(assessments) >= 3:
            avg_score = sum(float(a["overall_score"]) for a in assessments) / len(assessments)
            if avg_score < 50:
                existing = sb.table("risk_flags").select("id").eq(
                    "user_id", uid
                ).eq("risk_type", "low_scores").eq("status", "open").execute().data
                if not existing:
                    new_flags.append(create_flag({
                        "user_id": uid,
                        "path_id": path_id,
                        "risk_level": "high",
                        "risk_type": "low_scores",
                        "description": f"Average score of {avg_score:.0f}% across last 3 assessments",
                        "ai_recommendation": "Review learning materials and consider mentoring session",
                    }))

    return new_flags
