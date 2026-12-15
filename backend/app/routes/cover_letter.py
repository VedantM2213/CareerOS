import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException

from app.models.schemas import CoverLetterRequest, CoverLetterResponse
from app.agents.application_agent import ApplicationAgent
from app.services.job_data import get_sample_jobs
from app.utils.memory_store import get_resume, save_cover_letter

router = APIRouter(prefix="/api", tags=["cover-letter"])


@router.post("/generate-cover-letter", response_model=CoverLetterResponse)
async def generate_cover_letter(payload: CoverLetterRequest):
    """Generate a tailored cover letter for a job application."""
    resume = get_resume(str(payload.resume_id))
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    # Find job from sample data
    sample_jobs = await get_sample_jobs()
    job = None
    for j in sample_jobs:
        synthetic_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, j["title"] + j["company"]))
        if synthetic_id == str(payload.job_id):
            job = j
            break

    if not job:
        # Use a generic job placeholder so the letter can still be generated
        job = {"title": "the position", "company": "your company", "description": ""}

    agent = ApplicationAgent()
    try:
        letter_text = await agent.run(
            candidate_skills=resume.get("skills", []),
            candidate_experience=resume.get("experience", []),
            candidate_summary=resume.get("summary"),
            job_title=job["title"],
            company=job["company"],
            job_description=job.get("description", ""),
            tone=payload.tone,
            extra_notes=payload.extra_notes,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    cover_id = save_cover_letter({
        "resume_id": str(payload.resume_id),
        "job_id": str(payload.job_id),
        "content": letter_text,
        "tone": payload.tone,
    })

    return CoverLetterResponse(
        id=uuid.UUID(cover_id),
        resume_id=payload.resume_id,
        job_id=payload.job_id,
        content=letter_text,
        tone=payload.tone,
        created_at=datetime.utcnow(),
    )
