"""Reference MSP values for Indian crops (₹/quintal).

PROVENANCE: REFERENCE data — static Government of India support prices.
Season: Kharif Marketing Season 2025-26 (CCEA approval, May 2025) and
Rabi 2025-26 for wheat. These are NOT live market prices and never expire
automatically; update the table when GoI announces new seasons.
"""

from __future__ import annotations

from decimal import Decimal

MSP_SEASON_LABEL = "Kharif 2025-26"

REFERENCE_MSP: dict[str, Decimal] = {
    "paddy": Decimal("2369"),      # common variety; Grade A = 2389
    "maize": Decimal("2400"),
    "cotton": Decimal("7710"),     # medium staple
    "groundnut": Decimal("7263"),
    "millet": Decimal("2775"),     # bajra
    "ragi": Decimal("4886"),
    "jowar": Decimal("3699"),      # hybrid
    "pulses": Decimal("8000"),     # tur/arhar representative kharif pulse
    "tur": Decimal("8000"),
    "urad": Decimal("7800"),
    "moong": Decimal("8768"),
    "soybean": Decimal("5328"),
    "sunflower": Decimal("7721"),
    "sesamum": Decimal("9846"),
    "nigerseed": Decimal("9537"),
    "wheat": Decimal("2585"),      # Rabi Marketing Season 2025-26
    "sugarcane": Decimal("355"),   # FRP 2025-26 at 10.25% recovery
    # Horticulture crops (tomato, onion, potato, chilli, vegetables) have no MSP.
}


def reference_msp_for_crop(crop: str) -> tuple[Decimal | None, str]:
    """Return (msp_value, provenance) where provenance is 'reference' or 'unavailable'."""
    key = crop.strip().lower()
    value = REFERENCE_MSP.get(key)
    if value is not None:
        if value <= 0:
            return None, "unavailable"
        return value, "reference"
    for alias, msp in REFERENCE_MSP.items():
        if alias in key or key in alias:
            if msp > 0:
                return msp, "reference"
            break
    return None, "unavailable"
