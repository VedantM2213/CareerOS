"""
Application Agent
─────────────────
Responsibility: Generate a tailored, professional cover letter for a
specific job using the candidate's profile.
"""
import logging
import json
from typing import Any, Dict, List, Optional
from app.services.llm_service import call_llm

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an expert career coach and professional writer specialising in job applications.
Your task is to write a compelling, personalised cover letter.

Guidelines:
- Tone should match the requested tone (professional / enthusiastic / concise / creative)
- Open with a strong, attention-grabbing first paragraph
- Reference specific skills and experiences that match the job
- Show genuine interest in the company and role
- Close with a confident call to action
- Length: 3-4 paragraphs (approximately 250-350 words)
- Use [Your Name] as a placeholder for the candidate's name
- Do NOT include placeholders like [Company Address] or [Date] – just the letter body
- Return plain text only – no markdown formatting
"""


class ApplicationAgent:
    """Agent that writes tailored cover letters."""

    name = "ApplicationAgent"

    async def run(
        self,
        candidate_skills: List[str],
        candidate_experience: List[Dict],
        candidate_summary: Optional[str],
        job_title: str,
        company: str,
        job_description: str,
        tone: str = "professional",
        extra_notes: Optional[str] = None,
    ) -> str:
        logger.info("[ApplicationAgent] Generating %s cover letter for '%s' at %s", tone, job_title, company)

        exp_str = ""
        if candidate_experience:
            exp_lines = [
                f"- {e.get('title', '')} at {e.get('company', '')} ({e.get('duration', '')}): {e.get('description', '')}"
                for e in candidate_experience[:4]
            ]
            exp_str = "\n".join(exp_lines)

        user_prompt = f"""Write a {tone} cover letter for this job application.

JOB TITLE: {job_title}
COMPANY: {company}

JOB DESCRIPTION:
{job_description[:1500]}

CANDIDATE PROFILE:
Summary: {candidate_summary or "Experienced professional."}
Skills: {", ".join(candidate_skills[:20])}
Experience:
{exp_str or "N/A"}
{f"Additional notes: {extra_notes}" if extra_notes else ""}

Write the cover letter now."""

        try:
            letter = await call_llm(SYSTEM_PROMPT, user_prompt, temperature=0.7)
            logger.info("[ApplicationAgent] Cover letter generated (%d chars)", len(letter))
            return letter.strip()
        except Exception as exc:
            logger.error("[ApplicationAgent] Error: %s", exc)
            raise RuntimeError(f"Cover letter generation failed: {exc}") from exc
