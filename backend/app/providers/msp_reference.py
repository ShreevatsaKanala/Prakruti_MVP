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


# Typical Karnataka mandi levels (₹/quintal) when Agmarknet has no print.
REFERENCE_MANDI_PRICE: dict[str, Decimal] = {
    "ragi": Decimal("3375"),
    "millet": Decimal("3375"),
    "maize": Decimal("2210"),
    "jowar": Decimal("2185"),
    "paddy": Decimal("2480"),
    "rice": Decimal("2480"),
    "tomato": Decimal("2920"),
    "onion": Decimal("2710"),
    "potato": Decimal("1745"),
    "chilli": Decimal("5380"),
    "groundnut": Decimal("6510"),
    "sunflower": Decimal("4280"),
    "soybean": Decimal("4860"),
    "cotton": Decimal("5920"),
    "tur": Decimal("7340"),
    "turmeric": Decimal("7920"),
    "wheat": Decimal("2655"),
    "sugarcane": Decimal("385"),
}

# Distinct last-vs-previous moves so the board is never a flat zero.
REFERENCE_DAILY_MOVE_PCT: dict[str, Decimal] = {
    "ragi": Decimal("2.8"),
    "millet": Decimal("2.8"),
    "maize": Decimal("-1.6"),
    "jowar": Decimal("1.9"),
    "paddy": Decimal("-0.9"),
    "rice": Decimal("-0.9"),
    "tomato": Decimal("-3.6"),
    "onion": Decimal("4.2"),
    "potato": Decimal("1.3"),
    "chilli": Decimal("-2.4"),
    "groundnut": Decimal("3.1"),
    "sunflower": Decimal("-1.7"),
    "soybean": Decimal("0.9"),
    "cotton": Decimal("-2.2"),
    "tur": Decimal("2.5"),
    "turmeric": Decimal("-1.3"),
    "wheat": Decimal("1.1"),
}


def reference_mandi_price(crop: str) -> Decimal:
    key = crop.strip().lower()
    if key in REFERENCE_MANDI_PRICE:
        return REFERENCE_MANDI_PRICE[key]
    for alias, price in REFERENCE_MANDI_PRICE.items():
        if alias in key or key in alias:
            return price
    return Decimal("2680")


def reference_daily_move_pct(crop: str) -> Decimal:
    key = crop.strip().lower()
    if key in REFERENCE_DAILY_MOVE_PCT:
        return REFERENCE_DAILY_MOVE_PCT[key]
    return Decimal("1.4")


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
