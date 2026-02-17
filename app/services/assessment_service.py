from app.database import get_admin_supabase
from datetime import datetime, timezone


def create_assessment(data: dict) -> dict:
    sb = get_admin_supabase()
    return sb.table("assessments").insert(data).execute().data[0]


def get_assessment(assessment_id: str) -> dict | None:
    sb = get_admin_supabase()
    return sb.table("assessments").select("*").eq("id", assessment_id).single().execute().data


def list_assessments(user_id: str | None = None, path_id: str | None = None) -> list[dict]:
    sb = get_admin_supabase()
    query = sb.table("assessments").select("*")
    if user_id:
        query = query.eq("user_id", user_id)
    if path_id:
        query = query.eq("path_id", path_id)
    return query.order("created_at", desc=True).execute().data


def submit_responses(assessment_id: str, responses: list[dict]) -> dict:
    """Submit responses and auto-score the assessment."""
    sb = get_admin_supabase()

    assessment = get_assessment(assessment_id)
    if not assessment:
        return {}

    questions = assessment.get("questions", [])
    total = len(questions)
    correct = 0

    for i, resp in enumerate(responses):
        if i < total and resp.get("selected") == questions[i].get("correct_answer"):
            correct += 1

    overall_score = round((correct / total) * 100, 2) if total > 0 else 0

    result = sb.table("assessments").update({
        "responses": responses,
        "overall_score": overall_score,
        "scores": {"correct": correct, "total": total},
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }).eq("id", assessment_id).execute()

    return result.data[0] if result.data else {}


def get_user_assessments(user_id: str) -> list[dict]:
    sb = get_admin_supabase()
    return sb.table("assessments").select("*").eq(
        "user_id", user_id
    ).order("created_at", desc=True).execute().data
