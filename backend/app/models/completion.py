from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class QuestCompletion(Base):
    __tablename__ = "quest_completions"

    id = Column(Integer, primary_key=True, index=True)
    quest_id = Column(Integer, ForeignKey("quests.id", ondelete="SET NULL"), nullable=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    completed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, index=True)
    xp_awarded = Column(Integer, nullable=False)
    gold_awarded = Column(Integer, nullable=False)
    attribute_awarded = Column(String(50), nullable=False)
    streak_value = Column(Integer, nullable=False)

    user = relationship("User", back_populates="completions")
    quest = relationship("Quest", back_populates="completions")
