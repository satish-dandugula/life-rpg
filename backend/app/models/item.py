from sqlalchemy import Column, Integer, String, Text, CheckConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base


class Item(Base):
    __tablename__ = "items"
    __table_args__ = (
        CheckConstraint("price >= 0", name="check_item_price_non_negative"),
    )

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=False)
    price = Column(Integer, nullable=False)
    rarity = Column(String(50), default="Common", nullable=False)
    icon = Column(String(50), default="Zap", nullable=False)
    effect_type = Column(String(50), nullable=False)
    effect_value = Column(Integer, default=10, nullable=False)

    inventories = relationship("Inventory", back_populates="item", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="item")
