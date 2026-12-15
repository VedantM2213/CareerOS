import uuid
from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import JobRecommendationResponse, JobRecommendation
from app.agents.job_matching_agent import JobMatchingAgent
from app.services.job_data import get_sample_jobs
from app.utils.memory_store import get_resume

router = APIRouter(prefix="/api", tags=["jobs"])


@router.get("/job-recommendations", response_model=JobRecommendationResponse)
async def get_job_recommendations(resume_id: str = Query(...)):
    """Return ranked job recommendations for a given resume."""
    resume = get_resume(resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    raw_sample = await get_sample_jobs()
    jobs_payload = [
        {**j, "id": str(uuid.uuid5(uuid.NAMESPACE_DNS, j["title"] + j["company"]))}
        for j in raw_sample
    ]

    agent = JobMatchingAgent()
    ranked = await agent.run(
        candidate_skills=resume.get("skills", []),
        candidate_embedding=[],
        jobs=jobs_payload,
    )

    return JobRecommendationResponse(
        resume_id=uuid.UUID(resume_id),
        jobs=[JobRecommendation(**j) for j in ranked],
        total=len(ranked),
    )
