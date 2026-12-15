"""
Gap Analysis Agent
──────────────────
Responsibility: Compare user skills against a target role and produce
a ranked skill-gap report.
"""
import logging
import json
from typing import Any, Dict, List
from app.services.llm_service import parse_json_from_llm

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a senior technical recruiter and career coach with deep knowledge of industry skill requirements.
Analyse the candidate's current skills against the requirements of the target role.

Return ONLY valid JSON (no markdown, no extra text) with this structure:
{
  "missing_skills": [
    {"skill": "Skill Name", "importance": "high|medium|low", "reason": "Why this skill matters for the role"}
  ],
  "weak_skills": [
    {"skill": "Skill Name", "importance": "high|medium|low", "reason": "Why improvement is needed"}
  ],
  "recommended_skills": [
    {"skill": "Skill Name", "importance": "high|medium|low", "reason": "Would differentiate the candidate"}
  ],
  "match_percentage": 72.5,
  "analysis_summary": "2-3 sentence actionable summary for the candidate"
}

Rules:
- missing_skills: skills commonly required for the role that are absent from the candidate profile
- weak_skills: skills present but likely needing improvement based on context
- recommended_skills: not strictly required but would strongly differentiate
- match_percentage: realistic 0-100 score reflecting how ready the candidate is
- rank items within each list by importance (high first)
- importance must be exactly "high", "medium", or "low"
"""


class GapAnalysisAgent:
    """Agent that identifies skill gaps between a candidate and a target role."""

    name = "GapAnalysisAgent"

    async def run(self, candidate_skills: List[str], target_role: str,
                  experience: List[Dict] = None) -> Dict[str, Any]:
        logger.info("[GapAnalysisAgent] Analysing gap for role '%s' with %d candidate skills",
                    target_role, len(candidate_skills))

        experience_str = ""
        if experience:
            exp_lines = [f"- {e.get('title', '')} at {e.get('company', '')}: {e.get('description', '')}"
                         for e in experience[:5]]
            experience_str = "\nCandidate experience:\n" + "\n".join(exp_lines)

        user_prompt = (
            f"Target Role: {target_role}\n"
            f"Candidate skills: {json.dumps(candidate_skills)}"
            f"{experience_str}\n\n"
            "Perform a comprehensive skill gap analysis."
        )

        try:
            result = await parse_json_from_llm(SYSTEM_PROMPT, user_prompt)
            result.setdefault("missing_skills", [])
            result.setdefault("weak_skills", [])
            result.setdefault("recommended_skills", [])
            result.setdefault("match_percentage", 0.0)
            result.setdefault("analysis_summary", "")
            logger.info("[GapAnalysisAgent] Gap analysis complete. Match: %.1f%%", result["match_percentage"])
            return result
        except Exception as exc:
            logger.error("[GapAnalysisAgent] Error: %s", exc)
            raise RuntimeError(f"Gap analysis failed: {exc}") from exc
