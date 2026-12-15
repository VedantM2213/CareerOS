from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from uuid import UUID
from datetime import datetime


# ── Resume Schemas ──────────────────────────────────────────
class ResumeUploadResponse(BaseModel):
    id: UUID
    filename: str
    skills: List[str]
    experience: List[Dict[str, Any]]
    tools: List[str]
    education: List[Dict[str, Any]]
    summary: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ResumeDetail(ResumeUploadResponse):
    raw_text: Optional[str] = None


# ── Skill Gap Schemas ────────────────────────────────────────
class SkillGapRequest(BaseModel):
    resume_id: UUID
    target_role: str


class SkillGapItem(BaseModel):
    skill: str
    importance: str
    reason: str


class SkillGapResponse(BaseModel):
    id: UUID
    resume_id: UUID
    target_role: str
    missing_skills: List[SkillGapItem]
    weak_skills: List[SkillGapItem]
    recommended_skills: List[SkillGapItem]
    match_percentage: float
    analysis_summary: str

    model_config = {"from_attributes": True}


# ── Job Recommendation Schemas ───────────────────────────────
class JobRecommendation(BaseModel):
    id: str
    title: str
    company: str
    location: Optional[str] = None
    description: str
    required_skills: List[str]
    nice_to_have_skills: List[str]
    experience_years: Optional[int] = None
    salary_range: Optional[str] = None
    job_type: str
    match_score: float
    matching_skills: List[str]
    missing_skills: List[str]


class JobRecommendationResponse(BaseModel):
    resume_id: UUID
    jobs: List[JobRecommendation]
    total: int


# ── Cover Letter Schemas ─────────────────────────────────────
class CoverLetterRequest(BaseModel):
    resume_id: UUID
    job_id: UUID
    tone: str = Field(default="professional")
    extra_notes: Optional[str] = None


class CoverLetterResponse(BaseModel):
    id: UUID
    resume_id: UUID
    job_id: UUID
    content: str
    tone: str
    created_at: datetime

    model_config = {"from_attributes": True}
