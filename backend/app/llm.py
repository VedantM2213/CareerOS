"""
One small wrapper around the AI model.

Groq and OpenAI use the same API format, so we use the OpenAI library for both
and only change the web address (base_url) and the key.

Every function returns None when no API key is configured, so the agents can
fall back to rule-based results instead of crashing.
"""
import json
import logging
import re
from typing import Any, Optional

from openai import AsyncOpenAI

from app.config import get_settings

logger = logging.getLogger("careeros.llm")


def _client_and_model() -> Optional[tuple[AsyncOpenAI, str]]:
    s = get_settings()
    provider = s.llm_provider.lower().strip()
    if provider == "groq" and s.groq_api_key:
        return AsyncOpenAI(api_key=s.groq_api_key, base_url="https://api.groq.com/openai/v1"), s.groq_model
    if provider == "openai" and s.openai_api_key:
        return AsyncOpenAI(api_key=s.openai_api_key), s.openai_model
    return None


def ai_enabled() -> bool:
    return _client_and_model() is not None


def _extract_json(text: str) -> Any:
    """Pull the {...} object out of a reply, even if the model added extra words."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        text = text[start:end + 1]
    return json.loads(text)


async def chat_text(system: str, user: str, temperature: float = 0.4) -> Optional[str]:
    cm = _client_and_model()
    if cm is None:
        return None
    client, model = cm
    resp = await client.chat.completions.create(
        model=model,
        temperature=temperature,
        messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
    )
    return (resp.choices[0].message.content or "").strip()


async def chat_json(system: str, user: str, temperature: float = 0.1) -> Optional[dict]:
    """Ask the model for a JSON object. Returns None if AI is off or the reply is unusable."""
    cm = _client_and_model()
    if cm is None:
        return None
    client, model = cm
    messages = [{"role": "system", "content": system}, {"role": "user", "content": user}]
    try:
        # JSON mode makes the model return valid JSON only
        resp = await client.chat.completions.create(
            model=model, temperature=temperature, messages=messages,
            response_format={"type": "json_object"},
        )
    except Exception as exc:  # some models don't support JSON mode: retry without it
        logger.warning("JSON mode failed (%s); retrying without it", exc)
        resp = await client.chat.completions.create(model=model, temperature=temperature, messages=messages)
    try:
        data = _extract_json(resp.choices[0].message.content or "")
        return data if isinstance(data, dict) else None
    except Exception as exc:
        logger.error("Could not read JSON from the model: %s", exc)
        return None
