"""
Job Agent: ranks jobs for a candidate. No AI needed, so it's fast and free.

Two signals are combined:
  1. Skill overlap: how many of the job's skills you have
     (required skills count double compared with nice-to-have ones).
  2. TF-IDF + cosine similarity: how similar your whole resume text is
     to the job description, word by word.

     TF-IDF turns each text into a list of numbers, one per word. Words that
     appear often in one text but rarely across all texts get bigger numbers.
     Cosine similarity then measures the angle between two of those lists:
     1.0 = same direction (very similar), 0 = nothing in common.

Final score = 75% skill overlap + 25% text similarity.
"""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from app.data.jobs import JOBS
from app.data.skills import canonical


def _profile_text(profile: dict) -> str:
    parts = [profile.get("summary") or "", profile.get("headline") or ""]
    parts += [s["name"] if isinstance(s, dict) else s for s in profile.get("skills", [])]
    for e in profile.get("experience", []):
        parts += [e.get("title", ""), *e.get("highlights", [])]
    for p in profile.get("projects", []):
        parts += [p.get("name", ""), p.get("description", ""), *p.get("tech", [])]
    return " ".join(str(x) for x in parts if x)


def _job_text(job: dict) -> str:
    return " ".join([job["title"], job["description"], *job["required"], *job["nice"]])


def match_jobs(profile: dict, resume_text: str = "") -> list[dict]:
    have = {(s["name"] if isinstance(s, dict) else s).lower() for s in profile.get("skills", [])}

    # TF-IDF similarity between the candidate and every job
    candidate = _profile_text(profile) + " " + resume_text[:6000]
    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), sublinear_tf=True)
    matrix = vectorizer.fit_transform([candidate, *[_job_text(j) for j in JOBS]])
    sims = cosine_similarity(matrix[0:1], matrix[1:]).flatten()
    top = max(sims.max(), 1e-9)

    results = []
    for job, sim in zip(JOBS, sims):
        req = [canonical(s) for s in job["required"]]
        nice = [canonical(s) for s in job["nice"]]
        req_hit = [s for s in req if s.lower() in have]
        nice_hit = [s for s in nice if s.lower() in have]
        overlap = (2 * len(req_hit) + len(nice_hit)) / (2 * len(req) + len(nice))
        text_score = sim / top  # scale so the most similar job = 1.0
        score = round(100 * (0.75 * overlap + 0.25 * text_score))
        results.append({
            **{k: job[k] for k in ("id", "title", "company", "location", "type", "experience", "salary", "description")},
            "score": score,
            "skill_score": round(100 * overlap),
            "text_score": round(100 * float(sim), 1),
            "have": req_hit + nice_hit,
            "missing_required": [s for s in req if s not in req_hit],
            "missing_nice": [s for s in nice if s not in nice_hit],
        })
    results.sort(key=lambda r: r["score"], reverse=True)
    return results
