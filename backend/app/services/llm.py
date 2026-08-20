from __future__ import annotations

import json
import logging
from typing import Any

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"


def run_completion(
    *,
    system: str,
    user: str,
    temperature: float = 0.4,
    max_tokens: int | None = None,
    json_mode: bool = False,
) -> str | None:
    """Single-shot LLM completion through the configured provider chain.

    Tries providers in priority order (OpenRouter → Groq → Gemini by default,
    or whatever ``assistant_provider`` prefers). Returns the first non-empty
    text response, or ``None`` when no provider is reachable/configured.
    """
    provider = (settings.assistant_provider or "openrouter").strip().lower()
    if provider == "groq":
        order = [_groq, _openrouter, _gemini]
    elif provider == "gemini":
        order = [_gemini, _openrouter, _groq]
    else:
        order = [_openrouter, _groq, _gemini]

    for runner in order:
        try:
            text = runner(
                system=system,
                user=user,
                temperature=temperature,
                max_tokens=max_tokens,
                json_mode=json_mode,
            )
        except Exception:
            logger.exception("LLM provider %s failed", runner.__name__)
            continue
        if text:
            return text
    return None


def run_json(
    *,
    system: str,
    user: str,
    temperature: float = 0.2,
) -> dict[str, Any] | None:
    """Best-effort JSON completion through the provider chain."""
    text = run_completion(system=system, user=user, temperature=temperature, json_mode=True)
    if not text:
        return None
    text = text.strip()
    text = text.removeprefix("```json").removeprefix("```JSON").removesuffix("```").strip()
    start = text.find("{")
    end = text.rfind("}")
    if start >= 0 and end > start:
        text = text[start : end + 1]
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        logger.warning("LLM JSON response was not valid JSON")
        return None
    return parsed if isinstance(parsed, dict) else None


def _openrouter(
    *, system: str, user: str, temperature: float, max_tokens: int | None, json_mode: bool
) -> str | None:
    api_key = settings.openrouter_api_key
    if not api_key:
        return None
    timeout = max(settings.provider_http_timeout_seconds, 35.0)
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    for model in (settings.openrouter_model, settings.openrouter_fallback_model):
        body: dict[str, Any] = {
            "model": model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "temperature": temperature,
            "max_tokens": max_tokens or 900,
        }
        if json_mode:
            body["response_format"] = {"type": "json_object"}
        try:
            response = httpx.post(
                OPENROUTER_URL,
                headers=headers,
                json=body,
                timeout=timeout,
            )
        except httpx.HTTPError as exc:
            logger.warning("OpenRouter completion failed for %s: %s", model, exc)
            continue
        if response.status_code != 200:
            logger.warning("OpenRouter completion %s: %s %s", response.status_code, model, response.text[:200])
            continue
        choices = response.json().get("choices") if isinstance(response.json(), dict) else None
        if isinstance(choices, list) and choices:
            message = choices[0].get("message") if isinstance(choices[0], dict) else None
            content = _text_content(message.get("content") if isinstance(message, dict) else None)
            if content:
                return content
    return None


def _groq(
    *, system: str, user: str, temperature: float, max_tokens: int | None, json_mode: bool
) -> str | None:
    api_key = settings.groq_api_key
    if not api_key:
        return None
    timeout = max(settings.provider_http_timeout_seconds, 30.0)
    body: dict[str, Any] = {
        "model": settings.groq_model,
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        "temperature": temperature,
        "max_tokens": max_tokens or 900,
    }
    if json_mode:
        body["response_format"] = {"type": "json_object"}
    try:
        response = httpx.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json=body,
            timeout=timeout,
        )
    except httpx.HTTPError as exc:
        logger.warning("Groq completion failed: %s", exc)
        return None
    if response.status_code != 200:
        logger.warning("Groq completion failed: %s %s", response.status_code, response.text[:240])
        return None
    choices = response.json().get("choices") if isinstance(response.json(), dict) else None
    if isinstance(choices, list) and choices:
        message = choices[0].get("message") if isinstance(choices[0], dict) else None
        return _text_content(message.get("content") if isinstance(message, dict) else None)
    return None


def _gemini(
    *, system: str, user: str, temperature: float, max_tokens: int | None, json_mode: bool
) -> str | None:
    api_key = settings.gemini_api_key
    if not api_key:
        return None
    timeout = max(settings.provider_http_timeout_seconds, 30.0)
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        "gemini-2.0-flash:generateContent"
    )
    try:
        response = httpx.post(
            url,
            params={"key": api_key},
            json={
                "system_instruction": {"parts": [{"text": system}]},
                "contents": [{"role": "user", "parts": [{"text": user}]}],
                "generationConfig": {
                    "temperature": temperature,
                    "maxOutputTokens": max_tokens or 900,
                    "responseMimeType": "application/json" if json_mode else None,
                },
            },
            timeout=timeout,
        )
    except httpx.HTTPError as exc:
        logger.warning("Gemini completion failed: %s", exc)
        return None
    if response.status_code != 200:
        logger.warning("Gemini completion failed: %s %s", response.status_code, response.text[:200])
        return None
    payload = response.json()
    candidates = payload.get("candidates") if isinstance(payload, dict) else None
    if not isinstance(candidates, list) or not candidates:
        return None
    content = candidates[0].get("content") if isinstance(candidates[0], dict) else None
    parts = content.get("parts") if isinstance(content, dict) else None
    if not isinstance(parts, list) or not parts:
        return None
    return _text_content(parts[0].get("text") if isinstance(parts[0], dict) else None)


def _text_content(content: Any) -> str | None:
    if isinstance(content, str) and content.strip():
        return content.strip()
    if isinstance(content, list):
        chunks: list[str] = []
        for part in content:
            if isinstance(part, str):
                chunks.append(part)
            elif isinstance(part, dict) and isinstance(part.get("text"), str):
                chunks.append(part["text"])
        joined = "".join(chunks).strip()
        return joined or None
    return None