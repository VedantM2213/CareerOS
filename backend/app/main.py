"""
CareerOS API.

The API is "stateless": it doesn't store your resume. The website keeps your
profile in the browser and sends it with each request. That means nothing is
lost when the free Render server goes to sleep and restarts.

Endpoints:
  GET  /health                 is the server up? is AI on?
  GET  /api/roles              target roles for gap analysis
  POST /api/resume             upload a PDF -> profile
  POST /api/gap                profile + role -> skill gaps and roadmap
  POST /api/jobs               profile -> ranked job matches
  POST /api/cover-letter       profile + job -> cover letter
"""
import io
import logging
from typing import Any, Literal, Optional

import pdfplumber
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app import llm
from app.agents.gap_agent import analyse
from app.agents.job_agent import match_jobs
from app.agents.letter_agent import write_letter
from app.agents.profile_agent import build_profile
from app.config import get_settings
from app.data.jobs import JOB_BY_ID
from app.data.roles import ROLES

logging.basicConfig(level=logging.INFO, format="[%(name)s] %(message)s")
log = logging.getLogger("careeros")

app = FastAPI(title="CareerOS API", version="2.0.0")

origins = [o.strip() for o in get_settings().allowed_origins.split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins or ["*"], allow_methods=["*"], allow_headers=["*"])

MAX_PDF_BYTES = 5 * 1024 * 1024


# ── Request shapes ────────────────────────────────────────────────────────────
class GapRequest(BaseModel):
    profile: dict[str, Any]
    role_id: Optional[str] = None
    custom_role: Optional[str] = Field(default=None, max_length=80)


class JobsRequest(BaseModel):
    profile: dict[str, Any]
    resume_text: str = ""


class LetterRequest(BaseModel):
    profile: dict[str, Any]
    job_id: str
    tone: Literal["professional", "warm", "concise"] = "professional"
    notes: str = Field(default="", max_length=600)


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"name": "CareerOS API", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok", "ai": llm.ai_enabled(), "provider": get_settings().llm_provider}


@app.get("/api/roles")
def roles():
    return [{"id": r["id"], "title": r["title"], "summary": r["summary"]} for r in ROLES]


@app.post("/api/resume")
async def upload_resume(file: UploadFile = File(...)):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(400, "Upload a PDF file. Word documents and images aren't supported yet.")
    data = await file.read()
    if len(data) > MAX_PDF_BYTES:
        raise HTTPException(413, "That PDF is over 5 MB. Export a smaller version and try again.")

    try:
        with pdfplumber.open(io.BytesIO(data)) as pdf:
            text = "\n".join((page.extract_text() or "") for page in pdf.pages[:6])
    except Exception:
        raise HTTPException(422, "This file couldn't be read as a PDF. Re-export it and try again.")
    if len(text.strip()) < 80:
        raise HTTPException(422, "No text found in this PDF. If it's a scanned image, export your resume from Word or Google Docs instead.")

    profile = await build_profile(text)
    log.info("Parsed %s: %d skills (ai=%s)", file.filename, len(profile["skills"]), profile["ai"])
    return {"filename": file.filename, "text": text, "profile": profile}


@app.post("/api/gap")
async def gap(req: GapRequest):
    if not req.role_id and not (req.custom_role or "").strip():
        raise HTTPException(400, "Choose a target role or type one in.")
    return await analyse(req.profile, req.role_id, (req.custom_role or "").strip() or None)


@app.post("/api/jobs")
def jobs(req: JobsRequest):
    return match_jobs(req.profile, req.resume_text)


@app.post("/api/cover-letter")
async def cover_letter(req: LetterRequest):
    job = JOB_BY_ID.get(req.job_id)
    if job is None:
        raise HTTPException(404, "That job isn't in the list any more. Refresh your matches and pick again.")
    result = await write_letter(req.profile, job, req.tone, req.notes)
    return {**result, "job": {"id": job["id"], "title": job["title"], "company": job["company"]}}
