from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func
from sqlalchemy.types import Enum as SAEnum
from sqlalchemy.orm import declarative_mixin
from sqlalchemy import ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

# Keep category flexible as text: 'study', 'work', 'distraction', etc.
class Rule(Base):
    __tablename__ = "rules"
    id = Column(Integer, primary_key=True, index=True)
    rule_type = Column(String, index=True)  # 'domain' | 'youtube_channel'
    pattern = Column(String, index=True)    # e.g., 'wikipedia.org', '3Blue1Brown'
    category = Column(String, index=True)   # 'study' | 'work' | 'distraction'
    label = Column(String, nullable=True)   # optional friendly label

class Event(Base):
    __tablename__ = "events"
    id = Column(Integer, primary_key=True, index=True)
    source = Column(String, index=True)     # 'web' | 'timer' | 'voice'
    label = Column(String, index=True)
    category = Column(String, index=True)
    url = Column(Text, nullable=True)
    domain = Column(String, index=True, nullable=True)
    youtube_channel = Column(String, index=True, nullable=True)
    start_ts = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    end_ts = Column(DateTime(timezone=True), nullable=True)
    duration_sec = Column(Integer, default=0, index=True)

