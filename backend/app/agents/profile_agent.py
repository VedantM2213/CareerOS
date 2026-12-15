"""
Profile Agent
─────────────
Responsibility: Parse raw resume text → structured profile JSON.
Uses an LLM to extract skills, experience, tools, and education.
"""
import logging
from typing import Any, Dict
from app.services.llm_service import parse_json_from_llm

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert resume parser and career analyst.
Your job is to extract structured information from raw resume text.

Return ONLY valid JSON (no markdown fences, no extra text) in this exact schema:
{
  "skills": ["skill1", "skill2", ...],
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "duration": "Start – End",
      "description": "Brief summary of responsibilities and achievements"
    }
  ],
  "tools": ["tool1", "tool2", ...],
  "education": [
    {
      "degree": "Degree Name",
      "institution": "University/College",
      "year": "Graduation Year",
      "gpa": "GPA if present or null"
    }
  ],
  "summary": "One-paragraph professional summary of the candidate"
}

Rules:
- skills: technical AND soft skills; deduplicate; use standard names (e.g. "Python" not "python3")
- tools: frameworks, platforms, software (VS Code, Docker, etc.)
- experience: list most recent first
- summary: synthesise the candidate's profile in 2-3 sentences
"""


class ProfileAgent:
    """Agent that transforms raw resume text into a structured profile."""

    name = "ProfileAgent"

    async def run(self, resume_text: str) -> Dict[str, Any]:
        logger.info("[ProfileAgent] Extracting structured profile from resume text (%d chars)", len(resume_text))
        user_prompt = f"Extract structured data from the following resume:\n\n{resume_text}"
        try:
            profile = await parse_json_from_llm(SYSTEM_PROMPT, user_prompt)
            # Normalise keys with sensible defaults
            profile.setdefault("skills", [])
            profile.setdefault("experience", [])
            profile.setdefault("tools", [])
            profile.setdefault("education", [])
            profile.setdefault("summary", "")
            logger.info("[ProfileAgent] Extracted %d skills, %d experience entries",
                        len(profile["skills"]), len(profile["experience"]))
            return profile
        except Exception as exc:
            logger.error("[ProfileAgent] Failed to parse LLM response: %s", exc)
            raise RuntimeError(f"Profile extraction failed: {exc}") from exc
