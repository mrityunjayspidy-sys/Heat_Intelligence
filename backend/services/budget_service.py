"""User-configurable illustrative budget calculation service (Section 9C)."""

from typing import List
from schemas.digital_twin_schema import (
    BudgetBreakdown,
    InterventionEntityType,
    InterventionItem,
)

# Default user-configurable illustrative assumptions (INR)
DEFAULT_UNIT_COSTS_INR = {
    InterventionEntityType.TREES: 500.0,   # per tree
    InterventionEntityType.PARK: 1000.0,   # per m²
    InterventionEntityType.WATER: 1500.0,  # per m²
}


def compute_intervention_cost(item: InterventionItem) -> float:
    """Compute illustrative cost in INR for a single intervention entry."""
    if item.entity_type == InterventionEntityType.TREES:
        count = item.tree_count or 0
        return round(float(count) * float(item.unit_cost_inr), 2)
    return round(float(item.area_sqm) * float(item.unit_cost_inr), 2)


def compute_scenario_budget(interventions: List[InterventionItem]) -> BudgetBreakdown:
    """Aggregate illustrative costs across Trees, Parks, and Water bodies."""
    trees_cost = 0.0
    park_cost = 0.0
    water_cost = 0.0

    for item in interventions:
        cost = compute_intervention_cost(item)
        if item.entity_type == InterventionEntityType.TREES:
            trees_cost += cost
        elif item.entity_type == InterventionEntityType.PARK:
            park_cost += cost
        elif item.entity_type == InterventionEntityType.WATER:
            water_cost += cost

    total = trees_cost + park_cost + water_cost
    return BudgetBreakdown(
        trees_cost_inr=round(trees_cost, 2),
        park_cost_inr=round(park_cost, 2),
        water_cost_inr=round(water_cost, 2),
        total_budget_inr=round(total, 2),
    )
