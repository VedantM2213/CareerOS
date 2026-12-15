"""
Gap Agent: compares your skills with a target role.

The score itself is calculated with plain rules (so it's the same every time
and easy to explain in an interview):
  core requirement = 3 points, important = 2, bonus = 1
  match % = points you have / total points

The AI (if on) only adds a written summary and a learning roadmap.
For a custom role that isn't in our list, the AI writes the requirements first.
"""
import json
import logging

from app import llm
from app.data.roles import ROLE_BY_ID, ROLES
from app.data.skills import canonical, normalise_list

logger = logging.getLogger("careeros.gap")

WEIGHTS = {"core": 3, "important": 2, "bonus": 1}

REQ_SYSTEM = """You list the skills an Indian fresher/early-career job for a given role usually requires.
Return JSON: {"title": string, "summary": "one sentence", "requirements": [{"label": string, "any": [string], "priority": "core"|"important"|"bonus"}]}
Give 8-12 requirements. "any" lists specific skill names that satisfy the requirement (e.g. ["AWS","Google Cloud","Azure"])."""

PLAN_SYSTEM = """You are a practical career coach for Indian engineering students.
Given a candidate's skills, a target role and their missing skills, return JSON:
{
 "summary": "2-3 sentences: where they stand and the single most valuable next step. Speak to them as 'you'.",
 "roadmap": [{"skill": string, "why": "one sentence on why it matters for this role", "steps": [string, string, string], "project": "one small project idea that uses their existing skills", "weeks": integer}]
}
Cover the 4 most important missing skills, most important first. Steps must be concrete (what to learn, in order). Keep weeks realistic (1-4)."""


def _has(req: dict, have: set[str]) -> str | None:
    for s in req.get("any", []):
        if canonical(s).lower() in have:
            return canonical(s)
    return None


def _score(role: dict, skills: list[str]) -> dict:
    have = {s.lower() for s in skills}
    matched, missing, total, got = [], [], 0, 0
    for req in role["requirements"]:
        w = WEIGHTS.get(req.get("priority", "important"), 2)
        total += w
        hit = _has(req, have)
        item = {"label": req["label"], "priority": req.get("priority", "important"), "options": normalise_list(req.get("any", []))}
        if hit:
            got += w
            matched.append({**item, "via": hit})
        else:
            missing.append(item)
    order = {"core": 0, "important": 1, "bonus": 2}
    missing.sort(key=lambda m: order.get(m["priority"], 1))
    return {"match": round(100 * got / total) if total else 0, "matched": matched, "missing": missing}


def _fallback_plan(missing: list[dict]) -> dict:
    roadmap = []
    for m in missing[:4]:
        skill = m["options"][0] if m["options"] else m["label"]
        roadmap.append({
            "skill": m["label"],
            "why": f"Listed as {'an' if m['priority'] == 'important' else 'a'} {'must-have' if m['priority'] == 'core' else m['priority']} requirement for this role.",
            "steps": [f"Learn the basics of {skill} from its official docs or a short course",
                      f"Rebuild a small feature from one of your projects using {skill}",
                      f"Add {skill} to your resume once you've shipped something with it"],
            "project": f"Add {skill} to an existing project and write about it in the README.",
            "weeks": 2 if m["priority"] != "core" else 3,
        })
    return {"summary": None, "roadmap": roadmap}


async def analyse(profile: dict, role_id: str | None, custom_role: str | None) -> dict:
    skills = [s["name"] if isinstance(s, dict) else s for s in profile.get("skills", [])]

    role = ROLE_BY_ID.get(role_id or "")
    if role is None and custom_role:
        data = None
        try:
            data = await llm.chat_json(REQ_SYSTEM, f"Role: {custom_role}")
        except Exception as exc:
            logger.error("AI role requirements failed: %s", exc)
        if data and data.get("requirements"):
            role = {"id": "custom", "title": data.get("title") or custom_role, "summary": data.get("summary", ""),
                    "requirements": [r for r in data["requirements"] if isinstance(r, dict) and r.get("label")]}
        else:
            # Without AI: pick the closest known role by shared words in the title
            words = set(custom_role.lower().split())
            role = max(ROLES, key=lambda r: len(words & set(r["title"].lower().replace("/", " ").split())))
    if role is None:
        role = ROLES[0]

    result = _score(role, skills)

    plan = None
    if result["missing"]:
        try:
            plan = await llm.chat_json(PLAN_SYSTEM, json.dumps({
                "target_role": role["title"], "candidate_skills": skills,
                "missing": [{"requirement": m["label"], "priority": m["priority"], "options": m["options"]} for m in result["missing"]],
                "projects": [p.get("name") for p in profile.get("projects", [])],
            }), temperature=0.3)
        except Exception as exc:
            logger.error("AI roadmap failed: %s", exc)
    if not plan or not isinstance(plan.get("roadmap"), list):
        plan = _fallback_plan(result["missing"])
        ai = False
    else:
        ai = True

    return {
        "role": {"id": role["id"], "title": role["title"], "summary": role.get("summary", "")},
        **result,
        "summary": plan.get("summary"),
        "roadmap": [r for r in plan["roadmap"] if isinstance(r, dict)][:4],
        "ai": ai,
    }
