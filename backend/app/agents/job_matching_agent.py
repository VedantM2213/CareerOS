"""
Job Matching Agent
──────────────────
Responsibility: Score and rank job postings against a candidate's profile
using semantic skill overlap and keyword matching.
Falls back to skill-overlap scoring when embeddings are unavailable.
"""
import logging
import math
from typing import Any, Dict, List
from uuid import UUID
from app.services.llm_service import get_embedding

logger = logging.getLogger(__name__)


def _cosine_similarity(a: List[float], b: List[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    mag_a = math.sqrt(sum(x * x for x in a))
    mag_b = math.sqrt(sum(x * x for x in b))
    if mag_a == 0 or mag_b == 0:
        return 0.0
    return dot / (mag_a * mag_b)


def _skill_overlap_score(candidate_skills: List[str], job_skills: List[str]) -> float:
    """Simple Jaccard-like overlap score as fallback."""
    if not job_skills:
        return 0.0
    c_lower = {s.lower() for s in candidate_skills}
    j_lower = {s.lower() for s in job_skills}
    matches = c_lower & j_lower
    return len(matches) / len(j_lower)


class JobMatchingAgent:
    """Agent that ranks job postings by match score against a candidate's profile."""

    name = "JobMatchingAgent"

    async def run(
        self,
        candidate_skills: List[str],
        candidate_embedding: List[float],
        jobs: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        logger.info("[JobMatchingAgent] Scoring %d jobs against candidate profile", len(jobs))

        scored_jobs = []
        use_embeddings = candidate_embedding and any(v != 0.0 for v in candidate_embedding)

        for job in jobs:
            # ── Embedding similarity (if available) ─────────────────────────
            emb_score = 0.0
            if use_embeddings and job.get("embedding"):
                job_emb = job["embedding"]
                if isinstance(job_emb, list) and len(job_emb) == len(candidate_embedding):
                    emb_score = _cosine_similarity(candidate_embedding, job_emb)

            # ── Skill overlap ────────────────────────────────────────────────
            required = job.get("required_skills", [])
            nice = job.get("nice_to_have_skills", [])
            required_score = _skill_overlap_score(candidate_skills, required)
            nice_score = _skill_overlap_score(candidate_skills, nice)
            skill_score = required_score * 0.8 + nice_score * 0.2

            # ── Combined score ───────────────────────────────────────────────
            if use_embeddings:
                final_score = emb_score * 0.5 + skill_score * 0.5
            else:
                final_score = skill_score

            # ── Skill breakdown ──────────────────────────────────────────────
            c_lower = {s.lower(): s for s in candidate_skills}
            matching = [s for s in required if s.lower() in c_lower]
            missing = [s for s in required if s.lower() not in c_lower]

            job_result = {
                "id": str(job.get("id", "")),
                "title": job["title"],
                "company": job["company"],
                "location": job.get("location"),
                "description": job["description"],
                "required_skills": required,
                "nice_to_have_skills": nice,
                "experience_years": job.get("experience_years"),
                "salary_range": job.get("salary_range"),
                "job_type": job.get("job_type", "Full-time"),
                "match_score": round(final_score * 100, 1),
                "matching_skills": matching,
                "missing_skills": missing,
            }
            scored_jobs.append(job_result)

        # Sort descending by match_score
        scored_jobs.sort(key=lambda j: j["match_score"], reverse=True)
        logger.info("[JobMatchingAgent] Top match: '%s' @ %.1f%%",
                    scored_jobs[0]["title"] if scored_jobs else "N/A",
                    scored_jobs[0]["match_score"] if scored_jobs else 0)
        return scored_jobs
