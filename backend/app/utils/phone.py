from __future__ import annotations

import re


def normalize_phone(phone: str) -> str:
    """Normalize phone numbers for consistent OTP storage and lookup."""
    digits = re.sub(r"\D", "", phone.strip())
    if not digits:
        return ""

    if len(digits) == 12 and digits.startswith("91"):
        return digits[2:]
    if len(digits) == 11 and digits.startswith("0"):
        return digits[1:]

    return digits
