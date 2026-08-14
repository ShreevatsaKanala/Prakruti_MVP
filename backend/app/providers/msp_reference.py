"""Reference MSP values for Indian crops (₹/quintal). Used when live mandi data has no MSP."""

from __future__ import annotations

from decimal import Decimal

REFERENCE_MSP: dict[str, Decimal] = {
    "paddy": Decimal("2300"),
    "maize": Decimal("2090"),
    "cotton": Decimal("6620"),
    "groundnut": Decimal("6377"),
    "millet": Decimal("2800"),
    "ragi": Decimal("2800"),
    "pulses": Decimal("6400"),
    "tur": Decimal("6400"),
    "vegetables": Decimal("0"),
    "tomato": Decimal("0"),
    "onion": Decimal("0"),
    "potato": Decimal("0"),
    "sugarcane": Decimal("340"),
    "sunflower": Decimal("6760"),
    "chilli": Decimal("0"),
}


def reference_msp_for_crop(crop: str) -> tuple[Decimal | None, str]:
    key = crop.strip().lower()
    value = REFERENCE_MSP.get(key)
    if value is None:
        for alias, msp in REFERENCE_MSP.items():
            if alias in key or key in alias:
                return msp, "estimated"
        return None, "estimated"
    if value <= 0:
        return None, "estimated"
    return value, "estimated"
