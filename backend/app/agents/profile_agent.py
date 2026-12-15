"""
Profile Agent: resume text -> structured profile.

Step 1 (always): find skills with the skill dictionary, so results are grounded
in what the resume actually says.
Step 2 (if AI is on): ask the model for name, experience, projects, education
and any extra skills, then merge with step 1.
"""
import logging
import re

from app import llm
from app.data.skills import CATEGORIES, category_of, find_skills, normalise_list

logger = logging.getLogger("careeros.profile")

SYSTEM = """You read resumes and return facts as JSON. Use ONLY information written in the resume.
Never invent companies, dates, numbers or skills. If something is missing, use null or [].

Return exactly this JSON shape:
{
  "name": string|null,
  "email": string|null,
  "location": string|null,
  "headline": "a 6-10 word description of who they are, e.g. 'Final-year computer engineering student and full-stack developer'",
  "summary": "2-3 sentences summarising the candidate, written in third person, based only on the resume",
  "skills": [string],
  "experience": [{"title": string, "company": string, "duration": string|null, "highlights": [string]}],
  "projects": [{"name": string, "description": string, "tech": [string]}],
  "education": [{"degree": string, "institution": string, "year": string|null, "score": string|null}],
  "certifications": [string]
}
Rules: include internships in experience. Keep highlights short (max 3 per role). skills = every technical skill, tool and framework mentioned anywhere."""

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")


def _radar(skills: list[str]) -> dict[str, int]:
    """Score 0-100 per category: each skill adds 15 points, capped at 100."""
    counts = {c: 0 for c in CATEGORIES}
    for s in skills:
        counts[category_of(s)] = counts.get(category_of(s), 0) + 1
    return {c: min(100, n * 15) for c, n in counts.items()}


def _fallback(text: str, skills: list[str]) -> dict:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    email = EMAIL_RE.search(text)
    return {
        "name": lines[0] if lines and len(lines[0]) < 50 else None,
        "email": email.group(0) if email else None,
        "location": None,
        "headline": None,
        "summary": None,
        "experience": [],
        "projects": [],
        "education": [],
        "certifications": [],
    }


async def build_profile(text: str) -> dict:
    found = find_skills(text)
    data = None
    try:
        data = await llm.chat_json(SYSTEM, f"Resume:\n\n{text[:15000]}")
    except Exception as exc:
        logger.error("AI profile extraction failed: %s", exc)

    base = data if data else _fallback(text, found)
    ai_skills = (base.get("skills") or []) if data else []

    # Merge AI skills with dictionary matches. Keep an AI skill only if it's
    # short and actually written in the resume, so the AI can't invent skills.
    lower_text = text.lower()
    ai_kept = [s for s in ai_skills if isinstance(s, str) and len(s) <= 40 and s.lower() in lower_text]
    skills = normalise_list([*found, *ai_kept])

    profile = {
        "name": base.get("name"),
        "email": base.get("email"),
        "location": base.get("location"),
        "headline": base.get("headline"),
        "summary": base.get("summary"),
        "skills": [{"name": s, "category": category_of(s)} for s in skills],
        "experience": [e for e in (base.get("experience") or []) if isinstance(e, dict)],
        "projects": [p for p in (base.get("projects") or []) if isinstance(p, dict)],
        "education": [e for e in (base.get("education") or []) if isinstance(e, dict)],
        "certifications": [c for c in (base.get("certifications") or []) if isinstance(c, str)],
        "radar": _radar(skills),
        "ai": data is not None,
    }
    for p in profile["projects"]:
        p["tech"] = normalise_list(p.get("tech") or [])
    return profile
