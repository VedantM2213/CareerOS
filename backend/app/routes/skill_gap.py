import uuid
from fastapi import APIRouter, HTTPException

from app.models.schemas import SkillGapRequest, SkillGapResponse, SkillGapItem
from app.agents.gap_analysis_agent import GapAnalysisAgent
from app.utils.memory_store import get_resume, save_gap_analysis

router = APIRouter(prefix="/api", tags=["skill-gap"])


@router.post("/skill-gap", response_model=SkillGapResponse)
async def analyse_skill_gap(payload: SkillGapRequest):
    """Identify skill gaps between a candidate's resume and a target role."""
    resume = get_resume(str(payload.resume_id))
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    agent = GapAnalysisAgent()
    try:
        analysis = await agent.run(
            candidate_skills=resume["skills"],
            target_role=payload.target_role,
            experience=resume["experience"],
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    def to_items(raw_list):
        return [SkillGapItem(**item) if isinstance(item, dict) else item for item in raw_list]

    gap_id = save_gap_analysis({
        "resume_id": str(payload.resume_id),
        "target_role": payload.target_role,
        "missing_skills": analysis.get("missing_skills", []),
        "weak_skills": analysis.get("weak_skills", []),
        "recommended_skills": analysis.get("recommended_skills", []),
        "match_percentage": analysis.get("match_percentage", 0.0),
        "analysis_summary": analysis.get("analysis_summary", ""),
    })

    return SkillGapResponse(
        id=uuid.UUID(gap_id),
        resume_id=payload.resume_id,
        target_role=payload.target_role,
        missing_skills=to_items(analysis.get("missing_skills", [])),
        weak_skills=to_items(analysis.get("weak_skills", [])),
        recommended_skills=to_items(analysis.get("recommended_skills", [])),
        match_percentage=analysis.get("match_percentage", 0.0),
        analysis_summary=analysis.get("analysis_summary", ""),
    )
