"""
Letter Agent: writes a cover letter for one job, using only facts from the profile.
Without AI, it fills a simple template so the feature still works.
"""
import json

from app import llm

TONES = {
    "professional": "confident and professional",
    "warm": "warm and enthusiastic, still professional",
    "concise": "short and direct: under 200 words",
}

SYSTEM = """You write cover letters for Indian engineering students and early-career developers.
Rules:
- Use ONLY facts from the candidate profile. Never invent employers, metrics, dates or skills.
- Connect 2-3 specific projects or experiences to what the job needs.
- No clichés like "I am writing to express my interest" or "passionate".
- 3-4 short paragraphs, under 300 words. Plain text only, no markdown.
- Start with "Dear Hiring Team," and end with "Regards," then the candidate's name."""


def _fallback(profile: dict, job: dict) -> str:
    name = profile.get("name") or "[Your name]"
    have = [s["name"] if isinstance(s, dict) else s for s in profile.get("skills", [])]
    overlap = [s for s in job.get("required", []) + job.get("nice", []) if s in have][:4]
    projects = [p.get("name") for p in profile.get("projects", []) if p.get("name")][:2]
    p_line = f" In projects like {' and '.join(projects)}, I" if projects else " I"
    return (
        f"Dear Hiring Team,\n\n"
        f"I'd like to apply for the {job['title']} role at {job['company']}.{p_line} have worked hands-on with "
        f"{', '.join(overlap) if overlap else 'the technologies in your stack'}, which match what this role needs.\n\n"
        f"I enjoy taking features from idea to deployment and learning whatever the problem requires. "
        f"I'd welcome the chance to bring that to your team in {job.get('location', 'your office')}.\n\n"
        f"Thank you for your time.\n\nRegards,\n{name}"
    )


async def write_letter(profile: dict, job: dict, tone: str, notes: str) -> dict:
    slim = {k: profile.get(k) for k in ("name", "headline", "summary", "experience", "projects", "education", "certifications")}
    slim["skills"] = [s["name"] if isinstance(s, dict) else s for s in profile.get("skills", [])]
    user = json.dumps({
        "tone": TONES.get(tone, TONES["professional"]),
        "job": {k: job.get(k) for k in ("title", "company", "location", "description", "required", "nice")},
        "candidate": slim,
        "extra_notes_from_candidate": notes or None,
    })
    text = None
    try:
        text = await llm.chat_text(SYSTEM, user, temperature=0.6)
    except Exception:
        text = None
    if text:
        return {"letter": text, "ai": True}
    return {"letter": _fallback(profile, job), "ai": False}
