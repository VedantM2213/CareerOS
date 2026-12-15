import uuid
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.models.schemas import ResumeUploadResponse
from app.services.pdf_service import extract_text_from_pdf
from app.agents.profile_agent import ProfileAgent
from app.utils.memory_store import save_resume, get_resume

router = APIRouter(prefix="/api", tags=["resume"])


@router.post("/upload-resume", response_model=ResumeUploadResponse)
async def upload_resume(file: UploadFile = File(...)):
    """Upload a PDF resume and extract a structured profile."""
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large. Maximum 10 MB.")

    try:
        raw_text = await extract_text_from_pdf(content)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    agent = ProfileAgent()
    try:
        profile = await agent.run(raw_text)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc))

    resume_id = save_resume({
        "filename": file.filename,
        "raw_text": raw_text,
        "skills": profile.get("skills", []),
        "experience": profile.get("experience", []),
        "tools": profile.get("tools", []),
        "education": profile.get("education", []),
        "summary": profile.get("summary", ""),
    })

    stored = get_resume(resume_id)
    return ResumeUploadResponse(
        id=uuid.UUID(stored["id"]),
        filename=stored["filename"],
        skills=stored["skills"],
        experience=stored["experience"],
        tools=stored["tools"],
        education=stored["education"],
        summary=stored["summary"],
        created_at=stored["created_at"],
    )


@router.get("/resume/{resume_id}", response_model=ResumeUploadResponse)
async def get_resume_endpoint(resume_id: str):
    stored = get_resume(resume_id)
    if not stored:
        raise HTTPException(status_code=404, detail="Resume not found.")
    return ResumeUploadResponse(
        id=uuid.UUID(stored["id"]),
        filename=stored["filename"],
        skills=stored["skills"],
        experience=stored["experience"],
        tools=stored["tools"],
        education=stored["education"],
        summary=stored["summary"],
        created_at=stored["created_at"],
    )
