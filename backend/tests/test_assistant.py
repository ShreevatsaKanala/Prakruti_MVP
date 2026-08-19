from __future__ import annotations

import json

from app.services.assistant_tools import OPENAI_TOOLS, AnkurToolbelt, dump_json


def test_tool_registry_names_are_unique() -> None:
    names = [item["function"]["name"] for item in OPENAI_TOOLS]
    assert len(names) == len(set(names))
    assert "get_weather" in names
    assert "get_market_price" in names
    assert "explain_prakruti" in names


def test_explain_prakruti_without_user() -> None:
    belt = AnkurToolbelt(db=None, user_id=None, farm_id=None)
    raw = belt.execute("explain_prakruti", {"topic": "dashboard"})
    payload = json.loads(raw)
    assert "dashboard" in payload["explanation"].lower() or payload["topic"] == "dashboard"
    assert "Prakruti" in payload["product"]


def test_unknown_tool_returns_error() -> None:
    belt = AnkurToolbelt(db=None, user_id=None, farm_id=None)
    payload = json.loads(belt.execute("not_a_real_tool", {}))
    assert "error" in payload


def test_unsigned_farm_tool_is_honest() -> None:
    belt = AnkurToolbelt(db=None, user_id=None, farm_id=None)
    payload = json.loads(belt.execute("get_farmer_and_farm", {}))
    assert payload["signed_in"] is False


def test_chat_history_does_not_duplicate_current_message() -> None:
    from app.schemas.chat import ChatTurn
    from app.services.assistant import AssistantService

    svc = AssistantService.__new__(AssistantService)
    messages = svc._seed_messages(
        message="Should I irrigate today?",
        language="en",
        history=[
            ChatTurn(role="user", content="Hello"),
            ChatTurn(role="assistant", content="Namaste"),
            ChatTurn(role="user", content="Should I irrigate today?"),
        ],
        signed_in=True,
    )
    user_turns = [m["content"] for m in messages if m["role"] == "user"]
    assert user_turns == ["Hello", "Should I irrigate today?"]


def test_dump_json_truncates() -> None:
    text = dump_json({"blob": "x" * 8000}, limit=200)
    assert text.endswith("…[truncated]")
    assert len(text) <= 200
