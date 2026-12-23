"""Pottery/ceramics and 3D printing calculation formulas.

Companion code to the calculators at https://withcalculator.com/clay/ and
https://withcalculator.com/3d-printing/ . Methods follow
https://withcalculator.com/clay/methodology/ .

Pure standard-library Python (3.8+). Run "python3 studio_formulas.py" for a
short demo, or "python3 test_studio_formulas.py" for the unit tests.

License: MIT
"""

from __future__ import annotations

import math
from typing import Dict, List, Sequence

__version__ = "1.0.0"
__all__ = [
    "drying_shrinkage", "firing_shrinkage", "total_shrinkage",
    "combine_stage_shrinkage", "wet_size_for_fired_size", "fired_size_from_wet_size",
    "volume_multiplier", "volume_shrinkage", "fired_capacity",
    "wet_capacity_for_fired_capacity", "cylinder_capacity", "water_absorption",
    "moisture_wet_basis", "moisture_dry_basis", "wet_basis_to_dry_basis",
    "dry_basis_to_wet_basis", "normalize_to_100", "scale_batch",
    "filament_area", "grams_per_meter", "meters_from_grams", "grams_from_meters",
    "filament_left", "spool_check", "energy_kwh", "electricity_cost",
    "filament_cost", "printer_wear", "cost_with_failures", "print_cost",
    "labour_cost", "listing_price", "marketplace_fees", "sale_profit",
    "drawn_hole_for_part", "drawn_peg_for_hole", "split_gap",
    "scale_percent_mm_to_mm", "scale_percent_ratio_to_ratio",
    "person_height_at_ratio", "scale_percent", "solid_material_multiplier",
]

ML_PER_US_FL_OZ = 29.5735295625
ML_PER_IMP_FL_OZ = 28.4130625
GRAMS_PER_POUND = 453.59237
GRAMS_PER_OUNCE = 28.349523125


def _positive(x: float, name: str) -> float:
    if isinstance(x, bool) or not isinstance(x, (int, float)) or not math.isfinite(x) or x <= 0:
        raise ValueError(f"{name} must be a positive finite number")
    return float(x)


def _non_negative(x: float, name: str) -> float:
    if isinstance(x, bool) or not isinstance(x, (int, float)) or not math.isfinite(x) or x < 0:
        raise ValueError(f"{name} must be a non-negative finite number")
    return float(x)


def _check_shrinkage(s: float) -> None:
    if not (0 <= s < 100):
        raise ValueError("shrinkage must be at least 0% and below 100%")


# ---------------------------------------------------------------- pottery

def drying_shrinkage(wet: float, dry: float) -> float:
    """Drying shrinkage (%) = (W - D) / W * 100, wet baseline."""
    _positive(wet, "wet length")
    _non_negative(dry, "dry length")
    return (wet - dry) / wet * 100


def firing_shrinkage(dry: float, fired: float) -> float:
    """Firing shrinkage (%) = (D - F) / D * 100, dry baseline."""
    _positive(dry, "dry length")
    _non_negative(fired, "fired length")
    return (dry - fired) / dry * 100


def total_shrinkage(wet: float, fired: float) -> float:
    """Total linear shrinkage (%) = (W - F) / W * 100, wet baseline."""
    _positive(wet, "wet length")
    _non_negative(fired, "fired length")
    return (wet - fired) / wet * 100


def combine_stage_shrinkage(drying_pct: float, firing_pct: float) -> float:
    """Total (%) = [1 - (1 - D/100) * (1 - F/100)] * 100. Never add the stages."""
    return (1 - (1 - drying_pct / 100) * (1 - firing_pct / 100)) * 100


def wet_size_for_fired_size(desired_fired: float, total_pct: float) -> float:
    """Required wet size = desired fired size / (1 - total shrinkage / 100)."""
    _positive(desired_fired, "desired fired size")
    _check_shrinkage(total_pct)
    return desired_fired / (1 - total_pct / 100)


def fired_size_from_wet_size(wet_size: float, total_pct: float) -> float:
    """Fired size = wet size * (1 - total shrinkage / 100)."""
    _positive(wet_size, "wet size")
    _check_shrinkage(total_pct)
    return wet_size * (1 - total_pct / 100)


def volume_multiplier(linear_pct: float) -> float:
    """Volume multiplier = (1 - s/100) ** 3."""
    _check_shrinkage(linear_pct)
    return (1 - linear_pct / 100) ** 3


def volume_shrinkage(linear_pct: float) -> float:
    """Volume loss (%) from uniform linear shrinkage."""
    return (1 - volume_multiplier(linear_pct)) * 100


def fired_capacity(wet_capacity: float, linear_pct: float) -> float:
    """Fired capacity = wet capacity * (1 - s/100) ** 3."""
    _positive(wet_capacity, "wet capacity")
    return wet_capacity * volume_multiplier(linear_pct)


def wet_capacity_for_fired_capacity(target_fired_capacity: float, linear_pct: float) -> float:
    """Required wet capacity = target fired capacity / (1 - s/100) ** 3."""
    _positive(target_fired_capacity, "target fired capacity")
    return target_fired_capacity / volume_multiplier(linear_pct)


def cylinder_capacity(inside_diameter: float, inside_height: float) -> float:
    """V = pi * (inside diameter / 2) ** 2 * inside height (cm gives mL)."""
    _positive(inside_diameter, "inside diameter")
    _positive(inside_height, "inside height")
    return math.pi * (inside_diameter / 2) ** 2 * inside_height


def water_absorption(dry_fired_mass: float, saturated_mass: float) -> float:
    """Absorption (%) = (saturated - dry fired) / dry fired * 100."""
    _positive(dry_fired_mass, "dry fired mass")
    _non_negative(saturated_mass, "saturated mass")
    return (saturated_mass - dry_fired_mass) / dry_fired_mass * 100


def moisture_wet_basis(wet_mass: float, dry_mass: float) -> float:
    """Wet-basis moisture (%) = (wet - dry) / wet * 100."""
    _positive(wet_mass, "wet mass")
    _non_negative(dry_mass, "dry mass")
    return (wet_mass - dry_mass) / wet_mass * 100


def moisture_dry_basis(wet_mass: float, dry_mass: float) -> float:
    """Dry-basis moisture (%) = (wet - dry) / dry * 100."""
    _positive(dry_mass, "dry mass")
    _non_negative(wet_mass, "wet mass")
    return (wet_mass - dry_mass) / dry_mass * 100


def wet_basis_to_dry_basis(wet_basis_pct: float) -> float:
    """Dry basis = 100 * wet basis / (100 - wet basis)."""
    if not wet_basis_pct < 100:
        raise ValueError("wet-basis moisture must be below 100%")
    return 100 * wet_basis_pct / (100 - wet_basis_pct)


def dry_basis_to_wet_basis(dry_basis_pct: float) -> float:
    """Wet basis = 100 * dry basis / (100 + dry basis)."""
    return 100 * dry_basis_pct / (100 + dry_basis_pct)


def normalize_to_100(parts: Sequence[float]) -> List[float]:
    """Rescale recipe parts so they total 100."""
    if not parts:
        raise ValueError("parts must be a non-empty sequence")
    for p in parts:
        _non_negative(p, "recipe part")
    total = sum(parts)
    _positive(total, "sum of recipe parts")
    return [p / total * 100 for p in parts]


def scale_batch(base: Sequence[float], target: float, additions: Sequence[float] = (),
                target_mode: str = "base") -> Dict[str, object]:
    """Scale a glaze or clay-body batch.

    base material = B * p_i / 100; addition = B * a_j / 100;
    complete dry mass = B * (1 + A / 100).
    target_mode "base": target is the base only. "complete": target is the
    whole dry batch including additions.
    """
    _positive(target, "target weight")
    if not base:
        raise ValueError("base must be a non-empty sequence")
    for p in base:
        _non_negative(p, "base percentage")
    for a in additions:
        _non_negative(a, "addition percentage")
    s = sum(base)
    if abs(s - 100) > 1e-6:
        raise ValueError(f"base percentages must total 100 (got {s}); normalize first")
    A = sum(additions)
    if target_mode == "base":
        B = float(target)
    elif target_mode == "complete":
        B = target / (1 + A / 100)
    else:
        raise ValueError('target_mode must be "base" or "complete"')
    return {
        "base_weight": B,
        "base_masses": [B * p / 100 for p in base],
        "addition_masses": [B * a / 100 for a in additions],
        "complete_dry_mass": B * (1 + A / 100),
    }


# ------------------------------------------------------------ 3D printing

def filament_area(diameter_mm: float) -> float:
    """Cross-section (mm^2) = pi * (diameter / 2) ** 2."""
    _positive(diameter_mm, "filament diameter")
    return math.pi * (diameter_mm / 2) ** 2


def grams_per_meter(density: float, diameter_mm: float = 1.75) -> float:
    """g/m = density (g/cm^3) * area (mm^2)."""
    _positive(density, "density")
    return density * filament_area(diameter_mm)


def meters_from_grams(grams: float, density: float, diameter_mm: float = 1.75) -> float:
    """Metres of filament in a given mass."""
    _non_negative(grams, "grams")
    return grams / grams_per_meter(density, diameter_mm)


def grams_from_meters(meters: float, density: float, diameter_mm: float = 1.75) -> float:
    """Mass of a given length of filament."""
    _non_negative(meters, "meters")
    return meters * grams_per_meter(density, diameter_mm)


def filament_left(scale_reading: float, empty_spool_mass: float) -> float:
    """Filament left = scale reading - empty spool mass."""
    _non_negative(empty_spool_mass, "empty spool mass")
    _non_negative(scale_reading, "scale reading")
    if scale_reading < empty_spool_mass:
        raise ValueError("scale reading is below the empty spool mass")
    return scale_reading - empty_spool_mass


def spool_check(left_grams: float, print_grams: float, margin_pct: float = 5) -> Dict[str, object]:
    """Enough filament when left >= print grams * (1 + margin / 100)."""
    _non_negative(left_grams, "filament left")
    _positive(print_grams, "print grams")
    _non_negative(margin_pct, "margin")
    required = print_grams * (1 + margin_pct / 100)
    return {"required": required, "enough": left_grams >= required, "spare": left_grams - required}


def energy_kwh(watts: float, hours: float, accessory_watts: float = 0) -> float:
    """kWh = (printer W + accessory W) / 1000 * hours."""
    _non_negative(watts, "watts")
    _non_negative(hours, "hours")
    _non_negative(accessory_watts, "accessory watts")
    return (watts + accessory_watts) / 1000 * hours


def electricity_cost(kwh: float, price_per_kwh: float) -> float:
    """Cost = kWh * price per kWh."""
    _non_negative(kwh, "kWh")
    _non_negative(price_per_kwh, "price per kWh")
    return kwh * price_per_kwh


def filament_cost(grams: float, spool_price: float, spool_grams: float) -> float:
    """Filament cost = grams * spool price / spool grams."""
    _non_negative(grams, "grams")
    _non_negative(spool_price, "spool price")
    _positive(spool_grams, "spool grams")
    return grams * spool_price / spool_grams


def printer_wear(printer_price: float, life_hours: float, hours: float) -> float:
    """Wear = printer price / life hours * print hours."""
    _non_negative(printer_price, "printer price")
    _positive(life_hours, "life hours")
    _non_negative(hours, "hours")
    return printer_price / life_hours * hours


def cost_with_failures(cost: float, failure_rate_pct: float) -> float:
    """Cost per good print = cost / (1 - failure rate)."""
    _non_negative(cost, "cost")
    if not (0 <= failure_rate_pct < 100):
        raise ValueError("failure rate must be at least 0% and below 100%")
    return cost / (1 - failure_rate_pct / 100)


def print_cost(grams: float, spool_price: float, spool_grams: float, watts: float,
               hours: float, price_per_kwh: float, printer_price: float = 0,
               life_hours: float = 1, failure_rate_pct: float = 0) -> Dict[str, float]:
    """Full production cost of a successful print."""
    filament = filament_cost(grams, spool_price, spool_grams)
    electricity = electricity_cost(energy_kwh(watts, hours), price_per_kwh)
    wear = printer_wear(printer_price, life_hours, hours) if printer_price else 0.0
    subtotal = filament + electricity + wear
    total = cost_with_failures(subtotal, failure_rate_pct)
    return {"filament": filament, "electricity": electricity, "wear": wear,
            "subtotal": subtotal, "total": total, "per_gram": total / grams}


def labour_cost(minutes: float, hourly_rate: float) -> float:
    """Labour = minutes / 60 * hourly rate."""
    _non_negative(minutes, "minutes")
    _non_negative(hourly_rate, "hourly rate")
    return minutes / 60 * hourly_rate


def listing_price(cost: float, fee_pct: float, fixed_fee: float, margin_pct: float) -> float:
    """T = (cost + fixed fee) / (1 - fee% - margin%). Margin is profit / price."""
    _non_negative(cost, "cost")
    _non_negative(fixed_fee, "fixed fee")
    if not (fee_pct >= 0 and margin_pct >= 0 and fee_pct + margin_pct < 100):
        raise ValueError("fee % + margin % must be below 100%")
    return (cost + fixed_fee) / (1 - (fee_pct + margin_pct) / 100)


def marketplace_fees(price: float, fee_pct: float, fixed_fee: float) -> float:
    """Fees = price * fee% / 100 + fixed fee."""
    return price * fee_pct / 100 + fixed_fee


def sale_profit(price: float, cost: float, fee_pct: float, fixed_fee: float) -> Dict[str, float]:
    """Profit and margin for a sale."""
    _positive(price, "price")
    fees = marketplace_fees(price, fee_pct, fixed_fee)
    profit = price - cost - fees
    return {"fees": fees, "profit": profit, "margin_pct": profit / price * 100}


def drawn_hole_for_part(part_diameter: float, gap: float) -> float:
    """Drawn hole = real part diameter + total gap."""
    _positive(part_diameter, "part diameter")
    return part_diameter + gap


def drawn_peg_for_hole(hole_diameter: float, gap: float) -> float:
    """Drawn peg = real hole diameter - total gap."""
    _positive(hole_diameter, "hole diameter")
    return hole_diameter - gap


def split_gap(nominal: float, gap: float) -> Dict[str, float]:
    """Hole = size + gap/2, peg = size - gap/2."""
    _positive(nominal, "nominal diameter")
    return {"hole": nominal + gap / 2, "peg": nominal - gap / 2}


def scale_percent_mm_to_mm(from_mm: float, to_mm: float) -> float:
    """% = new mm / old mm * 100."""
    _positive(from_mm, "current scale")
    _positive(to_mm, "target scale")
    return to_mm / from_mm * 100


def scale_percent_ratio_to_ratio(from_ratio: float, to_ratio: float) -> float:
    """% = old ratio number / new ratio number * 100."""
    _positive(from_ratio, "current ratio")
    _positive(to_ratio, "target ratio")
    return from_ratio / to_ratio * 100


def person_height_at_ratio(ratio: float, person_height_m: float = 1.75) -> float:
    """Model height (mm) = person height (mm) / ratio number."""
    _positive(ratio, "ratio")
    _positive(person_height_m, "person height")
    return person_height_m * 1000 / ratio


def scale_percent(from_scale: Dict[str, float], to_scale: Dict[str, float],
                  person_height_m: float = 1.75) -> float:
    """Scale % between scales given as {"mm": x} or {"ratio": n}."""
    def to_mm(s: Dict[str, float]) -> float:
        if "mm" in s:
            return _positive(s["mm"], "mm scale")
        if "ratio" in s:
            return person_height_at_ratio(s["ratio"], person_height_m)
        raise ValueError("scale must have 'mm' or 'ratio'")
    return to_mm(to_scale) / to_mm(from_scale) * 100


def solid_material_multiplier(scale_pct: float) -> float:
    """Volume multiplier for a uniformly scaled solid print = (scale/100) ** 3."""
    _positive(scale_pct, "scale percentage")
    return (scale_pct / 100) ** 3


if __name__ == "__main__":
    print("Test bar 100 mm wet, 94 mm dry, 88 mm fired:")
    print(f"  drying {drying_shrinkage(100, 94):.3f}%  firing {firing_shrinkage(94, 88):.3f}%"
          f"  total {total_shrinkage(100, 88):.3f}%")
    print(f"150 mm fired target at 12% -> wet {wet_size_for_fired_size(150, 12):.2f} mm")
    print(f"500 mL wet at 12% linear -> fired {fired_capacity(500, 12):.2f} mL")
    print(f"1.75 mm PLA 1.24 g/cm3 -> {grams_per_meter(1.24):.2f} g/m,"
          f" {meters_from_grams(1000, 1.24):.0f} m per kg")
    print(f"28 mm -> 32 mm: scale to {scale_percent_mm_to_mm(28, 32):.1f}%")
