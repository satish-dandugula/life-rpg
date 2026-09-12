from typing import Tuple, Dict, Any

# Difficulty to Reward Mapping (Strictly authoritative server-side calculation)
DIFFICULTY_REWARDS = {
    "Easy": {
        "xp": 50,
        "gold": 20,
        "attribute": 2,
    },
    "Medium": {
        "xp": 100,
        "gold": 45,
        "attribute": 5,
    },
    "Hard": {
        "xp": 250,
        "gold": 110,
        "attribute": 12,
    },
    "Epic": {
        "xp": 500,
        "gold": 250,
        "attribute": 30,
    },
}

# Category to RPG Attribute Mapping
CATEGORY_TO_ATTRIBUTE = {
    "Coding": "intellect",
    "Tech": "intellect",
    "Studying": "intellect",
    "Reading": "intellect",
    "Gym": "strength",
    "Strength": "strength",
    "Calisthenics": "strength",
    "Sports": "strength",
    "Running": "health",
    "Nutrition": "health",
    "Sleep": "health",
    "Walking": "health",
    "Meditation": "discipline",
    "Focus": "discipline",
    "Organization": "discipline",
    "Other": "discipline",
}


def xp_required_for_level(level: int) -> int:
    """
    Non-linear progression formula:
    XP required to reach the next level at level L:
    100 * L + 50 * (L - 1)^2
    
    Examples:
    Level 1 -> 100 XP
    Level 2 -> 250 XP
    Level 3 -> 500 XP
    Level 4 -> 850 XP
    Level 5 -> 1300 XP
    """
    if level < 1:
        level = 1
    return 100 * level + 50 * ((level - 1) ** 2)


def get_quest_rewards(difficulty: str, category: str) -> Dict[str, Any]:
    """Retrieve verified backend reward package based on difficulty and category."""
    diff_norm = difficulty.capitalize() if difficulty else "Medium"
    reward_base = DIFFICULTY_REWARDS.get(diff_norm, DIFFICULTY_REWARDS["Medium"])
    
    cat_norm = category.capitalize() if category else "Other"
    attribute_target = CATEGORY_TO_ATTRIBUTE.get(cat_norm, "discipline")

    return {
        "xp": reward_base["xp"],
        "gold": reward_base["gold"],
        "attribute_value": reward_base["attribute"],
        "attribute_target": attribute_target,
    }


def calculate_level_progression(
    current_level: int,
    current_xp: int,
    xp_to_add: int
) -> Tuple[int, int, int, bool, int]:
    """
    Calculate updated level and current XP, handling multi-level threshold jumps.
    Returns: (previous_level, new_level, new_current_xp, level_up_occurred, levels_gained)
    """
    previous_level = current_level
    remaining_xp = current_xp + xp_to_add
    level = current_level
    levels_gained = 0

    while True:
        needed = xp_required_for_level(level)
        if remaining_xp >= needed:
            remaining_xp -= needed
            level += 1
            levels_gained += 1
        else:
            break

    level_up_occurred = (levels_gained > 0)
    return previous_level, level, remaining_xp, level_up_occurred, levels_gained
