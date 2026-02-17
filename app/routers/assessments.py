from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.auth import get_current_user, require_role
from app.services import assessment_service

router = APIRouter()


class AssessmentCreate(BaseModel):
    user_id: str
    path_id: str | None = None
    module_id: str | None = None
    assessment_type: str = "module_quiz"  # skill_baseline, module_quiz, checkpoint, continuous
    questions: list[dict] | None = None  # [{question, options, correct_answer}]


class SubmitResponses(BaseModel):
    responses: list[dict]  # [{question_index, selected}]


@router.post("")
async def create_assessment(
    body: AssessmentCreate,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return assessment_service.create_assessment(body.model_dump(exclude_none=True))


@router.get("/{assessment_id}")
async def get_assessment(assessment_id: str, user: dict = Depends(get_current_user)):
    return assessment_service.get_assessment(assessment_id)


@router.get("")
async def list_my_assessments(
    path_id: str | None = None,
    user: dict = Depends(get_current_user),
):
    return assessment_service.list_assessments(user_id=user["id"], path_id=path_id)


@router.post("/{assessment_id}/submit")
async def submit_responses(
    assessment_id: str,
    body: SubmitResponses,
    user: dict = Depends(get_current_user),
):
    return assessment_service.submit_responses(assessment_id, body.responses)


@router.get("/users/{user_id}")
async def get_user_assessments(
    user_id: str,
    user: dict = Depends(require_role("trainer", "ops_manager")),
):
    return assessment_service.get_user_assessments(user_id)
