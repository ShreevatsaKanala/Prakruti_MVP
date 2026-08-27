from __future__ import annotations

import json
import logging
from typing import Any
from uuid import UUID

import httpx
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.schemas.chat import ChatResponse, ChatTurn
from app.services.assistant_tools import (
    OPENAI_TOOLS,
    AnkurToolbelt,
    gemini_function_declarations,
)

logger = logging.getLogger(__name__)
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MAX_AGENT_ROUNDS = 5


class AssistantService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def chat(
        self,
        *,
        message: str,
        farm_id: UUID | None,
        user_id: UUID | None,
        language: str = "en",
        history: list[ChatTurn] | None = None,
        conversation_id: UUID | None = None,
    ) -> ChatResponse:
        if farm_id is not None and user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required for farm context")

        tools = AnkurToolbelt(self.db, user_id=user_id, farm_id=farm_id)
        messages = self._seed_messages(
            message=message,
            language=language,
            history=history or [],
            signed_in=user_id is not None,
        )

        conversation: Any = None
        if user_id is not None:
            from app.repositories.chat import ChatHistoryRepository
            from app.repositories.farms import FarmRepository

            chat_repo = ChatHistoryRepository(self.db)
            if conversation_id is not None:
                conversation = chat_repo.get_for_user(conversation_id=conversation_id, user_id=user_id)
            if conversation is None:
                resolved_farm = farm_id
                if resolved_farm is None:
                    farms = FarmRepository(self.db).list_for_user(user_id=user_id)
                    resolved_farm = farms[0].id if farms else None
                title = (message.strip().splitlines() or [""])[0][:80] or "Conversation"
                conversation = chat_repo.create(
                    user_id=user_id,
                    farm_id=resolved_farm,
                    title=title,
                )
            chat_repo.add_message(conversation, role="user", content=message.strip()[:4000])

        llm_text = self._run_agent(messages=messages, tools=tools)
        if llm_text:
            response = ChatResponse(text=llm_text, source="llm")
        else:
            fallback = self._offline_reply(message, language, signed_in=user_id is not None)
            response = ChatResponse(text=fallback, source="template")

        if conversation is not None:
            chat_repo.add_message(conversation, role="assistant", content=response.text[:4000])
            try:
                self.db.commit()
            except (IntegrityError, OperationalError):
                self.db.rollback()
                logger.exception("Failed to persist chat messages")
                # Don't silently swallow — log and still return the response
                # so the user sees the reply, but the conversation may not persist
            response.conversation_id = conversation.id
            response.conversation_title = conversation.title
        return response

    def _seed_messages(
        self,
        *,
        message: str,
        language: str,
        history: list[ChatTurn],
        signed_in: bool,
    ) -> list[dict[str, Any]]:
        messages: list[dict[str, Any]] = [{"role": "system", "content": self._system_prompt(language, signed_in)}]
        current = message.strip()[:2000]
        for turn in history[-12:]:
            role = turn.role if turn.role in {"user", "assistant"} else "user"
            content = (turn.content or "").strip()[:1500]
            if content:
                messages.append({"role": role, "content": content})
        if len(messages) > 1:
            last = messages[-1]
            if last.get("role") == "user" and last.get("content") == current:
                messages.pop()
        messages.append({"role": "user", "content": current})
        return messages

    def _system_prompt(self, language: str, signed_in: bool) -> str:
        language_rule = (
            "Reply entirely in Kannada script (ಕನ್ನಡ). Do not answer in English except crop names farmers already use."
            if language == "kn"
            else "Reply in clear English."
        )
        identity = (
            "The farmer is signed in."
            if signed_in
            else "The farmer is not signed in — you can still answer general questions and explain Prakruti, but live farm tools need login."
        )
        return (
            "You are Ankur, Prakruti's farm agent. You help with any farming, weather, market, crop, input, "
            "credit, contract, diagnosis, or in-app question.\n"
            f"{language_rule}\n"
            f"{identity}\n"
            "You have tools that read LIVE data from this farmer's Prakruti account. "
            "For weather, mandi prices, recommendations, AQI, flood, NDVI, diagnosis, credit, dealers, "
            "contracts, or farm profile — CALL THE TOOL before answering. You may call several tools.\n"
            "Never invent a mandi price, temperature, NDVI, or recommendation score. "
            "If a tool returns available=false or missing fields, say the live figure is not on file and suggest "
            "the matching Prakruti screen.\n"
            "You MAY use general agronomy knowledge (how to grow a crop, pest symptoms, irrigation practice) "
            "when tools are not needed. Be practical and concise (usually under 160 words). "
            "When explaining the product, use explain_prakruti.\n"
            "Be honest about data provenance: if a tool result is marked unavailable, estimated, or sample, "
            "say so (e.g. 'live mandi price is not available right now', 'this is a reference value'). "
            "Never present unavailable, estimated, or sample figures as live readings."
        )

    def _run_agent(self, *, messages: list[dict[str, Any]], tools: AnkurToolbelt) -> str | None:
        provider = (settings.assistant_provider or "openrouter").strip().lower()
        order = {
            "groq": [self._groq_round, self._openrouter_round, self._gemini_round],
            "gemini": [self._gemini_round, self._openrouter_round, self._groq_round],
        }.get(provider, [self._openrouter_round, self._groq_round, self._gemini_round])

        for runner in order:
            try:
                text = runner(messages=list(messages), tools=tools)
            except Exception:
                logger.exception("Ankur provider %s failed", runner.__name__)
                continue
            if text:
                return text
        return None

    def _groq_round(self, *, messages: list[dict[str, Any]], tools: AnkurToolbelt) -> str | None:
        api_key = settings.groq_api_key
        if not api_key:
            return None
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        timeout = max(settings.provider_http_timeout_seconds, 30.0)
        for _ in range(MAX_AGENT_ROUNDS):
            try:
                response = httpx.post(
                    url,
                    headers=headers,
                    json={
                        "model": settings.groq_model,
                        "messages": messages,
                        "tools": OPENAI_TOOLS,
                        "tool_choice": "auto",
                        "temperature": 0.3,
                    },
                    timeout=timeout,
                )
            except httpx.HTTPError as exc:
                logger.warning("Groq request failed: %s", exc)
                return None
            if response.status_code != 200:
                logger.warning("Groq agent failed: %s %s", response.status_code, response.text[:240])
                return None
            message = _openai_message(response.json())
            if message is None:
                return None
            calls = message.get("tool_calls") if isinstance(message.get("tool_calls"), list) else []
            if calls:
                messages.append(_assistant_tool_message(message))
                messages.extend(_tool_followups(tools, calls))
                continue
            return _text_content(message.get("content"))
        return None

    def _openrouter_round(self, *, messages: list[dict[str, Any]], tools: AnkurToolbelt) -> str | None:
        api_key = settings.openrouter_api_key
        if not api_key:
            return None
        timeout = max(settings.provider_http_timeout_seconds, 35.0)
        headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
        working = list(messages)
        for model in (settings.openrouter_model, settings.openrouter_fallback_model):
            round_messages = list(working)
            for _ in range(MAX_AGENT_ROUNDS):
                try:
                    response = httpx.post(
                        OPENROUTER_URL,
                        headers=headers,
                        json={
                            "model": model,
                            "messages": round_messages,
                            "tools": OPENAI_TOOLS,
                            "tool_choice": "auto",
                            "temperature": 0.3,
                        },
                        timeout=timeout,
                    )
                except httpx.HTTPError as exc:
                    logger.warning("OpenRouter request failed for %s: %s", model, exc)
                    break
                if response.status_code != 200:
                    logger.warning(
                        "OpenRouter model %s failed: %s %s",
                        model,
                        response.status_code,
                        response.text[:200],
                    )
                    break
                message = _openai_message(response.json())
                if message is None:
                    break
                calls = message.get("tool_calls") if isinstance(message.get("tool_calls"), list) else []
                if calls:
                    round_messages.append(_assistant_tool_message(message))
                    round_messages.extend(_tool_followups(tools, calls))
                    continue
                text = _text_content(message.get("content"))
                if text:
                    return text
                break
        return None

    def _gemini_round(self, *, messages: list[dict[str, Any]], tools: AnkurToolbelt) -> str | None:
        api_key = settings.gemini_api_key
        if not api_key:
            return None
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.0-flash:generateContent?key={api_key}"
        )
        system = next((m["content"] for m in messages if m.get("role") == "system"), "")
        contents = _to_gemini_contents([m for m in messages if m.get("role") != "system"])
        timeout = max(settings.provider_http_timeout_seconds, 30.0)
        body_tools = {"functionDeclarations": gemini_function_declarations()}
        for _ in range(MAX_AGENT_ROUNDS):
            try:
                response = httpx.post(
                    url,
                    json={
                        "system_instruction": {"parts": [{"text": system}]},
                        "contents": contents,
                        "tools": [body_tools],
                    },
                    timeout=timeout,
                )
            except httpx.HTTPError as exc:
                logger.warning("Gemini request failed: %s", exc)
                return None
            if response.status_code != 200:
                logger.warning("Gemini failed: %s %s", response.status_code, response.text[:200])
                return None
            payload = response.json()
            candidates = payload.get("candidates") if isinstance(payload, dict) else None
            if not isinstance(candidates, list) or not candidates:
                return None
            content = candidates[0].get("content") if isinstance(candidates[0], dict) else None
            parts = content.get("parts") if isinstance(content, dict) else None
            if not isinstance(parts, list) or not parts:
                return None
            function_calls = [p.get("functionCall") for p in parts if isinstance(p, dict) and p.get("functionCall")]
            if function_calls:
                contents.append({"role": "model", "parts": parts})
                tool_parts = []
                for call in function_calls:
                    name = str(call.get("name") or "")
                    args = call.get("args") if isinstance(call.get("args"), dict) else {}
                    result_text = tools.execute(name, args)
                    try:
                        result_obj = json.loads(result_text)
                    except json.JSONDecodeError:
                        result_obj = {"result": result_text}
                    payload_obj = result_obj if isinstance(result_obj, dict) else {"result": result_obj}
                    tool_parts.append({"functionResponse": {"name": name, "response": payload_obj}})
                contents.append({"role": "user", "parts": tool_parts})
                continue
            text = parts[0].get("text") if isinstance(parts[0], dict) else None
            return text.strip() if isinstance(text, str) and text.strip() else None
        return None

    def _offline_reply(self, prompt: str, language: str, *, signed_in: bool) -> str:
        kn = language == "kn"
        if not signed_in:
            return (
                "ನಾನು ಅಂಕುರ. ಹವಾಮಾನ, ಮಂಡಿ ಬೆಲೆ ಮತ್ತು ಶಿಫಾರಸುಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ — ದಯವಿಟ್ಟು ಸೈನ್ ಇನ್ ಮಾಡಿ."
                if kn
                else "I'm Ankur. Sign in so I can read your farm weather, mandi prices, and recommendations."
            )
        q = prompt.lower()
        if "price" in q or "ಬೆಲೆ" in prompt:
            return (
                "ಮಂಡಿ ಬೆಲೆಗೆ ಮಾರುಕಟ್ಟೆ ಪುಟ ತೆರೆಯಿರಿ. ನಾನು ಈಗ ಲೈವ್ ಸಂಪರ್ಕವಿಲ್ಲ."
                if kn
                else "Open Market for the latest Agmarknet print. I couldn't reach the live assistant just now."
            )
        if "weather" in q or "ಹವಾಮಾನ" in prompt or "rain" in q:
            return (
                "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನ ಹವಾಮಾನ ವಿಭಾಗ ನೋಡಿ."
                if kn
                else "Check the Weather panel on your dashboard. I'll use live station data again in a moment."
            )
        return (
            "ಹವಾಮಾನ, ಮಾರುಕಟ್ಟೆ, ಶಿಫಾರಸು, ಡಯಾಗ್ನೋಸ್, ಕಾಂಟ್ರಾಕ್ಟ್ ಮತ್ತು ಕ್ರೆಡಿಟ್ ಬಗ್ಗೆ ಕೇಳಿ."
            if kn
            else "Ask me about your weather, mandi prices, crop recommendation, diagnosis, contracts, credit, or any Prakruti screen."
        )


def _openai_message(payload: object) -> dict[str, Any] | None:
    if not isinstance(payload, dict):
        return None
    choices = payload.get("choices")
    if not isinstance(choices, list) or not choices:
        return None
    message = choices[0].get("message") if isinstance(choices[0], dict) else None
    return message if isinstance(message, dict) else None


def _text_content(content: object) -> str | None:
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


def _assistant_tool_message(message: dict[str, Any]) -> dict[str, Any]:
    """Keep only OpenAI-compatible fields so Groq/OpenRouter accept the follow-up round."""
    content = message.get("content")
    out: dict[str, Any] = {
        "role": "assistant",
        "content": content if isinstance(content, str) else None,
    }
    raw_calls = message.get("tool_calls")
    if not isinstance(raw_calls, list):
        return out
    cleaned: list[dict[str, Any]] = []
    for call in raw_calls:
        if not isinstance(call, dict):
            continue
        fn = call.get("function") if isinstance(call.get("function"), dict) else {}
        args = fn.get("arguments", "{}")
        if isinstance(args, dict):
            args = json.dumps(args)
        cleaned.append(
            {
                "id": str(call.get("id") or ""),
                "type": "function",
                "function": {
                    "name": str(fn.get("name") or ""),
                    "arguments": args if isinstance(args, str) else "{}",
                },
            }
        )
    if cleaned:
        out["tool_calls"] = cleaned
    return out


def _tool_followups(tools: AnkurToolbelt, calls: list[Any]) -> list[dict[str, Any]]:
    followups: list[dict[str, Any]] = []
    for call in calls:
        if not isinstance(call, dict):
            continue
        fn = call.get("function") if isinstance(call.get("function"), dict) else {}
        name = str(fn.get("name") or "")
        raw_args = fn.get("arguments") or "{}"
        if isinstance(raw_args, dict):
            args = raw_args
        else:
            try:
                parsed = json.loads(raw_args) if isinstance(raw_args, str) else {}
                args = parsed if isinstance(parsed, dict) else {}
            except json.JSONDecodeError:
                args = {}
        result = tools.execute(name, args)
        followups.append(
            {
                "role": "tool",
                "tool_call_id": str(call.get("id") or name),
                "content": result,
            }
        )
    return followups


def _to_gemini_contents(messages: list[dict[str, Any]]) -> list[dict[str, Any]]:
    contents: list[dict[str, Any]] = []
    for message in messages:
        role = message.get("role")
        if role == "assistant":
            gemini_role = "model"
        elif role in {"user", "tool"}:
            gemini_role = "user"
        else:
            continue
        text = _text_content(message.get("content")) or ""
        if text:
            contents.append({"role": gemini_role, "parts": [{"text": text}]})
    return contents
