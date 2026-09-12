from datetime import date, timedelta
from typing import List, Dict
from sqlalchemy.orm import Session
from app.models.streak import Streak
from app.models.completion import QuestCompletion


def update_user_streak(streak: Streak, completion_date: date) -> int:
    """
    Update streak based on activity date:
    - First activity day -> streak 1
    - Same calendar day -> streak increases only once
    - Consecutive active day -> streak increments by 1
    - Missed day (gap > 1) -> streak resets to 1
    - Longest streak preserved
    """
    if streak.last_completion_date is None:
        # First activity ever
        streak.current_streak = 1
        streak.longest_streak = max(streak.longest_streak, 1)
    elif streak.last_completion_date == completion_date:
        # Same calendar day: do not increment streak again
        pass
    elif streak.last_completion_date == completion_date - timedelta(days=1):
        # Consecutive day: increment streak
        streak.current_streak += 1
        streak.longest_streak = max(streak.longest_streak, streak.current_streak)
    else:
        # Missed at least one calendar day: reset streak to 1
        streak.current_streak = 1

    streak.last_completion_date = completion_date
    return streak.current_streak


def get_recent_7_days_activity(db: Session, user_id: int, reference_date: date) -> List[Dict]:
    """
    Generate activity indicator array for the last 7 calendar days.
    """
    start_date = reference_date - timedelta(days=6)
    
    # Query distinct completion dates for this user within the 7-day window
    completions = (
        db.query(QuestCompletion.completed_at)
        .filter(
            QuestCompletion.user_id == user_id,
            QuestCompletion.completed_at >= start_date
        )
        .all()
    )

    completed_dates = {c.completed_at.date() for c in completions}

    recent_days = []
    for i in range(7):
        current_day = start_date + timedelta(days=i)
        recent_days.append({
            "date": current_day,
            "completed": current_day in completed_dates
        })

    return recent_days
