from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, CheckConstraint, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Character(Base):
    __tablename__ = "characters"
    __table_args__ = (
        CheckConstraint("gold >= 0", name="check_character_gold_non_negative"),
        CheckConstraint("level >= 1", name="check_character_level_positive"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    level = Column(Integer, default=1, nullable=False)
    total_xp = Column(Integer, default=0, nullable=False)
    current_xp = Column(Integer, default=0, nullable=False)
    gold = Column(Integer, default=0, nullable=False)
    intellect = Column(Integer, default=10, nullable=False)
    strength = Column(Integer, default=10, nullable=False)
    health = Column(Integer, default=10, nullable=False)
    discipline = Column(Integer, default=10, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="character")
