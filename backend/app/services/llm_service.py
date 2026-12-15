"""
LLM Service – supports Anthropic Claude and OpenAI GPT-4.
Set LLM_PROVIDER=anthropic or openai in your .env file.
Falls back to realistic mock data when no API key is set (demo mode).
"""
import json
import logging
import re
from typing import Any, Dict, List

logger = logging.getLogger(__name__)

# Lazy import settings to avoid circular import issues
def _settings():
    from app.config import get_settings
    return get_settings()


def _clean_json(text: str) -> str:
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    # Some models add a sentence before/after the JSON: keep only the {...} part
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        text = text[start:end + 1]
    return text.strip()


async def call_llm(system_prompt: str, user_prompt: str, temperature: float = 0.2) -> str:
    s = _settings()
    provider = s.llm_provider.lower()
    if provider == "groq" and s.groq_api_key:
        return await _call_groq(system_prompt, user_prompt, temperature)
    elif provider == "anthropic" and s.anthropic_api_key:
        return await _call_anthropic(system_prompt, user_prompt, temperature)
    elif provider == "openai" and s.openai_api_key:
        return await _call_openai(system_prompt, user_prompt, temperature)
    else:
        logger.warning("DEMO MODE: no API key found for LLM_PROVIDER=%s. Returning fake sample data.", provider)
        return await _mock_llm(system_prompt, user_prompt)


async def _call_groq(system: str, user: str, temperature: float) -> str:
    # Groq's API is OpenAI-compatible, so we reuse the OpenAI SDK with Groq's address
    from openai import AsyncOpenAI
    s = _settings()
    client = AsyncOpenAI(api_key=s.groq_api_key, base_url="https://api.groq.com/openai/v1")
    response = await client.chat.completions.create(
        model=s.groq_model,
        temperature=temperature,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    )
    return response.choices[0].message.content


async def _call_anthropic(system: str, user: str, temperature: float) -> str:
    import anthropic
    s = _settings()
    client = anthropic.AsyncAnthropic(api_key=s.anthropic_api_key)
    msg = await client.messages.create(
        model="claude-opus-4-6",
        max_tokens=2048,
        temperature=temperature,
        system=system,
        messages=[{"role": "user", "content": user}],
    )
    return msg.content[0].text


async def _call_openai(system: str, user: str, temperature: float) -> str:
    from openai import AsyncOpenAI
    s = _settings()
    client = AsyncOpenAI(api_key=s.openai_api_key)
    response = await client.chat.completions.create(
        model="gpt-4-turbo-preview",
        temperature=temperature,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
    )
    return response.choices[0].message.content


async def _mock_llm(system: str, user: str) -> str:
    """Realistic mock responses for demo mode (no API key required)."""
    s_lower = system.lower()
    u_lower = user.lower()

    if "extract" in s_lower and "resume" in s_lower:
        return json.dumps({
            "skills": ["Python", "FastAPI", "PostgreSQL", "REST APIs", "Git", "Docker", "SQL", "Linux"],
            "experience": [
                {
                    "title": "Backend Developer",
                    "company": "TechCorp Pvt Ltd",
                    "duration": "2021–2024",
                    "description": "Built and maintained RESTful microservices with FastAPI and PostgreSQL. Led migration of monolith to containerised architecture using Docker."
                },
                {
                    "title": "Junior Software Engineer",
                    "company": "StartupXYZ",
                    "duration": "2020–2021",
                    "description": "Developed internal tools using Python and Flask. Wrote automated test suites achieving 85% code coverage."
                }
            ],
            "tools": ["VS Code", "Docker", "GitHub Actions", "Postman", "Jira", "Nginx"],
            "education": [
                {
                    "degree": "B.Tech Computer Science",
                    "institution": "Mumbai University",
                    "year": "2020",
                    "gpa": "8.4/10"
                }
            ],
            "summary": "Experienced backend developer with 3+ years building scalable Python/FastAPI systems. Strong in database design, REST API development, and containerised deployments. Eager to grow into cloud-native and distributed systems engineering."
        })

    if "gap" in s_lower or "skill gap" in u_lower or "target role" in u_lower:
        return json.dumps({
            "missing_skills": [
                {"skill": "Kubernetes", "importance": "high", "reason": "Core container orchestration tool required for production-scale deployments at most backend roles"},
                {"skill": "Redis", "importance": "high", "reason": "Caching and session management with Redis is a standard expectation for backend engineers"},
                {"skill": "CI/CD Pipelines", "importance": "high", "reason": "Automated deployment pipelines are essential for modern engineering teams"},
                {"skill": "AWS / Cloud Platform", "importance": "medium", "reason": "Cloud infrastructure knowledge (EC2, S3, RDS) is strongly preferred in senior backend roles"}
            ],
            "weak_skills": [
                {"skill": "System Design", "importance": "high", "reason": "Depth in distributed system design (CAP theorem, sharding, message queues) needed for senior levels"},
                {"skill": "Docker (Advanced)", "importance": "medium", "reason": "Basic Docker usage detected; multi-stage builds and Docker Compose orchestration would strengthen profile"}
            ],
            "recommended_skills": [
                {"skill": "GraphQL", "importance": "medium", "reason": "Growing adoption as an API paradigm alongside REST; differentiates your profile"},
                {"skill": "Celery / Task Queues", "importance": "medium", "reason": "Background job processing is a common requirement for backend systems"},
                {"skill": "Terraform", "importance": "low", "reason": "Infrastructure as Code is increasingly valued, especially for DevOps-adjacent backend roles"}
            ],
            "match_percentage": 61.5,
            "analysis_summary": "You have a solid Python and FastAPI foundation that covers roughly 60% of typical backend developer requirements. Your most impactful next steps are: (1) get hands-on with Kubernetes and Redis, (2) deepen system design knowledge, and (3) add CI/CD pipeline experience. These three areas alone would push your match score above 85%."
        })

    if "cover letter" in s_lower:
        return """Dear Hiring Manager,

I am writing to express my enthusiastic interest in this opportunity. With over three years of hands-on experience building production-grade backend systems using Python and FastAPI, I am confident that my technical background and problem-solving approach align strongly with what your team is looking for.

In my current role at TechCorp, I have designed and deployed RESTful microservices handling thousands of daily transactions, optimised complex PostgreSQL queries to reduce response times by 40%, and led a successful migration from a monolithic architecture to containerised microservices using Docker. I take pride in writing clean, well-tested code and collaborating effectively within agile cross-functional teams.

What excites me most about this opportunity is the scale of the engineering challenges your team tackles and the emphasis on building systems that genuinely matter. I am eager to bring my backend expertise while continuing to grow in areas such as Kubernetes, cloud infrastructure, and distributed systems design.

I would welcome the opportunity to discuss how my skills and experience can contribute to your engineering goals.

Thank you for your time and consideration.

Sincerely,
[Your Name]"""

    return "Demo mode response — add your ANTHROPIC_API_KEY or OPENAI_API_KEY in backend/.env for real AI output."


async def parse_json_from_llm(system: str, user: str) -> Dict[str, Any]:
    raw = await call_llm(system, user)
    cleaned = _clean_json(raw)
    return json.loads(cleaned)


async def get_embedding(text: str) -> List[float]:
    """Return embedding vector. Returns zero vector in demo mode."""
    s = _settings()
    if s.openai_api_key:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=s.openai_api_key)
        resp = await client.embeddings.create(model=s.embedding_model, input=text[:8000])
        return resp.data[0].embedding
    return [0.0] * 1536
